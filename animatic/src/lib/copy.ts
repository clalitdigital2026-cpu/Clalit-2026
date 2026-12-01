import data from "../copy.json";

export type WordCue = {
  text: string;
  at: number;
  dur: number;
  size: number;
  red?: boolean;
  pos?: "center" | "left";
  mode?: "slam" | "soft";
};

export const copy = data as unknown as Omit<typeof data, "words"> & {
  words: Record<string, WordCue[]>;
};

export const scene = (id: string) => {
  const s = copy.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown scene ${id}`);
  return s;
};
