# Runs inside the Colab session. Demucs takes the voices out of a scene so that music and effects stay, Whisper hears
# what is said and when, Gemma writes the Kannada lines and OmniVoice performs them. Started and called by bridge.py.
# OmniVoice's weights are for non-commercial use only (CC-BY-NC).
import base64, ctypes, glob, io, json, os, re, site, subprocess, sys, threading, time, traceback, urllib.request

VOICES = '/content/voices'
WRITER = 'gemma4:12b-it-qat'
WRITER_OPTIONS = {'num_ctx': 3072, 'num_gpu': 99}  # the same every time, or it loads again
GENDERS = 'audeering/wav2vec2-large-robust-6-ft-age-gender'
voice_state = {'status': 'installing'}

# Models write textbook language unless shown how people talk. The example scene does more than the rules.
BRIEF = {'kn': """You write Kannada dubbing scripts for films: the way people in Bengaluru really talk, never written or textbook Kannada.
Rules:
- Say what the person means, the way a Kannada speaker would say it in that situation. Never translate word by word.
- Natural spoken contractions (ಮಾಡ್ತಿದ್ದೀನಿ, ಗೊತ್ತಿಲ್ಲ, ಹೇಳ್ದ, ಅಂತ, ಅಲ್ವಾ) and everyday English words people really use (ಡಿವೋರ್ಸ್, ಪ್ರಾಬ್ಲಮ್, ಸಾರಿ).
- Correct grammar: the right person, tense and gender. Friends, couples and family say ನೀನು; strangers say ನೀವು.
- Keep each line about as short as the original. Only Kannada script.
- Answer with the same line numbers, one line each, nothing else."""}
EXAMPLE = {'kn': ("""1. (man) Hey, where were you? I've been calling you all morning.
2. (woman) Sorry, my phone was dead.
3. (man) You always say that!
4. (woman) What do you want me to do, cry about it?
5. (man) I was worried about you, that's all.
6. (woman) I know. Come on, let's eat something.
7. (man) If I hadn't come, you would have left without me.
8. (woman) Forget it. It's over.""", """1. ಏಯ್, ಎಲ್ಲಿದ್ದೆ ನೀನು? ಬೆಳಿಗ್ಗೆಯಿಂದ ಫೋನ್ ಮಾಡ್ತಾನೇ ಇದ್ದೀನಿ.
2. ಸಾರಿ, ಫೋನ್ ಆಫ್ ಆಗಿತ್ತು.
3. ಯಾವಾಗ್ಲೂ ಇದನ್ನೇ ಹೇಳ್ತೀಯ!
4. ಏನ್ ಮಾಡ್ಬೇಕು ಅಂತೀಯ, ಅಳ್ಬೇಕಾ?
5. ನಿನ್ ಬಗ್ಗೆ ಟೆನ್ಷನ್ ಆಗಿತ್ತು, ಅಷ್ಟೇ.
6. ಗೊತ್ತು. ಬಾ, ಏನಾದ್ರೂ ತಿನ್ನೋಣ.
7. ನಾನ್ ಬಂದಿಲ್ಲ ಅಂದಿದ್ರೆ, ನೀನು ನನ್ನ ಬಿಟ್ಟು ಹೋಗ್ತಿದ್ದೆ.
8. ಬಿಡು. ಎಲ್ಲಾ ಮುಗೀತು.""")}
FOREIGN = {'kn': re.compile(r"[^\u0c80-\u0cff\u200c\u200dA-Za-z0-9\s.,!?…'’\"-]")}


