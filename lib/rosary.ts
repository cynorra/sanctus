export type RosaryPosition = { decade: number; bead: number; finished: boolean };

/** Sunday = 0, as Date.getDay(). */
export const mysteryFor = (weekday: number) =>
  ['glorious', 'joyful', 'sorrowful', 'glorious', 'luminous', 'sorrowful', 'joyful'][weekday];

/** Bead 0 is the Our Father, 1-10 the Hail Marys, 11 the Glory Be; five decades. */
export function beadAfter({ decade, bead, finished }: RosaryPosition): RosaryPosition {
  if (finished) return { decade, bead, finished };
  if (bead < 11) return { decade, bead: bead + 1, finished };
  if (decade < 4) return { decade: decade + 1, bead: 0, finished };
  return { decade: 5, bead: 0, finished: true };
}
