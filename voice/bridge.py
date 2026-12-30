"""Connects the Live Dub extension to the dubbing studio (open models) running in your own Colab session.

    start.bat (Windows) or ./start.sh        start (a few minutes), then leave it open; Ctrl+C stops the GPU
    start.bat claude, ./start.sh claude      the same, but Claude writes the script, with your own Claude Code sign-in

Nothing is opened to the internet: the extension talks to this program on 127.0.0.1, and this program
runs code in the Colab session through the official Colab CLI.
"""
import base64, hashlib, io, json, os, re, shutil, subprocess, sys, sysconfig, tempfile, threading, time, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import numpy as np
import soundfile as sf
import typer
from colab_cli.common import state
from colab_cli.runtime import ColabRuntime

from script import BRIEF, EXAMPLES, script

PORT = 8765
ENDED = 'the Colab session has ended: start the studio again'
SESSION = 'live-dub'
HERE = Path(__file__).parent
LOG = HERE.parent / 'studio.log'
CLAUDE_WRITES = 'claude' in sys.argv[1:]
CLAUDE = shutil.which('claude')
CLAUDE_MODEL = 'claude-opus-5-6'
DESK = Path(tempfile.gettempdir()) / 'live-dub-writer'  # an empty folder for Claude, away from any project
# pip puts the program next to Python, or in the user's own folder, which is often not on the PATH.
PLACES = [Path(sys.executable).parent, sysconfig.get_path('scripts'), sysconfig.get_path('scripts', sysconfig.get_preferred_scheme('user'))]
COLAB = shutil.which('colab', path=os.pathsep.join(map(str, PLACES))) or shutil.which('colab')


def tell(*words):
    """Prints a line in the window and keeps it in studio.log, to look up what happened."""
    line = ' '.join(map(str, words))
    print(line, flush=True)
    with LOG.open('a', encoding='utf-8') as log:
        log.write(line + '\n')


def cli(*args):
    """Colab CLI, with its output shown only when it fails."""
    done = subprocess.run([COLAB, *args], capture_output=True, stdin=subprocess.DEVNULL, encoding='utf-8', errors='replace',
                          env={**os.environ, 'PYTHONUTF8': '1'})
    if done.returncode:
        raise RuntimeError((done.stdout + done.stderr).strip()[-600:])


def check_claude():
    if not CLAUDE:
        raise RuntimeError('Claude Code was not found. Install it from https://claude.com/claude-code, or start without "claude".')
    if subprocess.run([CLAUDE, 'auth', 'status'], capture_output=True, stdin=subprocess.DEVNULL).returncode:
        raise RuntimeError('Claude Code is not signed in. Run: claude auth login')
    DESK.mkdir(exist_ok=True)
    for language, brief in BRIEF.items():
        shown = [f'Example scene:\n{scene}\n\nExample answer:\n{answer}' for scene, answer in EXAMPLES[language]]
        (DESK / f'{language}.txt').write_text('\n\n'.join([brief, *shown]), encoding='utf-8')


def claude(language, scene, _temperature):
    """The lines of a scene, written by Claude Code on this PC. It gets no tools, only the text of the scene."""
    done = subprocess.run([CLAUDE, '-p', '--model', CLAUDE_MODEL, '--effort', 'low', '--system-prompt-file', str(DESK / f'{language}.txt'),
                           '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence', '--output-format', 'json'],
                          input=scene, capture_output=True, encoding='utf-8', errors='replace', cwd=DESK, timeout=90)
    try:
        answer = json.loads(done.stdout)
    except ValueError:
        answer = {'is_error': True, 'result': (done.stdout + done.stderr).strip()}
    if done.returncode or answer.get('is_error'):
        raise RuntimeError(f"Claude could not write the lines: {str(answer.get('result'))[-200:]}")
    return answer['result']


