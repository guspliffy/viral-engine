// Part p3b, assembled from 3 builder slices (build thread 5: 3-4 shots per builder, one owner per slice file).
import { existsSync } from "node:fs";
const sl = async (f) => existsSync(new URL(f, import.meta.url)) ? (await import(f)).shots || [] : [];
export const shots = [
  ...(await sl("./malloy-p3b-1.mjs")),
  ...(await sl("./malloy-p3b-2.mjs")),
  ...(await sl("./malloy-p3b-3.mjs")),
];