def _ollama(path, body, timeout=120):
    request = urllib.request.Request(f'http://127.0.0.1:11434/api/{path}', json.dumps(body).encode(), {'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(request, timeout=timeout))


def _chat(messages, temperature, timeout=120):
    return _ollama('chat', {'model': WRITER, 'messages': messages, 'stream': False, 'think': False, 'keep_alive': -1,
                            'options': {**WRITER_OPTIONS, 'temperature': temperature, 'num_predict': 900}}, timeout)['message']['content']


def _messages(language, scene):
    example, answer = EXAMPLE[language]
    return [{'role': 'system', 'content': BRIEF[language]}, {'role': 'user', 'content': example},
            {'role': 'assistant', 'content': answer}, {'role': 'user', 'content': scene}]


def _load_writer():
    steps = [('start', time.time())]
    sh = lambda command: subprocess.run(command, shell=True, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        sh('which ollama || { which zstd || apt-get -qq install -y zstd; curl -fsSL https://ollama.com/install.sh | sh; }')
        sh('pgrep -x ollama || (OLLAMA_FLASH_ATTENTION=1 OLLAMA_NUM_PARALLEL=1 setsid nohup ollama serve > /content/ollama.log 2>&1 &)')
        time.sleep(3)
        steps.append(('installed', time.time()))
        sh(f'ollama pull {WRITER}')
        steps.append(('downloaded', time.time()))
        # On a new machine this first load can take many minutes: the other models are being read at the same time.
        _ollama('generate', {'model': WRITER, 'keep_alive': -1, 'options': WRITER_OPTIONS}, timeout=1200)
        steps.append(('loaded', time.time()))
        # Its first answer is slow too, over a minute on a new machine. Better now than in the user's first scene.
        _chat(_messages('kn', EXAMPLE['kn'][0]), 0, timeout=1200)
        steps.append(('warmed up', time.time()))
        voice_state['writer_steps'] = ', '.join(f'{name} {at - before:.0f} s' for (name, at), (_, before) in zip(steps[1:], steps))
    except Exception:
        voice_state['writer_error'] = traceback.format_exc()[-800:]


def _load():
    try:
        writer = threading.Thread(target=_load_writer)
        writer.start()
        pip = [sys.executable, '-m', 'pip', 'install', '-q']
        subprocess.run([*pip, 'omnivoice', 'demucs', 'soundfile', 'faster-whisper'], check=True)
        subprocess.run([*pip, '--no-deps', 'nvidia-cublas-cu12', 'nvidia-cudnn-cu12'], check=True)
        voice_state['status'] = 'downloading and loading the models'
        import torch
        from omnivoice import OmniVoice
        model = voice_state['model'] = OmniVoice.from_pretrained('k2-fsa/OmniVoice', device_map='cuda:0', dtype=torch.float16)
        texts = json.load(open(f'{VOICES}/texts.json', encoding='utf-8'))
        voice_state['voices'] = {
            name: model.create_voice_clone_prompt(ref_audio=f'{VOICES}/{name}.wav', ref_text=text) for name, text in texts.items()
        }
        from demucs.pretrained import get_model
        voice_state['splitter'] = get_model('htdemucs').to('cuda').eval()
        for library in ('cublas/lib/libcublasLt.so.12', 'cublas/lib/libcublas.so.12', 'cudnn/lib/libcudnn.so.9'):
            for folder in site.getsitepackages():
                for file in glob.glob(f'{folder}/nvidia/{library}'):
                    ctypes.CDLL(file, mode=ctypes.RTLD_GLOBAL)  # Whisper's engine needs these, Colab has newer ones
        from faster_whisper import WhisperModel
        voice_state['ears'] = WhisperModel('deepdml/faster-whisper-large-v3-turbo-ct2', device='cuda', compute_type='int8_float16')
        voice_state['genders'] = _load_genders()
        speak([{'text': 'ಸರಿ, ಆಯ್ತು.', 'voice': next(iter(texts)), 'language': 'kn', 'seconds': None}], quiet=True)
        voice_state['status'] = 'loading the script writer'
        writer.join()
        if 'writer_error' in voice_state:
            raise RuntimeError(voice_state['writer_error'])
        voice_state['status'] = 'ready'
    except Exception:
        voice_state.update(status='failed', error=traceback.format_exc()[-1500:])


def _split(mix):
    """48 kHz stereo tensor -> (the same without voices, the voices alone as 16 kHz mono)."""
    import julius, torch
    from demucs.apply import apply_model
    splitter = voice_state['splitter']
    with torch.no_grad():
        song = julius.resample_frac(mix, 48000, splitter.samplerate)
        mean, std = song.mean(), song.std() + 1e-5
        parts = apply_model(splitter, ((song - mean) / std)[None], shifts=0)[0]
        voices = julius.resample_frac(parts[splitter.sources.index('vocals')] * std, splitter.samplerate, 48000)
        # Taking the voices away from the original keeps everything else exactly as it was.
        length = min(mix.shape[1], voices.shape[1])
        rest = mix.clone()
        rest[:, :length] -= voices[:, :length]
        return rest, julius.resample_frac(voices.mean(0), 48000, 16000).cpu().numpy()


def to_phrases(words):
    """[(start, end, text)] -> phrases: a new one after a sentence end or a short silence."""
    phrases = []
    for start, end, text in words:
        last = phrases[-1] if phrases else None
        if last and start - last['end'] < 0.3 and not re.search(r'[.?!…]["”’)]*$', last['original']):
            last['end'] = end
            last['original'] += text
        else:
            phrases.append({'start': start, 'end': end, 'original': text.strip()})
    return phrases


def _load_genders():
    """A small voice model that hears whether a man or a woman speaks. Non-commercial use only, like OmniVoice."""
    from huggingface_hub import hf_hub_download
    from safetensors.torch import load_file
    from transformers import AutoConfig, Wav2Vec2Model
    weights = load_file(hf_hub_download(GENDERS, 'model.safetensors'))
    body = Wav2Vec2Model(AutoConfig.from_pretrained(GENDERS))
    body.load_state_dict({k[9:]: v for k, v in weights.items() if k.startswith('wav2vec2.')})
    head = {k[7:]: v.cuda().half() for k, v in weights.items() if k.startswith('gender.')}
    return body.cuda().half().eval(), head


def gender(voice):
    """16 kHz speech without music -> 'female' or 'male'."""
    import torch
    body, head = voice_state['genders']
    with torch.no_grad():
        sound = torch.from_numpy((voice - voice.mean()) / (voice.std() + 1e-5)).cuda().half()
        x = body(sound[None]).last_hidden_state.mean(1)
        x = torch.tanh(x @ head['dense.weight'].T + head['dense.bias']) @ head['out_proj.weight'].T + head['out_proj.bias']
    return 'female' if x[0, 0] > x[0, 1] else 'male'  # the third one is "child"


def join_short(lines):
    """Joins neighbouring sentences of one speaker: said together they sound better and are voiced faster."""
    joined = []
    for line in lines:
        last = joined[-1] if joined else None
        if last and last['gender'] == line['gender'] and line['start'] - last['end'] < 0.5 and line['end'] - last['start'] < 5:
            last['end'] = line['end']
            last['original'] += ' ' + line['original']
        else:
            joined.append(dict(line))
    return joined


def script(phrases, language, earlier=()):
    """Adds the dubbed text to each phrase; leaves out those the writer gave nothing usable for."""
    who = {'male': 'man', 'female': 'woman'}
    before = 'Said just before, for context only, do not answer these:\n' + '\n'.join(earlier) + '\n\nThe lines:\n' if earlier else ''
    texts, wanted = {}, list(range(len(phrases)))
    for temperature in (0.2, 0.6):  # now and then a letter of another script slips in: ask once more for that line
        scene = '\n'.join(f"{i + 1}. ({who[phrases[i]['gender']]}) {phrases[i]['original']}" for i in wanted)
        faulty = set(wanted)
        for number, text in re.findall(r'^\s*(\d+)[.)]\s*(?:\([^)]*\)\s*)?(.+)$', _chat(_messages(language, before + scene), temperature), re.M):
            i, text = int(number) - 1, text.strip()
            clean = re.sub(r'\s+', ' ', FOREIGN[language].sub('', text)).strip()
            if i in faulty and re.search(r'\w', clean):
                texts[i] = clean
                if clean == text:
                    faulty.remove(i)
        wanted = sorted(faulty)
        if not wanted:
            break
    return [{**p, 'text': texts[i]} for i, p in enumerate(phrases) if i in texts]


def prepare(sound, language, earlier):
    """48 kHz stereo Opus -> prints { sound: the same without voices, lines: [{start, end, gender, original, text}] }."""
    import julius, soundfile as sf, torch
    began = time.time()
    mix, _ = sf.read(io.BytesIO(base64.b64decode(sound)), dtype='float32')
    mix = torch.from_numpy(mix.T).to('cuda')
    rest, voice = _split(mix)
    split = time.time()
    # Whisper hears the original better than the voices alone: those lose their full stops, even whole lines.
    heard_by = julius.resample_frac(mix.mean(0), 48000, 16000).cpu().numpy()
    segments, info = voice_state['ears'].transcribe(heard_by, word_timestamps=True, vad_filter=True, condition_on_previous_text=False)
    lines = []
    if info.language != language:  # already in the wanted language: nothing to dub
        lines = to_phrases([(w.start, w.end, w.word) for s in segments if '♪' not in s.text for w in s.words])
        lines = [{**p, 'start': float(p['start']), 'end': float(p['end'])} for p in lines if re.search(r'\w', p['original'])]
    for line in lines:
        start = int(max(0, line['start'] - 0.05) * 16000)
        line['gender'] = gender(voice[start:max(start + 4800, int((line['end'] + 0.05) * 16000))])
    lines = join_short(lines)
    heard = time.time()
    if lines:
        lines = script(lines, language, earlier)
    written = time.time()
    file = io.BytesIO()
    sf.write(file, rest.clamp(-1, 1).cpu().numpy().T, 48000, format='OGG', subtype='OPUS', compression_level=0.7)
    torch.cuda.empty_cache()
    took = [round(b - a, 1) for a, b in ((began, split), (split, heard), (heard, written))]
    print('@@' + json.dumps({'sound': base64.b64encode(file.getvalue()).decode(), 'lines': lines, 'took': took}) + '@@')


def speak(lines, quiet=False):
    """[{ text, voice, language, seconds }] -> prints one FLAC clip per line. seconds: exact length, or None."""
    import numpy as np, soundfile as sf
    # Lines of similar length together: a batch takes as long as its longest line, times their number.
    order = sorted(range(len(lines)), key=lambda i: len(lines[i]['text']))
    clips = [None] * len(lines)
    for at in range(0, len(order), 6):
        some = [lines[i] for i in order[at:at + 6]]
        made = voice_state['model'].generate(
            text=[line['text'] for line in some],
            language=[line['language'] for line in some],
            voice_clone_prompt=[voice_state['voices'][line['voice']] for line in some],
            duration=[line['seconds'] for line in some],
            num_step=16,  # half the default: a T4 needs this to keep up with the video
            pad_duration=0.02,
            fade_duration=0.02,
        )
        for i, clip in zip(order[at:at + 6], made):
            clips[i] = clip
    out = []
    for clip in clips:
        file = io.BytesIO()
        sf.write(file, np.asarray(clip, dtype=np.float32).squeeze(), 24000, format='FLAC', subtype='PCM_16')
        out.append(base64.b64encode(file.getvalue()).decode())
    if not quiet:
        print('@@' + json.dumps(out) + '@@')


threading.Thread(target=_load, daemon=True).start()
