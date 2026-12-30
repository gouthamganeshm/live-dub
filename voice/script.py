# The script writer's instructions, and how its answer becomes lines to dub. Runs on this PC when Claude writes, and inside
# the Colab session when Gemma does.
import re

# Models write textbook language unless shown how people talk. The example scenes do more than the rules.
BRIEF = {'kn': """You write Kannada dubbing scripts for films. Every line must sound said, not translated: the way people in Mysuru (Mysore) chat at home and on the street.
You get the numbered lines of one scene, each with who speaks and the most words that fit in its time.
First write line 0: in a few English words, who talks to whom, ನೀನು or ನೀವು, and the mood. Then the lines.
How to make a line flow:
- Forget the English sentence. Ask what this person wants to say right now, and say that in one breath, as somebody from Mysuru would. Insults, jokes and idioms become what people there would say.
- Leave out what is clear anyway: ನಾನು, ನೀನು and ಅದು mostly go, the verb already tells it.
- Short spoken forms: ಒಂದ್, ನಿಮ್ಷ, ಹೆಂಗೆ, ಯಾಕ್, ಮಾಡ್ತಿದೀನಿ, ಹೇಳಿದ್ನಲ್ಲ, ಹೋಗ್ಬಿಟ್ಟ, ಇರ್ಲಿ.
- Little words carry the feeling: ಅಯ್ಯೋ, ಅದ್ ಬಿಡು, ತಾನೇ, ಅಲ್ವಾ, ಕಣೋ to a man, ಕಣೇ to a woman, ರೀ. Not in every line.
- English words that people mix in are right (ಟೈಮ್, ಚಾರ್ಜ್, ರೆಡಿ, ಮೂಡ್). Words from books and news are wrong.
- Bookish: ನೀನು ಕರೆ ಮಾಡಬಹುದಿತ್ತು. Said: ಒಂದ್ ಫೋನ್ ಮಾಡಕ್ಕೇನಾಗಿತ್ತು? Bookish: ನಾನು ಅಸ್ತವ್ಯಸ್ತವಾಗಿ ಕಾಣ್ತಿದ್ದೀನಿ. Said: ನೋಡು, ಹೆಂಗಿದೀನಿ!
Rules:
- The meaning stays right, and so do person, tense and gender. Friends, couples and family say ನೀನು; strangers and elders get ನೀವು and ರೀ. Keep to what line 0 says.
- Let the words fit whether a man or a woman speaks, and to whom.
- Every number, time and amount of money in Kannada words, the way people say it, never digits. The words after a number are its value: never change it.
- Stay within the word limit: leave out what is not needed, never the point of the line.
- Only if the original line itself laughs, sighs or gasps (Haha, Ugh, Oh!), start yours with [laughter], [sigh] or [surprise-oh].
- After line 0 only Kannada script. The same line numbers, one line each, nothing else.""",
# Kannada often takes longer to say than English, and a hurried voice sounds like a machine: too long lines come back here.
'kn-shorter': """You shorten Kannada dubbing lines that take too long to say. You get each line with the most words it may have and what it means in English.
Say the same thing the short way people in Mysuru would say it: keep the point and the feeling, drop names, ನಾನು, ನೀನು and everything that is clear anyway. Never bookish, never half a sentence.
Answer with the same numbers, one short line each, only Kannada script, nothing else."""}
EXAMPLES = {'kn': [("""1. (man, 7 words) Hey, where were you? I've been calling you since 9:30 (ಒಂಬತ್ತೂವರೆ).
2. (woman, 5 words) Sorry, my phone was dead.
3. (man, 4 words) You always say that!
4. (woman, 5 words) What do you want me to do, cry about it?
5. (woman, 5 words) I was worried about you, that's all.
6. (woman, 5 words) I know. Come on, let's eat something.
7. (man, 7 words) If I hadn't come, you would have left without me.
8. (woman, 3 words) Ugh, forget it. It's over.
9. (woman, 5 words) Excuse me, two coffees, please. How much is that?
10. (man, 4 words) That's 45 (ನಲವತ್ತೈದು) rupees, ma'am.""", """0. Couple, ನೀನು, annoyed and hurt. At the end she pays a waiter, ನೀವು.
1. ಏಯ್, ಎಲ್ಲಿದ್ದೆ ನೀನು? ಒಂಬತ್ತೂವರೆಯಿಂದ ಫೋನ್ ಮಾಡ್ತಾನೇ ಇದೀನಿ.
2. ಸಾರಿ ಕಣೋ, ಫೋನ್ ಆಫ್ ಆಗ್ಬಿಟ್ಟಿತ್ತು.
3. ಯಾವಾಗ್ಲೂ ಇದನ್ನೇ ಹೇಳ್ತೀಯ ಕಣೇ!
4. ಏನ್ ಮಾಡ್ಲಿ ಈಗ, ಅಳ್ತಾ ಕೂತ್ಕೊಳ್ಲಾ?
5. ನಿಂಗೇನಾಯ್ತೋ ಅಂತ ಗಾಬ್ರಿ ಆಗಿತ್ತು, ಅಷ್ಟೇ.
6. ಗೊತ್ತು ಕಣೋ. ಬಾ, ಏನಾದ್ರೂ ತಿನ್ನೋಣ.
7. ನಾನ್ ಬರ್ದೇ ಇದ್ದಿದ್ರೆ, ನೀನು ನನ್ ಬಿಟ್ಟು ಹೋಗ್ಬಿಡ್ತಿದ್ದೆ.
8. [sigh] ಬಿಡು. ಎಲ್ಲಾ ಮುಗ್ದೋಯ್ತು.
9. ರೀ, ಎರಡು ಕಾಫಿ ಕೊಡಿ. ಎಷ್ಟಾಯ್ತು?
10. ನಲವತ್ತೈದು ರೂಪಾಯಿ ಆಯ್ತು ಮೇಡಮ್."""), ("""1. (woman, 5 words) Where have you been? It's half past ten.
2. (man, 7 words) Traffic was terrible. I sat there for 45 (ನಲವತ್ತೈದು) minutes.
3. (woman, 3 words) You could have called, you know.
4. (man, 8 words) My battery died. Anyway, I got the tickets, two for 350 (ಮುನ್ನೂರ ಐವತ್ತು) rupees.
5. (woman, 3 words) Wait, seriously? You actually got them?
6. (man, 7 words) Told you I would. The show starts at 7 (ಏಳು), so hurry up.
7. (woman, 5 words) Give me five minutes. I look like a mess.
8. (man, 9 words) You look great. Come on, let's go before I change my mind.""", """0. Couple, ನೀನು, annoyed first, then playful.
1. ಎಲ್ಲಿಗ್ ಹೋಗಿದ್ಯೋ? ಟೈಮ್ ಹತ್ತೂವರೆ ಆಯ್ತು!
2. ಅಯ್ಯೋ, ಟ್ರಾಫಿಕ್ ಕಣೇ! ಮುಕ್ಕಾಲ್ ಗಂಟೆ ಅಲ್ಲೇ ಸಿಕ್ಕಾಕೊಂಡಿದ್ದೆ.
3. ಒಂದ್ ಫೋನ್ ಮಾಡಕ್ಕೇನಾಗಿತ್ತು?
4. ಚಾರ್ಜ್ ಇರ್ಲಿಲ್ಲ. ಅದ್ ಬಿಡು, ಟಿಕೆಟ್ ಸಿಕ್ತು! ಎರಡಕ್ಕೆ ಮುನ್ನೂರೈವತ್ತು.
5. ಏನು, ನಿಜ್ವಾಗ್ಲೂ? ಸಿಕ್ಬಿಡ್ತಾ?
6. ತರ್ತೀನಿ ಅಂತ ಹೇಳಿದ್ನಲ್ಲ! ಏಳಕ್ಕೆ ಶೋ, ಬೇಗ ರೆಡಿಯಾಗು.
7. ಐದೇ ನಿಮ್ಷ ಇರೋ. ನೋಡು, ಹೆಂಗಿದೀನಿ!
8. ಚೆನ್ನಾಗೇ ಇದೀಯ. ಬಾ ಬಾ, ಆಮೇಲೆ ನನ್ ಮೂಡ್ ಚೇಂಜ್ ಆಗ್ಬಿಡುತ್ತೆ.""")],
'kn-shorter': [("""1. (3 words) ನೀನು ನನಗೆ ಮೊದಲೇ ಫೋನ್ ಮಾಡಿ ಹೇಳಬಹುದಿತ್ತಲ್ವಾ? = You could have called me before.
2. (3 words) ನನಗೆ ಈಗ ತುಂಬಾ ಹಸಿವಾಗ್ತಿದೆ, ಏನಾದ್ರೂ ತಿನ್ನೋಣ ಬಾ. = I'm really hungry, come on, let's eat something.
4. (4 words) ಅವನು ಏನು ಹೇಳಿದ್ರೂ ನಾನು ಅವನ ಮಾತನ್ನ ಯಾವತ್ತೂ ನಂಬಲ್ಲ. = Whatever he says, I will never believe him.
7. (2 words) ನನ್ನ ಮನಸ್ಸಿಗೆ ತುಂಬಾ ಬೇಜಾರಾಗಿದೆ ಕಣೋ. = I feel really bad, man.""", """1. ಫೋನ್ ಮಾಡಕ್ಕೇನಾಗಿತ್ತು?
2. ಹಸಿವಾಗ್ತಿದೆ, ಬಾ ತಿನ್ನೋಣ.
4. ಅವ್ನ್ ಮಾತು ನಂಬಲ್ಲ ನಾನು.
7. ಬೇಜಾರಾಗಿದೆ ಕಣೋ.""")]}
FOREIGN = {'kn': re.compile(r"[^\u0c80-\u0cff\u200c\u200dA-Za-z0-9\s.,!?…'’\"-]")}
DOUBLED = re.compile('([ಕ-ಹ]್)\\1(?=[ಕ-ಹ])')  # ಕೊಳ್ಳ್ತೀನಿ, a slip of the writer that the voice stumbles over -> ಕೊಳ್ತೀನಿ
SOUND = re.compile(r'\[(laughter|sigh|surprise-oh)\]')  # the voice can perform these
WORDS_PER_SEC = 1.9  # the voice's natural pace
LETTERS_PER_SEC = 12.7
TOO_LONG = 1.35  # times its room: then a line is sent back to be shortened

