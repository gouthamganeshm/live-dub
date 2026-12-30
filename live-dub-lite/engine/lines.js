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

/** Joins what one person says without a break, because a voice sounds more natural with more to say. */
export function join(lines, { gap = 0.45, longest = 5.5 } = {}) {
  const out = [];
  for (const line of lines) {
    const last = out.at(-1);
    if (last && last.who === line.who && line.start - last.end < gap && line.end - last.start < longest) out[out.length - 1] = { ...last, ...asLine([...last.words, ...line.words]) };
    else out.push(line);
  }
  return out;
}
