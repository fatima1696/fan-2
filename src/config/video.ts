import { SENT_END } from './script';

export const FPS = 30;
export const WIDTH = 720; // render at --scale=1.5 for 1080x1920
export const HEIGHT = 1280;
export const DURATION_S = Math.ceil((SENT_END[SENT_END.length - 1] + 0.8) * FPS) / FPS; // + tail hold
export const DURATION = Math.round(DURATION_S * FPS);
export const sec = (s: number): number => Math.round(s * FPS);