class Voice:
    def __init__(self):
        self.status = 'starting'
        self.lock = threading.Lock()  # a Colab session runs one thing at a time
        self.runtime = None
        self.proxy_token = None

    def run(self, code, timeout=120):
        with self.lock:
            for attempt in range(2):
                try:
                    session = state.get_session(SESSION)  # renews the session's access when it is due
                    if not self.runtime or session.token != self.proxy_token:
                        self.disconnect()
                        self.proxy_token = session.token
                        self.runtime = ColabRuntime(session.url, session.token, kernel_id=session.kernel_id)
                    outputs = self.runtime.execute_code(code, timeout=timeout)
                    session.kernel_id = self.runtime.kernel_id
                    state.store.add(session)
                    break
                except typer.Exit:
                    self.status = ENDED
                    raise RuntimeError(ENDED)
                except Exception:
                    self.disconnect()
                    if session.endpoint not in [live.endpoint for live in state.client.list_assignments()]:
                        self.status = ENDED
                        raise RuntimeError(ENDED)
                    if attempt:
                        raise
        for out in outputs:
            if out.get('output_type') == 'error':
                raise RuntimeError(f"{out.get('ename')}: {out.get('evalue')}")
        return ''.join(out.get('text', '') for out in outputs if out.get('name') == 'stdout')

    def disconnect(self):
        if self.runtime:
            self.runtime.stop()
        self.runtime = None

    def start(self):
        if not state.get_session(SESSION, ignore_missing_session=True):
            self.say('asking Colab for a free GPU')
            cli('new', '--gpu', 'T4', '-s', SESSION)
        code = '\n'.join([(HERE / 'script.py').read_text(encoding='utf-8'), f'GEMMA_WRITES = {not CLAUDE_WRITES}', (HERE / 'on_colab.py').read_text(encoding='utf-8')])
        version = hashlib.sha256(code.encode() + (HERE / 'voices/cast.json').read_bytes()).hexdigest()
        running = self.run("print(globals().get('voice_version') if globals().get('voice_state', {}).get('status') != 'failed' else '')")
        if version not in running:
            self.disconnect()
            cli('restart-kernel', '-s', SESSION)  # frees the GPU from an older version
            with tempfile.TemporaryDirectory() as folder:
                cli('upload', '-s', SESSION, shutil.make_archive(f'{folder}/voices', 'zip', HERE / 'voices'), '/content/voices.zip')
            self.run("import shutil; shutil.unpack_archive('/content/voices.zip', '/content/voices')")
            self.run(f'{code}\nvoice_version = {version!r}')
        while True:
            got = json.loads(self.run("import json; print(json.dumps({k: v for k, v in voice_state.items() if k in ('status', 'error', 'writer_steps')}))"))
            if got['status'] == 'failed':
                raise RuntimeError(got['error'])
            self.say(got['status'])
            if got['status'] == 'ready':
                tell('         script writer:', f'Claude ({CLAUDE_MODEL})' if CLAUDE_WRITES else got.get('writer_steps', ''))
                return
            time.sleep(5)

    def say(self, status):
        if status != self.status:
            tell(time.strftime('%H:%M:%S'), status)
        self.status = status

    def ask(self, code):
        found = re.search(r'@@(.*)@@', self.run(code), re.S)
        if not found:
            raise RuntimeError('nothing came back from Colab')
        return json.loads(found[1])

    def prepare(self, sound, language, earlier, film):
        """48 kHz stereo PCM16 as base64 -> the same without voices, and the script. It travels as Opus, a tenth of the size."""
        if language != 'kn':
            raise RuntimeError('only Kannada is available so far')
        began = time.time()
        samples = np.frombuffer(base64.b64decode(sound), dtype='<i2').reshape(-1, 2)
        file = io.BytesIO()
        sf.write(file, samples, 48000, format='OGG', subtype='OPUS', compression_level=0.7)
        earlier = [str(line)[:300] for line in earlier[:6]]
        got = self.ask(f'prepare({base64.b64encode(file.getvalue()).decode()!r}, {language!r}, {earlier!r}, {film!r})')
        rest, _ = sf.read(io.BytesIO(base64.b64decode(got['sound'])), dtype='int16')
        same_length = np.zeros_like(samples)
        length = min(len(samples), len(rest))
        same_length[:length] = rest[:length]
        split, heard, written = got['took']
        if CLAUDE_WRITES and got['lines']:
            asked = time.time()
            got['lines'] = script(got['lines'], language, earlier, claude)
            written = round(time.time() - asked, 1)
        tell(time.strftime('%H:%M:%S'), f"{len(samples) / 48000:.1f} s scene, {len(got['lines'])} lines in {time.time() - began:.1f} s "
              f'(voices out {split}, listening {heard}, writing {written})')
        return {'sound': base64.b64encode(same_length.tobytes()).decode(), 'lines': got['lines']}

    def speak(self, lines):
        clean = [{'text': str(line['text'])[:600], 'voice': str(line['voice']), 'tone': int(line['tone']), 'language': str(line['language']),
                  'level': float(line['level']), 'seconds': float(line['seconds'])} for line in lines[:40]]
        began = time.time()
        clips, seconds = [], 0
        got = self.ask(f'speak(__import__("json").loads({json.dumps(json.dumps(clean))}))')
        for item in got['clips']:
            samples, _ = sf.read(io.BytesIO(base64.b64decode(item)), dtype='int16')
            seconds += len(samples) / 24000
            clips.append(base64.b64encode(samples.tobytes()).decode())
        tell(time.strftime('%H:%M:%S'), f"{seconds:.1f} s of speech in {time.time() - began:.1f} s, {len(clean)} lines, {got['again']} said again "
             f"(speaking {got['took'][0]}, checking {got['took'][1]})")
        return clips