# Gemma knows how people talk but often writes the full or the bookish form. Whole words, in order; ␣ stands for "another
# word follows without a pause", because these are only cut short in the middle of a sentence.
SAID = {'kn': [(re.compile(rf"(?<![ಀ-೿‌‍]){old.replace('␣', r'(?= [ಀ-೿])')}(?![ಀ-೿‌‍])"), new) for old, new in (
    ('ನನಗೆ', 'ನಂಗೆ'), ('ನಿನಗೆ', 'ನಿಂಗೆ'), ('ನನಗೂ', 'ನಂಗೂ'), ('ನಿನಗೂ', 'ನಿಂಗೂ'), ('ನನಗಂತೂ', 'ನಂಗಂತೂ'), ('ನಮಗೆ', 'ನಮ್ಗೆ'), ('ನಿಮಗೆ', 'ನಿಮ್ಗೆ'), ('ನಿಮಿಷ', 'ನಿಮ್ಷ'), ('ನಿನಗೇನು', 'ನಿಂಗೇನು'),
    ('ನನ್ನ␣', 'ನನ್'), ('ನಿನ್ನ␣', 'ನಿನ್'), ('ನಮ್ಮ␣', 'ನಮ್'), ('ನಿಮ್ಮ␣', 'ನಿಮ್'), ('ಒಂದು␣', 'ಒಂದ್'), ('ಏನು␣', 'ಏನ್'), ('ಯಾಕೆ␣', 'ಯಾಕ್'),
    ('ಹೇಗೆ', 'ಹೆಂಗೆ'), ('ಹಾಗೆ', 'ಹಂಗೆ'), ('ಹೀಗೆ', 'ಹಿಂಗೆ'), ('ಅವನು', 'ಅವ್ನು'), ('ಅವಳು', 'ಅವ್ಳು'), ('ಅವರು', 'ಅವ್ರು'), ('ಇವನು', 'ಇವ್ನು'),
    ('ಇವಳು', 'ಇವ್ಳು'), ('ಇವರು', 'ಇವ್ರು'), ('ಕೆಲಸ', 'ಕೆಲ್ಸ'), ('ನಿಜವಾಗ್ಲೂ', 'ನಿಜ್ವಾಗ್ಲೂ'), ('ನಿಜವಾಗಿಯೂ', 'ನಿಜ್ವಾಗ್ಲೂ'), ('ಆದರೆ', 'ಆದ್ರೆ'),
    ('ಅಂದರೆ', 'ಅಂದ್ರೆ'), ('ಎಂದು', 'ಅಂತ'), ('ಖಂಡಿತ', 'ಪಕ್ಕಾ'), ('ಖಂಡಿತವಾಗಿ', 'ಪಕ್ಕಾ'), ('ದಯವಿಟ್ಟು', 'ಪ್ಲೀಸ್'), ('ಧನ್ಯವಾದ(?:ಗಳು)?', 'ಥ್ಯಾಂಕ್ಸ್'),
    ('ಕ್ಷಮಿಸು', 'ಸಾರಿ'), ('ಕ್ಷಮಿಸಿ', 'ಸಾರಿ'), ('ವಿಚ್ಛೇದನ', 'ಡಿವೋರ್ಸ್'), ('ವಿಚ್ಛೇದನಕ್ಕೆ', 'ಡಿವೋರ್ಸ್‌ಗೆ'), ('ಸಮಸ್ಯೆ', 'ಪ್ರಾಬ್ಲಮ್'), ('ಸಮಯ', 'ಟೈಮ್'),
    ('ಮುಗಿತ ಆಯ್ತು', 'ಮುಗೀತು'), ('ಮುಗಿತಾಯ್ತು', 'ಮುಗೀತು'), ('([ಀ-೿]*[ಕ-ಹ])್ತೈತಿ', r'\1ುತ್ತೆ'), ('nonsense', 'ನಾನ್ಸೆನ್ಸ್'),
    ('ಆಲೋಚನೆ', 'ಯೋಚ್ನೆ'), ('ಯೋಚನೆ', 'ಯೋಚ್ನೆ'), ('ಆತ್ಮವಿಶ್ವಾಸ', 'ಕಾನ್ಫಿಡೆನ್ಸ್'),
    ('([ಀ-೿]*[ಕ-ಹ])ಬೇಕು', r'\1್ಬೇಕು'), ('([ಀ-೿]*[ಕ-ಹ])ಬೇಡ', r'\1್ಬೇಡ'), ('([ಀ-೿]+ಿ)ದರೆ', r'\1ದ್ರೆ'), ('([ಀ-೿]*)ದ್ದರೆ', r'\1ದ್ರೆ'), ('([ಀ-೿]+[ವಳರಯದನ]ನ್ನ)ು', r'\1'),
)]}


