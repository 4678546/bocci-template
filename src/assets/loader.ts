import { resolveBocchiAssets, type BocchiAssetPaths } from "../scenes/types";

const IMAGE_CACHE = new Map<string, Promise<HTMLImageElement | null>>();
const SYNC_IMAGE_CACHE = new Map<string, HTMLImageElement | null>();
const TINT_CACHE = new Map<string, HTMLCanvasElement>();
const DILATE_CACHE = new Map<string, HTMLCanvasElement>();
const VINYL_CACHE = new Map<string, HTMLCanvasElement>();

/**
 * Synchronously read a previously settled image from the in-memory cache (`undefined` if not yet loaded).
 */
export function getCachedBocchiImage(src: string): HTMLImageElement | null | undefined {
  return SYNC_IMAGE_CACHE.get(src);
}

/**
 * Load and decode an image asynchronously with in-memory deduplication. Safe in SSR.
 */
export function loadBocchiImage(src: string): Promise<HTMLImageElement | null> {
  if (typeof Image === "undefined" || !src) {
    return Promise.resolve(null);
  }
  const existing = IMAGE_CACHE.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = "anonymous";
    }
    img.decoding = "async";
    img.onload = () => {
      const done = () => {
        SYNC_IMAGE_CACHE.set(src, img);
        resolve(img);
      };
      if (typeof img.decode === "function") {
        void img.decode().then(done, done);
      } else {
        done();
      }
    };
    img.onerror = () => {
      SYNC_IMAGE_CACHE.set(src, null);
      resolve(null);
    };
    img.src = src;
  });

  IMAGE_CACHE.set(src, promise);
  return promise;
}

function createCanvas(width: number, height: number): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

/**
 * Pre-bake a solid-tinted version of an image (`source-in`) for crisp colorized logos & silhouettes.
 */
export function createTintedImageCanvas(
  img: HTMLImageElement,
  tintColor: string,
): HTMLCanvasElement | null {
  const srcKey = img.currentSrc || img.src || "";
  const cacheKey = srcKey ? `${srcKey}::${tintColor}` : "";
  if (cacheKey) {
    const cached = TINT_CACHE.get(cacheKey);
    if (cached) return cached;
  }

  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const canvas = createCanvas(w, h);
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.drawImage(img, 0, 0, w, h);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = tintColor;
  ctx.fillRect(0, 0, w, h);
  if (cacheKey) {
    TINT_CACHE.set(cacheKey, canvas);
  }
  return canvas;
}

/**
 * Pre-bake a dilated solid-color sticker outline or silhouette shadow of `img`
 * (reproduces upstream `ImageFilter.makeDilate(1f, 1f)` + `BlendMode.SRC_IN` at 144Hz).
 */
export function createDilatedTintCanvas(
  img: HTMLImageElement,
  tintColor: string,
  dilatePx = 5,
): HTMLCanvasElement | null {
  const srcKey = img.currentSrc || img.src || "";
  const cacheKey = srcKey ? `${srcKey}::${tintColor}::${dilatePx}` : "";
  if (cacheKey) {
    const cached = DILATE_CACHE.get(cacheKey);
    if (cached) return cached;
  }

  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const tinted = createTintedImageCanvas(img, tintColor);
  if (!tinted) return null;

  const pad = Math.ceil(dilatePx) + 2;
  const out = createCanvas(w + pad * 2, h + pad * 2);
  if (!out) return null;
  const ctx = out.getContext("2d");
  if (!ctx) return out;

  const offsets: Array<[number, number]> = [
    [-dilatePx, 0],
    [dilatePx, 0],
    [0, -dilatePx],
    [0, dilatePx],
    [-dilatePx * 0.72, -dilatePx * 0.72],
    [dilatePx * 0.72, -dilatePx * 0.72],
    [-dilatePx * 0.72, dilatePx * 0.72],
    [dilatePx * 0.72, dilatePx * 0.72],
    [0, 0],
  ];

  for (const [dx, dy] of offsets) {
    ctx.drawImage(tinted, pad + dx, pad + dy, w, h);
  }

  if (cacheKey) {
    DILATE_CACHE.set(cacheKey, out);
  }
  return out;
}

