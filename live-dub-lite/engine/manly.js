// Man or woman? How high somebody speaks does not settle it: a man giving a speech is as high as many women. The voice print knows better.
// Learned from 149 voices: 111 clips of Google's FLEURS recordings in English, Hindi, Kannada and Telugu (CC BY 4.0) and 38 made voices.

export const PRINT = [
  -39, 59, 16, 12, -26, -39, -41, 19, 66, -34, 30, -60, -16, -33, 2, -16, -46, -14, 26, 60, -10, -25, -28, -31, 70, -4, 24, -40, -36, -6, -60, -39, 12, 91, 70, -51, 4,
  -127, 42, 49, -36, -53, 7, -16, 6, 23, 42, -20, -27, -48, 12, -2, -31, 26, -53, -46, 39, -7, -52, 48, -4, -18, -57, 30, 2, 49, 8, -52, -39, 8, -15, -99, -37, -28, 2, 0,
  -20, 48, 1, 12, 2, -14, -21, 3, 7, 64, 40, 17, -43, -60, 74, 70, 40, 61, 59, 24, 1, -17, -17, 45, -12, 37, -81, 41, 83, 16, 29, -24, 8, -1, -14, -36, -7, 27, -12, -3, 49,
  -78, -41, 3, 53, -53, 65, 53, 43, 20, -16, 55, -6, -38, -56, -55, -20, 21, 19, -55, -21, 49, 47, 8, 51, -61, -17, -46, -31, 28, -54, -10, -21, 2, 7, -7, -10, 62, 33, 57,
  83, -9, -24, 9, 43, -110, -11, 1, 22, -24, 23, -45, -24, 25, -11, -18, -73, -2, 40, 20, 40, 44, -58, 19, 61, 18, 74, 7, 25, 63, 8, -86, 53, -5, 30, 3, -21, -17, -34, -21,
  32, -41, 82, 18, 39, -81, -23, 21, -2, -6, 22, -19, 41, -6, -53, 64, -19, -10, -3, 71, 60, 14, -2, 5, -46, 34, 34, 19, -15, 118, -7, 39, -37, -10, -43, 1, 12, -67, -45,
  33, -13, 33, -3, 8, -22, 35, -43, -5, -79, 60, 11, -93, 32, 36, 64, -1, -35, 37, -6, -57
];
const [SCALE, SHIFT] = [171.03, 0.0534];
const [COST, BETWEEN] = [0.07, 10]; // what each half tone above the middle between men and women takes away
const MOST = 8; // half tones: speakers in a hall go as high as anyone
const ENOUGH = 3; // seconds: a print of less says only half as much

/**
 * print: 256 numbers that add up over all lines of a person. tone: half tones above 100 Hz. seconds: how long they have spoken.
 * -> above 0 a man, below 0 a woman; further away is surer.
 */
export function manly(print, tone, seconds = ENOUGH) {
  const size = Math.hypot(...print);
  const height = Number.isNaN(tone) ? 0 : COST * Math.min(tone - BETWEEN, MOST);
  const said = size ? print.reduce((sum, v, i) => sum + (v / size) * PRINT[i], 0) / SCALE + SHIFT : 0;
  return said * (seconds < ENOUGH ? 0.5 : 1) - height;
}