# The voice reads digits as gibberish. The writer is told to use words; this catches what it leaves.
SMALL = 'ಸೊನ್ನೆ ಒಂದು ಎರಡು ಮೂರು ನಾಲ್ಕು ಐದು ಆರು ಏಳು ಎಂಟು ಒಂಬತ್ತು ಹತ್ತು ಹನ್ನೊಂದು ಹನ್ನೆರಡು ಹದಿಮೂರು ಹದಿನಾಲ್ಕು ಹದಿನೈದು ಹದಿನಾರು ಹದಿನೇಳು ಹದಿನೆಂಟು ಹತ್ತೊಂಬತ್ತು'.split()
TENS = 'ಇಪ್ಪತ್ತ ಮೂವತ್ತ ನಲವತ್ತ ಐವತ್ತ ಅರವತ್ತ ಎಪ್ಪತ್ತ ಎಂಬತ್ತ ತೊಂಬತ್ತ'.split()
AFTER_TENS = 'ು ೊಂದು ೆರಡು ಮೂರು ನಾಲ್ಕು ೈದು ಾರು ೇಳು ೆಂಟು ೊಂಬತ್ತು'.split()
HUNDREDS = 'ನೂರ ಇನ್ನೂರ ಮುನ್ನೂರ ನಾನೂರ ಐನೂರ ಆರ್ನೂರ ಏಳ್ನೂರ ಎಂಟ್ನೂರ ಒಂಬೈನೂರ'.split()


