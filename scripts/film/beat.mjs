/*
  The song's own time. A film that is cut to music thinks in beats, not in
  seconds: "Nexus stands on beat 48" stays true, whatever the tempo is.
*/
export const FPS = 60;

/** The part of the song the film uses, measured from the file: 88 beats a
 *  minute from beginning to end; `from` is the first beat of a bar. Eight
 *  bars without the beat, the drop, twelve bars of it, and one last hit. */
export const SONG = { bpm: 88, from: 174.688, beats: 84 };

export const BEAT = 60 / SONG.bpm;
export const LENGTH = SONG.beats * BEAT;

/** Which beat a picture stands on, and the first picture of a beat. */
export const beatOf = (picture) => picture / FPS / BEAT;
export const pictureOf = (beat) => Math.round(beat * BEAT * FPS);