voice = Voice()


class Handler(BaseHTTPRequestHandler):
    def reply(self, code, body):
        data = json.dumps(body).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        try:
            self.wfile.write(data)
        except ConnectionError:
            pass  # the player was closed meanwhile

    def allowed(self):
        """Only the extension and programs on this PC, never a web page."""
        origin = self.headers.get('Origin', '')
        host = self.headers.get('Host', '')
        ok = host in (f'127.0.0.1:{PORT}', f'localhost:{PORT}') and (not origin or origin.startswith('chrome-extension://'))
        if not ok:
            self.reply(403, {'error': 'not allowed'})
        return ok

    def do_GET(self):
        if self.allowed():
            self.reply(200, {'status': voice.status})

    def do_POST(self):
        if not self.allowed():
            return
        try:
            size = min(int(self.headers.get('Content-Length', 0)), 20_000_000)
            body = json.loads(self.rfile.read(size))  # read it even when not ready, or the caller never sees the answer
            if voice.status != 'ready':
                return self.reply(503, {'error': f'The dubbing studio is not ready: {voice.status}'})
            if self.path == '/prepare':
                self.reply(200, voice.prepare(body['sound'], str(body['language']), body.get('earlier', []), str(body.get('film', ''))[:40]))
            elif self.path == '/speak':
                self.reply(200, {'clips': voice.speak(body['lines'])})
            else:
                self.reply(404, {'error': 'unknown request'})
        except Exception as error:
            self.reply(500, {'error': str(error)[:300]})

    def log_message(self, *args):
        pass


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    try:
        urllib.request.urlopen(f'http://127.0.0.1:{PORT}/status', timeout=2)
        return print('The studio is already running in another window. Use that one, and close this.')
    except OSError:
        pass  # nothing answers: this is the only one
    LOG.write_text('', encoding='utf-8')
    if CLAUDE_WRITES:
        try:
            check_claude()
        except RuntimeError as error:
            return tell(error)
    try:
        state.client.list_assignments()  # the first time, this asks the user to sign in to Google
    except KeyboardInterrupt:
        return
    except Exception as error:
        return tell('Could not sign in to Google. Start the studio again and use the new link.\n', error)
    server = ThreadingHTTPServer(('127.0.0.1', PORT), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        voice.start()
        tell('The dubbing studio is ready. Use the extension; press Ctrl+C here when you are done.')
        while True:
            for _ in range(60):
                time.sleep(2)
                if voice.status == ENDED:
                    raise RuntimeError(ENDED)
            voice.run('pass')  # so Colab does not see the session as idle, and we notice if it ends
    except KeyboardInterrupt:
        pass
    except Exception as error:
        tell('Stopped:', error)
    finally:
        voice.disconnect()
        tell('Stopping the Colab GPU…')
        try:
            cli('stop', '-s', SESSION)
            tell('Stopped. The GPU is free.')
        except RuntimeError as error:
            tell(f'Could not confirm that it stopped. Run: colab sessions\n{error}')


if __name__ == '__main__':
    main()
