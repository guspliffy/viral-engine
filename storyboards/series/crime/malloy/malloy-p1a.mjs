// Part p1a, assembled from 3 builder slices (build thread 5: 3-4 shots per builder, one owner per slice file).
import { existsSync } from "node:fs";
const sl = async (f) => existsSync(new URL(f, import.meta.url)) ? (await import(f)).shots || [] : [];
export const shots = [
  ...(await sl("./malloy-p1a-1.mjs")),
  ...(await sl("./malloy-p1a-2.mjs")),
  ...(await sl("./malloy-p1a-3.mjs")),
];
