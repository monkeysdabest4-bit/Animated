// All times in frames at 30 fps.
export const FLIPS = [570, 606, 642, 678]; // split-flap reveals: 1, 4, 1, 0
export const DIGITS = ['1', '4', '1', '0'];
export const SHUTTER = 720;

// *word* = highlighted
export const CAPTIONS: [number, number, string][] = [
  [0, 63, 'In this town, nobody remembers their *SAT score.*'],
  [63, 120, 'They only remember *how they found out.*'],
  [120, 240, "Grandpa can't remember if he got a *1200* or a *1300.*"],
  [240, 300, 'But he remembers *the room.*'],
  [300, 360, '*Who* was there.'],
  [360, 420, 'The second *before.*'],
  [420, 510, 'So when my score came out, I wanted a *moment worth remembering.*'],
  [510, 615, '*Scoreveil* reveals your score *one digit at a time.*'],
  [615, 720, '*Classic flip* or *slot machine.*'],
  [720, 774, "Forty years from now, I won't remember the number."],
  [774, 810, "I'll remember *this.*"],
  [810, 900, '*Scoreveil.* Make the moment. Link in bio.'],
];
