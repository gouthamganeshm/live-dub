/** True when a frame of 16-bit samples is louder than about -46 dB. */
export function isSpeech(samples, threshold = 160) {
  let sum = 0;
  for (const sample of samples) sum += sample * sample;
  return samples.length > 0 && Math.sqrt(sum / samples.length) > threshold;
}