def kannada_number(n):
    if n < 20:
        return SMALL[n]
    if n < 100:
        return TENS[n // 10 - 2] + AFTER_TENS[n % 10]
    if n < 1000:
        return HUNDREDS[n // 100 - 1] + (' ' + kannada_number(n % 100) if n % 100 else 'ು')
    for size, name, joined in ((10 ** 7, 'ಕೋಟಿ', 'ಕೋಟಿ'), (10 ** 5, 'ಲಕ್ಷ', 'ಲಕ್ಷದ'), (1000, 'ಸಾವಿರ', 'ಸಾವಿರದ')):
        if n >= size:
            many = '' if size == 1000 and n < 2000 else kannada_number(n // size) + ' '
            return many + (f'{joined} {kannada_number(n % size)}' if n % size else name)


def numbers_in_words(text):
    """'10:30ಕ್ಕೆ' -> 'ಹತ್ತು ಮೂವತ್ತಕ್ಕೆ'"""
    def words(found):
        digits = found[0].replace(',', '')
        # Phone numbers and the like are said one digit at a time.
        said = ' '.join(SMALL[int(d)] for d in digits) if len(digits) > 9 or digits[0] in '0೦' and len(digits) > 1 else kannada_number(int(digits))
        ending = found.string[found.end():found.end() + 1]
        return said[:-1] if said.endswith('ು') and re.match('[ಕ-ಹ]', ending) else said
    text = re.sub(r'(?<=\d)[:-](?=\d)', ' ', re.sub(r'(?<=\d)\.(?=\d)', ' ಪಾಯಿಂಟ್ ', text))
    return re.sub(r'\d+(?:,\d+)*', words, text)


def with_numbers(original):
    """'two for 350 rupees' -> 'two for 350 (ಮುನ್ನೂರ ಐವತ್ತು) rupees': the writer gets large numbers wrong by itself."""
    def add(found):
        half = re.fullmatch(r'(\d{1,2}):30', found[1])
        said = kannada_number(int(half[1]))[:-1] + 'ೂವರೆ' if half else numbers_in_words(found[1])
        return f'{found[0]} ({said})'
    return re.sub(r'(?<!\w)(\d+(?:[.,:]\d+)*)\w*', add, original)


def room(phrases, i):
    """Seconds a line can take before the next one starts."""
    return max(phrases[i]['end'], phrases[i + 1]['start'] if i + 1 < len(phrases) else 0) - phrases[i]['start']


def cleaned(text, language):
    text = re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]|\([^)]*\)', '', text)).strip()
    clean = re.sub(r'\s+', ' ', FOREIGN[language].sub('', numbers_in_words(text))).strip()
    clean = DOUBLED.sub(r'\1', clean)
    for old, new in SAID[language]:
        clean = old.sub(new, clean)
    return clean, not re.search(r'[\w]', ''.join(FOREIGN[language].findall(text))) and not re.search(r'\d', text)


def script(phrases, language, earlier, ask):
    """Adds the dubbed text to each phrase, and sometimes a sound before it. Leaves out phrases the writer gave nothing
    usable for. ask(brief, scene, temperature) -> the writer's answer; brief is a key of BRIEF."""
    who = {'male': 'man', 'female': 'woman'}
    limits = [max(2, min(round(room(phrases, i) * WORDS_PER_SEC), len(p['original'].split()))) for i, p in enumerate(phrases)]
    before = 'Said just before, for context only, do not answer these:\n' + '\n'.join(earlier) + '\n\nThe lines:\n' if earlier else ''
    written, wanted = {}, list(range(len(phrases)))
    for temperature in (0.2, 0.6):  # now and then a digit or a letter of another script slips in: ask once more for that line
        scene = '\n'.join(f"{i + 1}. ({who[phrases[i]['gender']]}, {limits[i]} words) {with_numbers(phrases[i]['original'])}" for i in wanted)
        faulty = set(wanted)
        answer = ask(language, before + scene, temperature)
        for number, text in re.findall(r'^\s*(\d+)[.)]\s*(.+)$', answer, re.M):
            i, sound = int(number) - 1, SOUND.search(text)  # line 0, the note about the scene, is not a line to dub
            clean, fine = cleaned(text, language)
            if i in faulty and re.search(r'\w', clean):
                written[i] = {'text': clean, 'sound': sound and sound[1]}
                if fine:
                    faulty.remove(i)
        wanted = sorted(faulty)
        if not wanted:
            break
    letters = {i: room(phrases, i) * LETTERS_PER_SEC for i in written}  # what fits
    # Shortening changes numbers now and then, so lines with a number stay as they are.
    long = [i for i in sorted(written) if not re.search(r'\d', phrases[i]['original'])
            and (len(written[i]['text']) > letters[i] * TOO_LONG and len(written[i]['text'].split()) > 2
                 or re.search('[A-Za-z]', written[i]['text']))]
    if long:
        scene = '\n'.join(f"{i + 1}. ({max(2, round(letters[i] / 6))} words) {written[i]['text']} = {phrases[i]['original']}" for i in long)
        for number, text in re.findall(r'^\s*(\d+)[.)]\s*(.+)$', ask(f'{language}-shorter', scene, 0.2), re.M):
            i, (clean, fine) = int(number) - 1, cleaned(text, language)
            if i in long and fine and re.search(r'\w', clean) and not re.search('[A-Za-z]', clean):
                # Sometimes far too much is cut. Then the long line may still fit better than the short one.
                now, short = letters[i] / len(written[i]['text']), letters[i] / len(clean)
                if max(short, 1 / short) < max(now, 1 / now) or re.search('[A-Za-z]', written[i]['text']):
                    written[i]['text'] = clean
    return [{**p, **written[i]} for i, p in enumerate(phrases) if i in written]
