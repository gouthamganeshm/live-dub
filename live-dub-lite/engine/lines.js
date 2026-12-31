// Words with their times -> lines for one speaker each, short enough to stay with the picture.

const LONGEST = 11; // seconds. Half a sentence is hard to translate, so only very long ones are cut
const PAUSE = 0.55;
const JOINING = /^(and|but|so|because|that|which|who|when|where|while|if|then|or|to|for|with|after|before|until)$/i;

const bare = (word) => word.replace(/[^\p{L}\p{N}']/gu, '');
const ends = (word) => /[.?!…]["']?$/.test(word.text) && !/^(mr|mrs|ms|dr|st|jr)\.$/i.test(word.text);
export const asLine = (words) => ({ start: words[0].start, end: words.at(-1).end, text: words.map((word) => word.text).join(' '), words });

/** Where a long stretch is best cut: at a comma, a pause or a joining word, near its middle. */
function halve(words) {
  const [from, to] = [words[0].start, words.at(-1).end];
  let best = null;
  for (let i = 2; i <= words.length - 2; i++) {
    const gap = words[i].start - words[i - 1].end;
    const middle = 1 - Math.abs(((words[i].start - from) / (to - from)) * 2 - 1);
    const score = 2 * middle + (/[,;:]$/.test(words[i - 1].text) ? 1.2 : 0) + Math.min(1.5, 4 * gap) + (JOINING.test(bare(words[i].text)) ? 0.8 : 0);
    if (!best || score > best.score) best = { i, score };
  }
  return best ? [words.slice(0, best.i), words.slice(best.i)] : [words];
}

const shorten = (words) => (words.at(-1).end - words[0].start <= LONGEST || words.length < 5 ? [words] : halve(words).flatMap((part) => (part === words ? [part] : shorten(part))));

/** "Put 28 of them." is how the listener writes "but 28 of them": nobody puts something without a place. */
export const mended = (words) => words.map((word, i) => (/^put$/i.test(word.text) && /^\d+$/.test(words[i + 1]?.text ?? '') && words[i + 2]?.text === 'of' ? { ...word, text: word.text.replace(/^P/, 'B').replace(/^p/, 'b') } : word));

/** The smallest stretches one person surely says: sentences, cut at pauses. toneAt(start, end) tells how high it was said. */
export function sentences(words, toneAt = () => NaN) {
  const out = [];
  let now = [];
  words.forEach((word, i) => {
    now.push(word);
    const next = words[i + 1];
    let cut = !next || ends(word) || next.start - word.end > PAUSE;
    const left = words.slice(i + 1).findIndex(ends) + 1 || words.length - i - 1; // words to the end of the sentence
    if (!cut && next.start - word.end > 0.12 && now.length > 2 && left > 2) {
      // Another speaker may answer in the middle of what looks like one sentence: a man after a woman, say.
      const [before, after] = [toneAt(word.end - 1, word.end), toneAt(next.start, next.start + 1)];
      cut = Math.abs(before - after) > 6;
    }
    if (cut) {
      out.push(now);
      now = [];
    }
  });
  return out.flatMap(shorten).map(asLine);
}

// A narrator stops for effect in the middle of a sentence, and the listener takes that for its end.
const GOES_ON = /^(?:(?!(?:nothing|something|anything|everything|during|king|morning|evening|being)\b)\p{L}{2,}ing|called|named|known|of|than|into|from|with|by|to|which|whose)$/iu;
export const open = (line) => !ends(line.words.at(-1)) || /(?:\.\.\.|…)$/.test(line.text) || /^(?:here|there|today|now|then|tonight)\.$/i.test(line.text);
const VERB = /^(?:i|you|he|she|we|they|it|there|this|that|who|what|let|is|are|was|were|be|has|have|had|will|would|can|could|must|should|do|does|did|\w+n't|\w+'(?:re|ll|ve|d|m)|(?:it|he|she|that|there|here|what|who|let)'s|\w{2,}ed)$/i;
const goesOn = ({ words }) => words.length > 1 && (GOES_ON.test(bare(words[0].text)) || /^(?:is|are|was|were)$/i.test(bare(words[0].text)) || (/^(?:and|or|but|at|in|on)$/i.test(bare(words[0].text)) && words.length < 8 && !words.some((word) => VERB.test(word.text.replace(/[.,!]+$/, '')))));
const CALL = /^(?:and|but|so|or|well|yes|no|yeah|now|then|also|okay|ok|right|look|listen|see|today|friends?|because|actually|hey|oh)$/i;
const small = (text) => (/^(?:I\b|I'|\p{Lu}{2})/u.test(text) ? text : text[0].toLowerCase() + text.slice(1));

/** Two pieces of one sentence -> one, without the full stop between them. */
function mend(before, after) {
  const pause = /ing$|^but$/i.test(bare(after.words[0].text)) || (before.words.length < 3 && before.words.every((word) => CALL.test(bare(word.text)))) ? ',' : '';
  const words = [...before.words.slice(0, -1), { ...before.words.at(-1), text: before.words.at(-1).text.replace(/[.…]+$|(?<![,;:.…])$/, pause) }];
  return asLine([...words, ...(open(before) ? after.words : [{ ...after.words[0], text: small(after.words[0].text) }, ...after.words.slice(1)])]);
}

/**
 * Joins what one person says without a break, because a voice sounds more natural with more to say; and a sentence said in pieces,
 * because half of one cannot be translated. thought: many stop for two seconds in the middle of a sentence, looking for the word.
 */
export function join(lines, { gap = 0.45, longest = 5.5, breath = 1.4, thought = 2.1, sentence = 13 } = {}) {
  const out = [];
  for (const line of lines) {
    const last = out.at(-1);
    if (last && last.who === line.who && line.start - last.end < (ends(last.words.at(-1)) ? breath : thought) && line.end - last.start < sentence && !/\?$/.test(last.text) && (open(last) || goesOn(line))) out[out.length - 1] = { ...last, ...mend(last, line) };
    else if (last && last.who === line.who && line.start - last.end < gap && line.end - last.start < longest) out[out.length - 1] = { ...last, ...asLine([...last.words, ...line.words]) };
    else out.push(line);
  }
  return out;
}

const CARRY = 7; // seconds

/** Does the last sentence of a scene go on in the next one? -> where it starts (seconds, on a tenth), or null. length: of the scene. */
export function unfinished(words, length) {
  const lines = join(sentences(words).map((line) => ({ ...line, who: 0 })), { longest: 0 });
  const last = lines.at(-1);
  if (!last || length - last.start > CARRY || (!open(last) && length - last.end > 0.9)) return null;
  const at = Math.floor(10 * Math.max(last.start - 0.3, lines.at(-2)?.end ?? 0)) / 10;
  return at > 0 ? at : null;
}
