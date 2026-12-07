"use client";
import { useEffect, useRef } from "react";
import { findSwatch, getCar } from "@/lib/cars";

/** Average body brightness of each photo's paint, measured from its paint mask. */
const BASE_LUM: Record<string, number> = { volta: 0.457, raijin: 0.7, strada: 0.078 };
/** How strongly reflections show for each finish. */
const SPEC: Record<string, number> = { gloss: 1, metallic: 1.1, satin: 0.55, matte: 0.25 };

type Source = { img: HTMLImageElement; data: ImageData; mask: Uint8ClampedArray; lum: Float32Array };
const cache = new Map<string, Promise<Source>>();

const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.decoding = "async";
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

function read(img: HTMLImageElement) {
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.drawImage(img, 0, 0);
  return x.getImageData(0, 0, c.width, c.height);
}

function blur(src: Float32Array, w: number, h: number, r: number) {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const n = r * 2 + 1;
  for (let y = 0; y < h; y++) {
    let s = 0;
    for (let x = -r; x <= r; x++) s += src[y * w + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = s / n;
      s += src[y * w + Math.min(w - 1, x + r + 1)] - src[y * w + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = s / n;
      s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
    }
  }
  return out;
}

function load(id: string): Promise<Source> {
  let p = cache.get(id);
  if (!p) {
    p = Promise.all([loadImg(`/cars/${id}.webp`), loadImg(`/cars/${id}-paint.png`)]).then(([img, m]) => {
      const data = read(img);
      const md = read(m).data;
      const mask = new Uint8ClampedArray(data.width * data.height);
      let lum = new Float32Array(mask.length);
      for (let i = 0; i < mask.length; i++) {
        mask[i] = md[i * 4];
        const d = data.data;
        lum[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
      }
      // Very dark paint shows sensor noise when lifted, so smooth its shading first.
      if (BASE_LUM[id] < 0.15) lum = blur(lum, data.width, data.height, 2);
      return { img, data, mask, lum };
    });
    cache.set(id, p);
  }
  return p;
}

const toLin = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const toSrgb = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(Math.min(1, Math.max(0, c)), 1 / 2.4) - 0.055);

/** Repaints the body of a car photo, keeping its shading and reflections. */
function paint(src: Source, id: string, hex: string, finish: string, out: ImageData) {
  const n = parseInt(hex.slice(1), 16);
  const t = [toLin(((n >> 16) & 255) / 255), toLin(((n >> 8) & 255) / 255), toLin((n & 255) / 255)];
  const b = BASE_LUM[id] ?? 0.5;
  const dark = b < 0.15;
  const specK = SPEC[finish] ?? 1;
  const s = src.data.data;
  const o = out.data;
  for (let i = 0; i < src.mask.length; i++) {
    const k = i * 4;
    const m = src.mask[i] / 255;
    if (m === 0) {
      o[k] = s[k];
      o[k + 1] = s[k + 1];
      o[k + 2] = s[k + 2];
      o[k + 3] = s[k + 3];
      continue;
    }
    const L = src.lum[i];
    const shade = dark ? 0.64 + 0.4 * Math.min(1.2, L / (2 * b)) : Math.min(1.15, L / b);
    const lin = Math.pow(shade, 2.2);
    const spec = Math.min(1, Math.pow(Math.max(0, (L - b * 1.2) / (1 - b * 1.2)), 1.3) * specK);
    for (let c = 0; c < 3; c++) {
      const v = toSrgb(t[c] * lin) * (1 - spec) + spec;
      o[k + c] = (s[k + c] / 255) * (1 - m) * 255 + v * m * 255;
    }
    o[k + 3] = s[k + 3];
  }
}

type Props = { carId: string; paintHex?: string; finish?: string; className?: string };

/** Draws one of the supplied car photos, recoloured when the paint differs from the photo. */
export default function PhotoCar({ carId, paintHex, finish, className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const car = getCar(carId);
  const factory = car.defaults.paint;
  const factoryFinish = car.defaults.paintFinish;
  const hex = paintHex ?? "";

  useEffect(() => {
    let live = true;
    load(carId).then((src) => {
      const c = canvas.current;
      if (!live || !c) return;
      c.width = src.data.width;
      c.height = src.data.height;
      const x = c.getContext("2d")!;
      const original = !paintHex || (paintHex === factoryHex(carId) && (finish ?? factoryFinish) === factoryFinish);
      if (original) {
        x.clearRect(0, 0, c.width, c.height);
        x.drawImage(src.img, 0, 0);
        return;
      }
      const out = x.createImageData(c.width, c.height);
      paint(src, carId, hex, finish ?? factoryFinish, out);
      x.putImageData(out, 0, 0);
    });
    return () => {
      live = false;
    };
  }, [carId, hex, finish, paintHex, factory, factoryFinish]);

  return <canvas ref={canvas} className={className} role="img" aria-label={car.name} />;
}

function factoryHex(carId: string) {
  return findSwatch("paint", getCar(carId).defaults.paint).hex;
}
