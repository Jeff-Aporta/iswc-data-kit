import type { WaterfallBar } from "../schemas/marks-waterfall/schemas";

export type Rect = WaterfallBar & {
  rect: { x: number; y: number; w: number; h: number };
  edge: 'right' | 'left' | 'top' | 'bottom';
  color: string;
  catStart: number;
  slotSize: number;
  vLo: number;
  vSpan: number;
};
