import * as THREE from 'three';
import { random } from 'remotion';
import { C } from '../config/palette';

/** Procedural canvas textures built with Remotion's seeded random(): identical on every worker. */
const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
const tex = (c: HTMLCanvasElement, repeat?: [number, number]) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  t.needsUpdate = true;
  return t;
};

export const woodTexture = (seed: string, base: string = C.mahogany, repeat: [number, number] = [3, 1]) => {
  const c = canvas(1024, 1024);
  const g = c.getContext('2d')!;
  g.fillStyle = base;
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 700; i++) {
    const y = random(`${seed}-y${i}`) * 1024;
    const a = 0.04 + random(`${seed}-a${i}`) * 0.16;
    const dark = random(`${seed}-d${i}`) > 0.45;
    g.strokeStyle = dark ? `rgba(40,12,2,${a})` : `rgba(255,190,120,${a * 0.7})`;
    g.lineWidth = 0.5 + random(`${seed}-w${i}`) * 2.4;
    const wob = (random(`${seed}-b${i}`) - 0.5) * 10;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(340, y + wob, 680, y - wob, 1024, y + wob * 0.3);
    g.stroke();
  }
  return tex(c, repeat);
};

export const backdropTexture = () => {
  const c = canvas(8, 512);
  const g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, C.backdropTop);
  gr.addColorStop(1, C.backdropBottom);
  g.fillStyle = gr;
  g.fillRect(0, 0, 8, 512);
  return tex(c);
};

/** Round numbered badge for sprites ("1", "2"). */
export const badgeTexture = (n: string) => {
  const c = canvas(256, 256);
  const g = c.getContext('2d')!;
  g.fillStyle = C.pill;
  g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 10; g.stroke();
  g.fillStyle = '#fff'; g.font = '800 150px Arial, Helvetica, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(n, 128, 138);
  return tex(c);
};

export const labelTexture = (text: string, color: string) => {
  const c = canvas(512, 128);
  const g = c.getContext('2d')!;
  g.fillStyle = 'rgba(20,12,6,0.78)';
  g.beginPath(); g.roundRect(4, 4, 504, 120, 28); g.fill();
  g.fillStyle = color; g.font = '800 64px Arial, Helvetica, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 70);
  return tex(c);
};

/** Two-line digital readout card ("ROOM" / "24.0°C") used on sprites. */
export const readoutTexture = (label: string, value: string, color: string) => {
  const c = canvas(512, 128);
  const g = c.getContext('2d')!;
  g.fillStyle = 'rgba(20,12,6,0.82)';
  g.beginPath(); g.roundRect(4, 4, 504, 120, 28); g.fill();
  g.strokeStyle = color; g.lineWidth = 4; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.75)'; g.font = '700 38px Arial, Helvetica, sans-serif';
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText(label, 34, 66);
  g.fillStyle = color; g.font = '800 70px Arial, Helvetica, sans-serif'; g.textAlign = 'right';
  g.fillText(value, 480, 68);
  return tex(c);
};
