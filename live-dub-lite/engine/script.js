// English lines -> what the Kannada voices say: the phrasebook first, the translator for the rest, then everyday speech.
import { address, spoken } from './kannada.js';
import { CROWD, look, POLITE } from './phrasebook.js';

const sentences = (text) => text.split(/(?<=[.?!…]["']?)\s+(?=["']?[\p{L}\d])/u).filter((part) => /[\p{L}\d]/u.test(part));
const joined = (before, said, after) => {
  const text = before ? `${before.replace(/[,.]$/, '')}, ${said}` : said;
  return after ? text.replace(/([.?!]*)$/, `, ${after}$1`) : text;
};

/** Do people here say ನೀವು to each other? Friends, families and enemies do not; a speaker says it to the whole room. */
export const isPolite = (lines) => lines.reduce((sum, line) => sum + (CROWD.test(line) ? 4 : POLITE.test(line) ? 1 : 0), 0) > lines.length / 8;

/** lines: English. write: from loadWriter. english: a Map of English words in Kannada letters. -> one Kannada line for each. */
export async function script(lines, { write, english, polite = isPolite(lines) }) {
  const parts = lines.map((line) => sentences(line).map((sentence) => look(sentence, polite)));
  const asked = [...new Set(parts.flat().map((part) => part.ask ?? part.name).filter(Boolean))];
  const written = new Map();
  if (asked.length) (await write(asked)).forEach((kannada, i) => written.set(asked[i], kannada));
  return parts.map((line) =>
    line
      .map((part) => {
        const name = part.name && spoken(written.get(part.name), english).replace(/[.?!]$/, '');
        if (part.said) return [part.opening, name, part.said].filter(Boolean).join(', ');
        if (name) return `${part.before}, ${name}${part.end}`;
        return joined(part.before, spoken(address(written.get(part.ask), polite), english), part.after);
      })
      .join(' '),
  );
}
