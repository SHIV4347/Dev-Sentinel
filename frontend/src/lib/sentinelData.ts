/**
 * DevSentinel Semantic Design Tokens and Palette Maps
 */

export type Tone = "ok" | "warn" | "bad" | "info";

export const toneText: Record<Tone, string> = {
  ok: "text-success",
  warn: "text-warning",
  bad: "text-destructive",
  info: "text-info",
};

export const toneChip: Record<Tone, string> = {
  ok: "bg-success/10 text-success border-success/25",
  warn: "bg-warning/10 text-warning border-warning/25",
  bad: "bg-destructive/10 text-destructive border-destructive/25",
  info: "bg-info/10 text-info border-info/25",
};

export const toneDot: Record<Tone, string> = {
  ok: "bg-success",
  warn: "bg-warning",
  bad: "bg-destructive",
  info: "bg-info",
};