/**
 * Pre-bake the procedural vinyl record matching upstream `AlbumRenderer.java`.
 */
export function createVinylCanvas(
  bocchiImg: HTMLImageElement | null,
  diameterPx = 512,
): HTMLCanvasElement | null {
  const srcKey = bocchiImg ? bocchiImg.currentSrc || bocchiImg.src || "" : "none";
  const cacheKey = `${srcKey}::${diameterPx}`;
  const cached = VINYL_CACHE.get(cacheKey);
  if (cached) return cached;

  const canvas = createCanvas(diameterPx, diameterPx);
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const cx = diameterPx / 2;
  const cy = diameterPx / 2;
  const baseSize = diameterPx;
  const recordOuterRadius = baseSize * 0.48;
  const albumArtDiscRadius = recordOuterRadius * 0.98;
  const albumArtRadius = recordOuterRadius * 0.65;
  const labelRadius = recordOuterRadius * 0.22;

  // Outer rim
  ctx.fillStyle = "#050505";
  ctx.beginPath();
  ctx.arc(cx, cy, recordOuterRadius, 0, Math.PI * 2);
  ctx.fill();

  // Vinyl base
  ctx.fillStyle = "#1A1A1A";
  ctx.beginPath();
  ctx.arc(cx, cy, albumArtDiscRadius, 0, Math.PI * 2);
  ctx.fill();

  // Inner backing disc
  ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
  ctx.beginPath();
  ctx.arc(cx, cy, albumArtRadius, 0, Math.PI * 2);
  ctx.fill();

  // Radial shine
  const shineOffsetX = cx + albumArtDiscRadius * 0.1;
  const shineOffsetY = cy - albumArtDiscRadius * 0.3;
  const shineRadius = albumArtDiscRadius * 1.2;
  const grad = ctx.createRadialGradient(
    shineOffsetX,
    shineOffsetY,
    0,
    shineOffsetX,
    shineOffsetY,
    shineRadius,
  );
  grad.addColorStop(0, "rgba(255, 255, 255, 0.20)");
  grad.addColorStop(0.4, "rgba(255, 255, 255, 0.10)");
  grad.addColorStop(1, "rgba(26, 26, 26, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, albumArtDiscRadius, 0, Math.PI * 2);
  ctx.fill();

  // Grooves
  const grooveStrokeWidth = Math.max(0.5, 0.75 * (baseSize / 600));
  const grooveStep = Math.max(1.0, 1.8 * (baseSize / 600));
  const grooveStartOffset = Math.max(1.5, 3 * (baseSize / 600));

  ctx.fillStyle = "rgba(26, 26, 26, 0.6)";
  ctx.beginPath();
  ctx.arc(cx, cy, labelRadius + grooveStartOffset, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = grooveStrokeWidth;
  for (
    let r = labelRadius + grooveStartOffset;
    r < albumArtRadius - grooveStartOffset / 2;
    r += grooveStep
  ) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (
    let r = albumArtRadius + grooveStartOffset;
    r < albumArtDiscRadius - grooveStartOffset / 2;
    r += grooveStep
  ) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Clipped zoomed Bocchi album cover
  if (bocchiImg) {
    const imgW = bocchiImg.naturalWidth || bocchiImg.width;
    const imgH = bocchiImg.naturalHeight || bocchiImg.height;
    if (imgW > 0 && imgH > 0) {
      const scale =
        imgW / imgH >= 1
          ? (2 * albumArtRadius) / imgH
          : (2 * albumArtRadius) / imgW;
      const scaledW = imgW * scale * 1.6;
      const scaledH = imgH * scale * 1.6;
      const dx = cx - (imgW * scale) / 2;
      const dy = cy - (imgH * scale) / 2 - diameterPx / 4.5;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, albumArtRadius, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(bocchiImg, dx, dy, scaledW, scaledH);
      ctx.restore();
    }
  }

  // Thick white inner ring
  const innerBorderWidth = Math.max(1, 2 * (baseSize / 600));
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = Math.max(2, 5 * (baseSize / 350));
  ctx.beginPath();
  ctx.arc(cx, cy, albumArtRadius - innerBorderWidth / 2, 0, Math.PI * 2);
  ctx.stroke();

  if (bocchiImg) {
    VINYL_CACHE.set(cacheKey, canvas);
  }
  return canvas;
}

export interface BocchiPreloadProgress {
  loaded: number;
  total: number;
  progress: number;
  stage: "images" | "fonts" | "bake" | "done";
}

export interface PreloadBocchiAssetsOptions {
  imageTimeoutMs?: number;
  fontTimeoutMs?: number;
  onProgress?: (info: BocchiPreloadProgress) => void;
}

export interface PreloadedBocchiAssets {
  images: {
    logo: HTMLImageElement | null;
    bocchiLoading: HTMLImageElement | null;
    bocchi: HTMLImageElement | null;
    gotoh: HTMLImageElement | null;
    gotohImage1: HTMLImageElement | null;
    gotohImage2: HTMLImageElement | null;
  };
  canvases: {
    logoWhiteCanvas: HTMLCanvasElement | null;
    bocchiOutlineCanvas: HTMLCanvasElement | null;
    bocchiShadowCanvas: HTMLCanvasElement | null;
    vinylCanvas: HTMLCanvasElement | null;
  };
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, fallback: T): Promise<T> {
  if (timeoutMs <= 0) return promise;
  return new Promise<T>((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(fallback);
      }
    }, timeoutMs);
    promise.then(
      (val) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(val);
        }
      },
      () => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(fallback);
        }
      },
    );
  });
}

