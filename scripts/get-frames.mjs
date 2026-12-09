// Prints nothing; writes the composition's total frame count to frames.txt.
// Usage: node scripts/get-frames.mjs <CompositionId>
import { bundle } from "@remotion/bundler";
import { selectComposition } from "@remotion/renderer";
import { writeFileSync } from "node:fs";
import path from "node:path";

const id = process.argv[2];
if (!id) throw new Error("Pass a composition ID");

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const comp = await selectComposition({ serveUrl, id });
writeFileSync("frames.txt", String(comp.durationInFrames));
console.error(`${id}: ${comp.durationInFrames} frames @ ${comp.fps} fps`);
