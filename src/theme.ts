import { loadFont as loadSerif } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";

const serif = loadSerif("normal", { weights: ["600", "800"], subsets: ["latin"] });
const sans = loadSans("normal", { weights: ["500", "700", "800"], subsets: ["latin"] });

export const FONT = {
  serif: serif.fontFamily,
  sans: sans.fontFamily,
};

// "How Did They?" channel palette: paper, ink, stone, one accent.
export const C = {
  paper: "#EFE3C8",
  paperDark: "#E2D0AC",
  ink: "#2A211A",
  inkSoft: "#5E4D3D",
  stone: "#C9B48D",
  stoneDark: "#9C8562",
  sand: "#DDBF86",
  sandDark: "#C7A365",
  accent: "#C0532B",
  nile: "#3E7FA6",
  nileLight: "#A8CBE0",
  white: "#FFF9EC",
  // Evidence colours
  documented: "#2F7D4F",
  experimental: "#2F5FA8",
  reconstruction: "#C97A1E",
  calc: "#6B5B8E",
};

export const VIDEO = { width: 1920, height: 1080, fps: 30 };
