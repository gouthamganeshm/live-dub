# Runs inside the Colab session. Demucs takes the voices out of a scene so that music and effects stay, Whisper hears
# what is said and when, Gemma writes the Kannada lines and OmniVoice performs them. Started and called by bridge.py, which
# puts script.py in front of this file, and GEMMA_WRITES: False when Claude writes the lines on the PC instead.
# OmniVoice's weights are for non-commercial use only (CC-BY-NC).
import base64, ctypes, glob, io, json, os, re, site, subprocess, sys, threading, time, traceback, types, unicodedata, urllib.request

VOICES = '/content/voices'
WRITER = 'gemma4:12b-it-qat'
WRITER_OPTIONS = {'num_ctx': 4096, 'num_gpu': 99}  # the same every time, or it loads again
SEXES = 'audeering/wav2vec2-large-robust-6-ft-age-gender'
MOODS = 'audeering/wav2vec2-large-robust-12-ft-emotion-msp-dim'
WHO = 'speechbrain/spkrec-ecapa-voxceleb'
SENTENCE_END = re.compile(r'[.?!…]["”’)]*$')
voice_state = {'status': 'installing'}

def _ollama(path, body, timeout=120):
    request = urllib.request.Request(f'http://127.0.0.1:11434/api/{path}', json.dumps(body).encode(), {'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(request, timeout=timeout))


def gemma(language, scene, temperature, timeout=120):
    shown = [{'role': role, 'content': text} for pair in EXAMPLES[language] for role, text in zip(('user', 'assistant'), pair)]
    messages = [{'role': 'system', 'content': BRIEF[language]}, *shown, {'role': 'user', 'content': scene}]
    return _ollama('chat', {'model': WRITER, 'messages': messages, 'stream': False, 'think': False, 'keep_alive': -1,
                            'options': {**WRITER_OPTIONS, 'temperature': temperature, 'num_predict': 900}}, timeout)['message']['content']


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
        gemma('kn', EXAMPLES['kn'][0][0], 0, timeout=1200)
        steps.append(('warmed up', time.time()))
        voice_state['writer_steps'] = ', '.join(f'{name} {at - before:.0f} s' for (name, at), (_, before) in zip(steps[1:], steps))
    except Exception:
        voice_state['writer_error'] = traceback.format_exc()[-800:]


def _load():
    try:
        writer = threading.Thread(target=_load_writer)
        if GEMMA_WRITES:
            writer.start()
        pip = [sys.executable, '-m', 'pip', 'install', '-q']
        subprocess.run([*pip, 'omnivoice==0.2.1', 'demucs', 'soundfile', 'faster-whisper', 'speechbrain'], check=True)
        subprocess.run([*pip, '--no-deps', 'nvidia-cublas-cu12', 'nvidia-cudnn-cu12'], check=True)
        voice_state['status'] = 'downloading and loading the models'
        import torch
        from omnivoice import OmniVoice
        model = voice_state['model'] = OmniVoice.from_pretrained('k2-fsa/OmniVoice', device_map='cuda:0', dtype=torch.float16)
        model.forward = in_halves(model.forward)
        voice_state['cast'] = {name: {
            'sex': voice['sex'],
            'pitch': voice['pitch'],
            'moods': [clip['mood'] for clip in voice['clips']],
            'clips': [model.create_voice_clone_prompt(ref_audio=f"{VOICES}/{clip['file']}", ref_text=clip['text']) for clip in voice['clips']],
        } for name, voice in json.load(open(f'{VOICES}/cast.json', encoding='utf-8')).items()}
        from demucs.pretrained import get_model
        voice_state['splitter'] = get_model('htdemucs').to('cuda').eval()
        for library in ('cublas/lib/libcublasLt.so.12', 'cublas/lib/libcublas.so.12', 'cudnn/lib/libcudnn.so.9'):
            for folder in site.getsitepackages():
                for file in glob.glob(f'{folder}/nvidia/{library}'):
                    ctypes.CDLL(file, mode=ctypes.RTLD_GLOBAL)  # Whisper's engine needs these, Colab has newer ones
        from faster_whisper import WhisperModel
        voice_state['ears'] = WhisperModel('deepdml/faster-whisper-large-v3-turbo-ct2', device='cuda', compute_type='int8_float16')
        from speechbrain.inference.speaker import EncoderClassifier
        voice_state['who'] = EncoderClassifier.from_hparams(WHO, savedir='/content/who', run_opts={'device': 'cuda'})
        voice_state['sexes'] = _load_hearing(SEXES, 'gender')
        voice_state['moods'] = _load_hearing(MOODS, 'classifier')
        speak([{'text': 'ಸರಿ, ಆಯ್ತು.', 'voice': next(iter(voice_state['cast'])), 'tone': 0, 'language': 'kn', 'seconds': 1.2, 'level': None}], quiet=True)
        if GEMMA_WRITES:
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
        if last and start - last['end'] < 0.3 and not SENTENCE_END.search(last['original']):
            last['end'] = end
            last['original'] += text
        else:
            phrases.append({'start': start, 'end': end, 'original': text.strip()})
    return phrases


def _load_hearing(name, head):
    """A small model that listens to a voice. head: 'gender' (woman, man, child) or 'classifier' (how excited it sounds,
    then two values that are not used). Non-commercial use only, like OmniVoice."""
    import torch
    from huggingface_hub import hf_hub_download
    from safetensors.torch import load_file
    from transformers import AutoConfig, Wav2Vec2Model
    weights = load_file(hf_hub_download(name, 'model.safetensors'))
    body = Wav2Vec2Model(AutoConfig.from_pretrained(name))
    body.load_state_dict({k[9:]: v for k, v in weights.items() if k.startswith('wav2vec2.')})
    body = body.cuda().half().eval()
    top = {k[len(head) + 1:]: v.cuda().half() for k, v in weights.items() if k.startswith(f'{head}.')}

    def hear(sound):
        with torch.no_grad():
            x = body(torch.from_numpy((sound - sound.mean()) / (sound.std() + 1e-5)).cuda().half()[None]).last_hidden_state.mean(1)
            return (torch.tanh(x @ top['dense.weight'].T + top['dense.bias']) @ top['out_proj.weight'].T + top['out_proj.bias'])[0].float()
    return hear


def portrait(sound):
    """What one line sounds like (16 kHz, without music): whose voice, woman, man or child, pitch, excitement, loudness."""
    import librosa, numpy as np, torch
    with torch.no_grad():
        print_ = voice_state['who'].encode_batch(torch.from_numpy(sound.copy())[None].cuda()).squeeze().float().cpu().numpy()
    pitch = librosa.yin(sound, fmin=65, fmax=450, sr=16000, frame_length=1024, hop_length=320)
    loud = librosa.feature.rms(y=sound, frame_length=1024, hop_length=320)[0]
    return {
        'print': print_ / np.linalg.norm(print_),
        'seconds': len(sound) / 16000,
        'sex': torch.softmax(voice_state['sexes'](sound), 0).cpu().numpy(),
        'pitch': [float(np.median(pitch[loud[:len(pitch)] >= np.median(loud)]))],
        'mood': float(voice_state['moods'](sound)[0]),
        'level': loudness(sound),
    }


def loudness(sound):
    import numpy as np
    return float(20 * np.log10(np.sqrt(np.mean(np.square(sound))) + 1e-6))


def _together(parts):
    return {
        'print': sum(p['print'] * min(p['seconds'], 3) for p in parts),
        'seconds': sum(p['seconds'] for p in parts),
        'sex': sum(p['sex'] * p['seconds'] for p in parts),
        'pitch': [x for p in parts for x in p['pitch']],
    }


def _likeness(a, b):
    """About 0 for two people, 0.3 to 0.7 for one. Lower when one sounds like a man and the other like a woman."""
    import numpy as np
    apart = np.abs(a['sex'] / a['sex'].sum() - b['sex'] / b['sex'].sum()).sum()
    return float(a['print'] @ b['print'] / np.linalg.norm(a['print']) / np.linalg.norm(b['print']) - apart / 8)


def who_speaks(portraits, people, goes_on):
    """Finds out which lines belong to one person -> a number per line, an index into people. people are the characters of
    the film so far; new ones are added. goes_on: per line, whether it goes on with the sentence of the line before.
    A voice is hard to tell from a word or two: someone who says little is taken for the one they sound most like."""
    import numpy as np
    groups = []
    for i in range(len(portraits)):
        if goes_on[i] and groups:
            groups[-1].append(i)
        else:
            groups.append([i])
    like = np.array([[_likeness(a, b) for b in portraits] for a in portraits])
    while len(groups) > 1:
        best, a, b = max((like[np.ix_(groups[a], groups[b])].mean(), a, b) for a in range(len(groups)) for b in range(a))
        if best < 0.2:
            break
        groups[b] += groups.pop(a)
    found = [None] * len(portraits)
    for group in sorted(groups, key=lambda group: -sum(portraits[i]['seconds'] for i in group)):
        someone = _together([portraits[i] for i in group])
        nearest = max(((_likeness(someone, known), n) for n, known in enumerate(people)), default=None)
        if nearest and (nearest[0] >= (0.27 if someone['seconds'] >= 2 else 0.05) or someone['seconds'] < 1):
            n = nearest[1]
            people[n].update(_together([someone]) | {
                'print': people[n]['print'] + someone['print'],
                'seconds': people[n]['seconds'] + someone['seconds'],
                'sex': people[n]['sex'] + someone['sex'],
                'pitch': people[n]['pitch'] + someone['pitch'],
            })
        else:
            n = len(people)
            people.append(someone)
        for i in group:
            found[i] = n
    return found


def cast(person, people):
    """The voice for a character: of the right sex, near in pitch, and if possible not yet anybody else's."""
    import numpy as np
    sex = ('female', 'male', 'child')[int(person['sex'].argmax())]
    if person.get('voice') and voice_state['cast'][person['voice']]['sex'] == sex:
        return person['voice']
    pitch = np.median(person['pitch'])
    taken = [other['voice'] for other in people if other is not person and other.get('voice')]
    person['voice'] = min((name for name, voice in voice_state['cast'].items() if voice['sex'] == sex),
                          key=lambda name: abs(12 * np.log2(voice_state['cast'][name]['pitch'] / pitch)) + 12 * taken.count(name))
    return person['voice']


def give_voices(lines, voices, film):
    """Adds to each line who says it, man or woman, the voice and tone to dub it with, and how loud it was."""
    import numpy as np
    if voice_state.get('film') != film:
        voice_state.update(film=film, people=[])
    people = voice_state['people']
    portraits = []
    for line in lines:
        start = int(max(0, line['start'] - 0.05) * 16000)
        portraits.append(portrait(voices[start:max(start + 4800, int((line['end'] + 0.05) * 16000))]))
    if not portraits:
        return
    usual = np.median([p['level'] for p in portraits])
    goes_on = [bool(last) and not SENTENCE_END.search(last['original']) and line['start'] - last['end'] < 0.6
               for last, line in zip([None] + lines, lines)]
    for line, look, n in zip(lines, portraits, who_speaks(portraits, people, goes_on)):
        voice = cast(people[n], people)
        tones = voice_state['cast'][voice]['moods']
        line.update(
            person=n,
            gender='male' if voice_state['cast'][voice]['sex'] == 'male' else 'female',
            mood=look['mood'],
            voice=voice,
            tone=min(range(len(tones)), key=lambda i: abs(tones[i] - look['mood'])),
            level=float(np.clip(look['level'], usual - 5, usual + 5)),
        )


def join_short(lines):
    """Joins neighbouring sentences of one speaker: said together they sound better and are voiced faster."""
    joined = []
    for line in lines:
        last = joined[-1] if joined else None
        if last and last['person'] == line['person'] and last['tone'] == line['tone'] and line['start'] - last['end'] < 0.5 and line['end'] - last['start'] < 5:
            last['end'] = line['end']
            last['original'] += ' ' + line['original']
        else:
            joined.append(dict(line))
    return joined


def prepare(sound, language, earlier, film):
    """48 kHz stereo Opus -> prints { sound: the same without voices, lines: [{start, end, gender, voice, tone, level,
    original}] }, and with Gemma also the text and sound of each line. film: tells one film from the next, for its characters."""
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
    give_voices(lines, voice, film)
    lines = join_short(lines)
    heard = time.time()
    if lines and GEMMA_WRITES:
        lines = script(lines, language, earlier, gemma)
    written = time.time()
    file = io.BytesIO()
    sf.write(file, rest.clamp(-1, 1).cpu().numpy().T, 48000, format='OGG', subtype='OPUS', compression_level=0.7)
    torch.cuda.empty_cache()
    took = [round(b - a, 1) for a, b in ((began, split), (split, heard), (heard, written))]
    print('@@' + json.dumps({'sound': base64.b64encode(file.getvalue()).decode(), 'lines': lines, 'took': took}) + '@@')


def in_halves(forward):
    """OmniVoice looks at every line twice, with and without its text and sample voice, and fills up the much shorter second
    look to the length of the first. Doing them one after the other gives the same speech in about two thirds of the time.
    It relies on how version 0.2.1 lays out its input, so look here again before installing another version."""
    def run(input_ids, audio_mask, attention_mask):
        n = len(input_ids) // 2
        short = int(audio_mask[n:].sum(1).max())
        full = forward(input_ids=input_ids[:n], audio_mask=audio_mask[:n], attention_mask=attention_mask[:n]).logits
        bare = forward(input_ids=input_ids[n:, :, :short], audio_mask=audio_mask[n:, :short],
                       attention_mask=attention_mask[n:, :, :short, :short]).logits
        logits = full.new_zeros((2 * n, *full.shape[1:]))
        logits[:n], logits[n:, :, :short] = full, bare
        return types.SimpleNamespace(logits=logits)
    return run


def _perform(lines):
    """One clip (24 kHz) per line."""
    import numpy as np
    # Lines of similar length together: a batch takes as long as its longest line, times their number.
    order = sorted(range(len(lines)), key=lambda i: len(lines[i]['text']))
    clips = [None] * len(lines)
    for at in range(0, len(order), 4):
        some = [lines[i] for i in order[at:at + 4]]
        made = voice_state['model'].generate(
            text=[line['text'] for line in some],
            language=[line['language'] for line in some],
            voice_clone_prompt=[voice_state['cast'][line['voice']]['clips'][line['tone']] for line in some],
            duration=[line['seconds'] for line in some],
            num_step=32,  # chosen by ear: 64 takes twice as long
            pad_duration=0,  # speak() looks at how the voice ends, then lets it die away
            fade_duration=0,
        )
        for i, clip in zip(order[at:at + 4], made):
            clips[i] = np.asarray(clip, dtype=np.float32).squeeze()
    return clips


def understood(clips, language):
    """What Whisper hears in each clip. They go in together, with silence between them, which is faster than one by one."""
    import librosa, numpy as np
    texts, at = [''] * len(clips), 0
    small = [librosa.resample(clip, orig_sr=24000, target_sr=16000) for clip in clips]
    while at < len(clips):
        tape, spans, length = [], [], 0
        while at < len(clips) and (not spans or length + len(small[at]) < 28 * 16000):
            spans.append((at, length / 16000, (length + len(small[at])) / 16000))
            tape += [small[at], np.zeros(11200, dtype=np.float32)]
            length += len(small[at]) + 11200
            at += 1
        segments, _ = voice_state['ears'].transcribe(np.concatenate(tape), language=language, beam_size=1, temperature=0,
                                                     word_timestamps=True, condition_on_previous_text=False)
        for word in (w for s in segments for w in s.words):
            middle = (word.start + word.end) / 2
            texts[min(spans, key=lambda span: max(span[1] - middle, middle - span[2], 0))[0]] += word.word
    return texts


def misheard(said, line):
    """How much of a line Whisper did not understand, 0 to 1. A clear line gets about 0.2: it spells some words its own way."""
    said, wanted = (''.join(c for c in text if unicodedata.category(c)[0] in 'LM')  # letters and vowel signs
                    for text in (said, re.sub(r'\[.*?\]', '', line['text'])))
    row = list(range(len(said) + 1))
    for i, a in enumerate(wanted, 1):
        corner, row[0] = row[0], i
        for j, b in enumerate(said, 1):
            corner, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, corner + (a != b))
    return min(1, row[-1] / max(1, len(wanted)))


def cut_off(clip):
    """Did the time run out in the middle of the last word? Then the voice is still strong in the last 20 ms."""
    return len(clip) > 4800 and loudness(clip[-480:]) - max(loudness(clip[at:at + 480]) for at in range(0, len(clip) - 480, 480)) > -12


def soft_end(clip):
    """Lets the voice die away over 60 ms instead of stopping dead, and adds a moment of silence."""
    import numpy as np
    clip = clip.copy()
    fade = min(1440, len(clip))
    clip[-fade:] *= np.cos(np.linspace(0, np.pi / 2, fade, dtype=np.float32)) ** 2
    return np.concatenate([clip, np.zeros(960, dtype=clip.dtype)])


def unclear(clips, lines):
    """{ number: how much was misheard } for the lines that came out as gibberish. Whisper sometimes gets lost in the whole
    row, so a line that seems wrong is played to it once more, alone."""
    heard = understood(clips, lines[0]['language'])
    return {i: wrong for i, line in enumerate(lines) if misheard(heard[i], line) > 0.45
            and (wrong := misheard(understood([clips[i]], line['language'])[0], line)) > 0.45}


def speak(lines, quiet=False):
    """[{ text, voice, tone, language, seconds, level }] -> prints one FLAC clip per line. seconds: the time it gets.
    level: how loud the original line was, or None."""
    import numpy as np, soundfile as sf
    began = time.time()
    clips = _perform(lines)
    spoken = time.time()
    # Now and then a line comes out as gibberish, or stops before its end. Those get a second try with a
    # little more time, which nearly always helps; with much more it adds words of its own.
    gibberish = unclear(clips, lines)
    bad = [i for i in range(len(lines)) if i in gibberish or cut_off(clips[i])]
    if bad:
        again = [{**lines[i], 'seconds': lines[i]['seconds'] * 1.12} for i in bad]
        new = _perform(again)
        still = unclear(new, again)
        for n, i in enumerate(bad):
            if (still.get(n, 0), cut_off(new[n])) < (gibberish.get(i, 0), cut_off(clips[i])):
                clips[i] = new[n]
    out = []
    for clip, line in zip(map(soft_end, clips), lines):
        if line['level'] is not None:  # as loud as the original line, but never distorted
            clip = clip * min(10 ** ((line['level'] - loudness(clip)) / 20), 0.97 / max(0.01, np.abs(clip).max()))
        file = io.BytesIO()
        sf.write(file, clip, 24000, format='FLAC', subtype='PCM_16')
        out.append(base64.b64encode(file.getvalue()).decode())
    if not quiet:
        print('@@' + json.dumps({'clips': out, 'again': len(bad), 'took': [round(spoken - began, 1), round(time.time() - spoken, 1)]}) + '@@')


threading.Thread(target=_load, daemon=True).start()
