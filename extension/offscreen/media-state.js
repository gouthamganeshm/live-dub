// Decides whether the tab is paused, from hints sent by its frames and from the sound itself.
export class MediaState {
  #frames = new Map(); // frameId -> playing
  #loudBlocks = 0;
  #hintPaused = false;
  frameId = 0; // where the player is, for subtitles

  hint(frameId, playing) {
    if (playing) this.frameId = frameId;
    this.#frames.set(frameId, playing);
    this.#hintPaused = ![...this.#frames.values()].includes(true);
    this.#loudBlocks = 0;
  }

  /** Sound that carries on after a "pause" comes from a player we cannot see, so trust the sound. */
  heard(loud) {
    this.#loudBlocks = loud ? this.#loudBlocks + 1 : 0;
    if (this.#loudBlocks >= 5) this.#hintPaused = false;
  }

  get paused() {
    return this.#hintPaused;
  }
}
