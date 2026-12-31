// English lines -> what the Kannada voices say: the phrasebook first, the translator for the rest, then everyday speech.
import { address, spoken } from './kannada.js';
import { CROWD, look, POLITE, RESPECTED, respectfully, SPACE } from './phrasebook.js';

const sentences = (text) => text.split(/(?<=[.?!…]["']?)\s+(?=["']?[\p{L}\d])/u).filter((part) => /[\p{L}\d]/u.test(part) && !/^[B-HJ-Z][.,]*$/.test(part)).map((part) => part.replace(/([.…])[.…]{3,}/g, '$1$1$1'));
const joined = (before, said, after) => {
  const text = before ? `${before.replace(/[,.]$/, '')}, ${said}` : said;
  return after ? text.replace(/([.?!]*)$/, `, ${after}$1`) : text;
};

/** Is this film about space? One such word can be chance. */
export const isSpace = (lines) => lines.filter((line) => SPACE.test(line)).length > Math.max(1, lines.length / 6);

/** Do people here say ನೀವು to each other? Friends, families and enemies do not; a speaker says it to the whole room. */
export const isPolite = (lines) => lines.reduce((sum, line) => sum + (CROWD.test(line) ? 4 : POLITE.test(line) ? 1 : 0), 0) > lines.length / 8;

/** "Distributing it to the poor," in the middle of a list, is ಹಂಚೋದು: not an order, ಹಂಚು, nor what others do, ಹಂಚ್ತಾರೆ. */
const LIST = /^(?:and |then )*(?!(?:during|according|nothing|something|anything|everything|morning|evening|bring|sing|king|thing|ring)\b)\w+ing\b(?!.*\b(?:is|are|was|were|will|can)\b)/i;
export const naming = (asked, kannada) => (LIST.test(asked) ? kannada.replace(/([ಕ-ಹ])(?:(?<![ದತ])ು|್ತಾರೆ)(?=[.…]*$)/, '$1ೋದು') : kannada);

/** lines: English; before: the ones just heard. write: from loadWriter. english: a Map of English words in Kannada letters. -> one Kannada line for each. */
export async function script(lines, { write, english, before = [], polite = isPolite(lines), space = isSpace(lines) }) {
  const all = [...before, ...lines];
  const respected = (i) => all.slice(Math.max(0, before.length + i - 12), before.length + i + 1).some((line) => RESPECTED.test(line));
  const parts = lines.map((line, i) => sentences(line).map((sentence) => look(respected(i) ? respectfully(sentence) : sentence, polite, space)));
  const asked = [...new Set(parts.flat().map((part) => part.ask ?? part.name).filter(Boolean))];
  const written = new Map();
  if (asked.length) (await write(asked)).forEach((kannada, i) => written.set(asked[i], kannada));
  return parts.map((line) =>
    line
      .map((part) => {
        const name = part.name && spoken(written.get(part.name), english).replace(/[.?!]$/, '');
        if (part.ask !== undefined && !written.get(part.ask)) return ''; // only a sound, such as "Um"
        if (part.said) return [part.opening, name, part.said].filter(Boolean).join(', ');
        if (name) return `${part.before}, ${name}${part.end}`;
        return joined(part.before, naming(part.ask, spoken(address(written.get(part.ask), polite), english)), part.after);
      })
      .join(' '),
  );
}