/**
 * Preload and decode all 6 textures, wait for web fonts (with timeout),
 * and pre-bake offscreen canvases so stage transitions render with zero lag.
 */
export async function preloadBocchiAssets(
  assets?: BocchiAssetPaths,
  options?: PreloadBocchiAssetsOptions,
): Promise<PreloadedBocchiAssets> {
  const resolved = resolveBocchiAssets(assets);
  const imageTimeoutMs = options?.imageTimeoutMs ?? 15000;
  const fontTimeoutMs = options?.fontTimeoutMs ?? 2500;
  const total = 8;
  let loaded = 0;

  const report = (stage: BocchiPreloadProgress["stage"]): void => {
    options?.onProgress?.({
      loaded,
      total,
      progress: Math.min(1, loaded / total),
      stage,
    });
  };

  const trackImage = (src: string): Promise<HTMLImageElement | null> =>
    withTimeout(loadBocchiImage(src), imageTimeoutMs, null).then((img) => {
      loaded += 1;
      report("images");
      return img;
    });

  const fontsReadyPromise =
    typeof document !== "undefined" && document.fonts && document.fonts.ready
      ? withTimeout(document.fonts.ready.then(() => undefined), fontTimeoutMs, undefined).then(() => {
          loaded += 1;
          report("fonts");
        })
      : Promise.resolve().then(() => {
          loaded += 1;
          report("fonts");
        });

  const [logo, bocchiLoading, bocchi, gotoh, gotohImage1, gotohImage2] = await Promise.all([
    trackImage(resolved.logo),
    trackImage(resolved.bocchiLoading),
    trackImage(resolved.bocchi),
    trackImage(resolved.gotoh),
    trackImage(resolved.gotohImage1),
    trackImage(resolved.gotohImage2),
    fontsReadyPromise,
  ]);

  const logoWhiteCanvas = logo ? createTintedImageCanvas(logo, "#FFFFFF") : null;
  const bocchiOutlineCanvas = bocchi ? createDilatedTintCanvas(bocchi, "#FFFFFF", 5) : null;
  const bocchiShadowCanvas = bocchi
    ? createDilatedTintCanvas(bocchi, "rgba(0, 0, 0, 0.25)", 5)
    : null;
  const vinylCanvas = bocchi ? createVinylCanvas(bocchi, 512) : null;

  loaded = total;
  report("done");

  return {
    images: { logo, bocchiLoading, bocchi, gotoh, gotohImage1, gotohImage2 },
    canvases: { logoWhiteCanvas, bocchiOutlineCanvas, bocchiShadowCanvas, vinylCanvas },
  };
}
