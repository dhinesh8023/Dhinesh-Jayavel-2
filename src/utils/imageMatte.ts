import * as THREE from 'three';

export interface MatteBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  trimmedWidth: number;
  trimmedHeight: number;
  removedBackdropPixels: number;
}

/**
 * Pure flood-fill background removal starting from image borders.
 * Removes contiguous near-white studio backdrop pixels while keeping interior
 * white/silver car reflections, headlights, and glass completely opaque.
 * Applies a 1px edge anti-aliasing feather against light border pixels.
 */
export function removeStudioBackdrop(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  brightnessMin = 236,
  maxChroma = 24,
): MatteBounds {
  const total = width * height;
  const visited = new Uint8Array(total);
  const isBackdrop = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isStudioWhite = (idx: number): boolean => {
    const o = idx * 4;
    const a = rgba[o + 3];
    if (a < 16) return true;
    const r = rgba[o];
    const g = rgba[o + 1];
    const b = rgba[o + 2];
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    return minC >= brightnessMin && maxC - minC <= maxChroma;
  };

  const enqueue = (idx: number) => {
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isStudioWhite(idx)) {
      isBackdrop[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    enqueue(x);
    enqueue((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    enqueue(y * width);
    enqueue(y * width + (width - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) enqueue(idx - 1);
    if (x < width - 1) enqueue(idx + 1);
    if (y > 0) enqueue(idx - width);
    if (y < height - 1) enqueue(idx + width);
  }

  let removedBackdropPixels = 0;
  for (let i = 0; i < total; i++) {
    if (isBackdrop[i]) {
      rgba[i * 4 + 3] = 0;
      removedBackdropPixels++;
    }
  }

  // Soft 1-2px edge feathering on boundary pixels adjacent to keyed backdrop
  // so no white halo fringe remains around the car against dark floors.
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (isBackdrop[idx]) continue;

      const touchesBackdrop =
        isBackdrop[idx - 1] ||
        isBackdrop[idx + 1] ||
        isBackdrop[idx - width] ||
        isBackdrop[idx + width];

      if (!touchesBackdrop) continue;

      const o = idx * 4;
      const r = rgba[o];
      const g = rgba[o + 1];
      const b = rgba[o + 2];
      const avg = (r + g + b) / 3;
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);

      if (avg > 196 && chroma < 28) {
        const factor = Math.max(0.08, Math.min(1, (242 - avg) / 48));
        rgba[o + 3] = Math.round(rgba[o + 3] * factor);
        // Subtle color decontamination to prevent light matte fringe
        rgba[o] = Math.round(r * 0.85);
        rgba[o + 1] = Math.round(g * 0.85);
        rgba[o + 2] = Math.round(b * 0.85);
      }
    }
  }

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = rgba[(y * width + x) * 4 + 3];
      if (a > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    minX = 0;
    minY = 0;
    maxX = Math.max(0, width - 1);
    maxY = Math.max(0, height - 1);
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    trimmedWidth: maxX - minX + 1,
    trimmedHeight: maxY - minY + 1,
    removedBackdropPixels,
  };
}

export interface KeyedStudioAsset {
  texture: THREE.CanvasTexture;
  aspectRatio: number;
}

const cachedAssets = new Map<string, Promise<KeyedStudioAsset>>();

/**
 * Loads a studio cutout image (e.g. /assets/aistudio/image_fcc52e48.png),
 * removes the white background cleanly using border flood-fill, crops tight to
 * the vehicle silhouette so its tires sit flush at UV y=0, and returns a GPU texture.
 */
export function loadKeyedStudioTexture(url: string, maxAnisotropy = 8): Promise<KeyedStudioAsset> {
  const existing = cachedAssets.get(url);
  if (existing) return existing;

  const promise = new Promise<KeyedStudioAsset>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;

        const srcCanvas = document.createElement('canvas');
        srcCanvas.width = w;
        srcCanvas.height = h;
        const srcCtx = srcCanvas.getContext('2d');
        if (!srcCtx) {
          reject(new Error('2D context unavailable'));
          return;
        }
        srcCtx.drawImage(img, 0, 0, w, h);

        const imgData = srcCtx.getImageData(0, 0, w, h);
        const bounds = removeStudioBackdrop(imgData.data, w, h, 232, 26);
        srcCtx.putImageData(imgData, 0, 0);

        const padX = 4;
        const padTop = 4;
        const sx = Math.max(0, bounds.minX - padX);
        const sy = Math.max(0, bounds.minY - padTop);
        const sw = Math.min(w - sx, bounds.trimmedWidth + padX * 2);
        const sh = Math.min(h - sy, bounds.trimmedHeight + padTop);

        const outCanvas = document.createElement('canvas');
        outCanvas.width = sw;
        outCanvas.height = sh;
        const outCtx = outCanvas.getContext('2d')!;
        outCtx.drawImage(srcCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

        const texture = new THREE.CanvasTexture(outCanvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = maxAnisotropy;
        texture.needsUpdate = true;

        resolve({
          texture,
          aspectRatio: sw / Math.max(1, sh),
        });
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error(`Failed to load studio image: ${url}`));
    img.src = url;
  });

  cachedAssets.set(url, promise);
  return promise;
}

/**
 * Pure flood-fill background removal starting from image borders for portraits
 * shot on a solid near-black backdrop.
 * Removes contiguous dark background pixels while keeping interior dark hair,
 * eyes, and clothing completely opaque, with soft 1px anti-alias edge feathering.
 */
export function removeDarkBackdrop(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  brightnessMax = 18,
  maxChroma = 16,
): MatteBounds {
  const total = width * height;
  const visited = new Uint8Array(total);
  const isBackdrop = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isStudioBlack = (idx: number): boolean => {
    const o = idx * 4;
    const a = rgba[o + 3];
    if (a < 16) return true;
    const r = rgba[o];
    const g = rgba[o + 1];
    const b = rgba[o + 2];
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    return maxC <= brightnessMax && maxC - minC <= maxChroma;
  };

  const enqueue = (idx: number) => {
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isStudioBlack(idx)) {
      isBackdrop[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    enqueue(x);
    enqueue((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    enqueue(y * width);
    enqueue(y * width + (width - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) enqueue(idx - 1);
    if (x < width - 1) enqueue(idx + 1);
    if (y > 0) enqueue(idx - width);
    if (y < height - 1) enqueue(idx + width);
  }

  let removedBackdropPixels = 0;
  for (let i = 0; i < total; i++) {
    if (isBackdrop[i]) {
      rgba[i * 4 + 3] = 0;
      removedBackdropPixels++;
    }
  }

  // Soft edge feathering along pixels touching the keyed dark backdrop
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (isBackdrop[idx]) continue;

      const touchesBackdrop =
        isBackdrop[idx - 1] ||
        isBackdrop[idx + 1] ||
        isBackdrop[idx - width] ||
        isBackdrop[idx + width];

      if (!touchesBackdrop) continue;

      const o = idx * 4;
      const maxC = Math.max(rgba[o], rgba[o + 1], rgba[o + 2]);
      if (maxC < 44) {
        const factor = Math.max(0.18, Math.min(1, (maxC - 10) / 34));
        rgba[o + 3] = Math.round(rgba[o + 3] * factor);
      }
    }
  }

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = rgba[(y * width + x) * 4 + 3];
      if (a > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    minX = 0;
    minY = 0;
    maxX = Math.max(0, width - 1);
    maxY = Math.max(0, height - 1);
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    trimmedWidth: maxX - minX + 1,
    trimmedHeight: maxY - minY + 1,
    removedBackdropPixels,
  };
}

export function loadKeyedDarkPortraitTexture(
  url: string,
  maxAnisotropy = 8,
): Promise<KeyedStudioAsset> {
  const cacheKey = `dark-portrait:${url}`;
  const existing = cachedAssets.get(cacheKey);
  if (existing) return existing;

  const promise = new Promise<KeyedStudioAsset>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;

        const srcCanvas = document.createElement('canvas');
        srcCanvas.width = w;
        srcCanvas.height = h;
        const srcCtx = srcCanvas.getContext('2d');
        if (!srcCtx) {
          reject(new Error('2D context unavailable'));
          return;
        }
        srcCtx.drawImage(img, 0, 0, w, h);

        const imgData = srcCtx.getImageData(0, 0, w, h);
        const bounds = removeDarkBackdrop(imgData.data, w, h, 18, 16);
        srcCtx.putImageData(imgData, 0, 0);

        const padX = 8;
        const padTop = 8;
        const sx = Math.max(0, bounds.minX - padX);
        const sy = Math.max(0, bounds.minY - padTop);
        const sw = Math.min(w - sx, bounds.trimmedWidth + padX * 2);
        const sh = Math.min(h - sy, bounds.trimmedHeight + padTop);

        const outCanvas = document.createElement('canvas');
        outCanvas.width = sw;
        outCanvas.height = sh;
        const outCtx = outCanvas.getContext('2d')!;
        outCtx.drawImage(srcCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

        const texture = new THREE.CanvasTexture(outCanvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = maxAnisotropy;
        texture.needsUpdate = true;

        resolve({
          texture,
          aspectRatio: sw / Math.max(1, sh),
        });
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error(`Failed to load portrait image: ${url}`));
    img.src = url;
  });

  cachedAssets.set(cacheKey, promise);
  return promise;
}

const cachedDataUrls = new Map<string, Promise<string>>();

export function loadKeyedDarkPortraitDataUrl(url: string): Promise<string> {
  const existing = cachedDataUrls.get(url);
  if (existing) return existing;

  const promise = new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;

        const srcCanvas = document.createElement('canvas');
        srcCanvas.width = w;
        srcCanvas.height = h;
        const srcCtx = srcCanvas.getContext('2d');
        if (!srcCtx) {
          reject(new Error('2D context unavailable'));
          return;
        }
        srcCtx.drawImage(img, 0, 0, w, h);

        const imgData = srcCtx.getImageData(0, 0, w, h);
        const bounds = removeDarkBackdrop(imgData.data, w, h, 18, 16);
        srcCtx.putImageData(imgData, 0, 0);

        const padX = 8;
        const padTop = 8;
        const sx = Math.max(0, bounds.minX - padX);
        const sy = Math.max(0, bounds.minY - padTop);
        const sw = Math.min(w - sx, bounds.trimmedWidth + padX * 2);
        const sh = Math.min(h - sy, bounds.trimmedHeight + padTop);

        const outCanvas = document.createElement('canvas');
        outCanvas.width = sw;
        outCanvas.height = sh;
        const outCtx = outCanvas.getContext('2d')!;
        outCtx.drawImage(srcCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

        resolve(outCanvas.toDataURL('image/png'));
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error(`Failed to load portrait image: ${url}`));
    img.src = url;
  });

  cachedDataUrls.set(url, promise);
  return promise;
}

/**
 * Loads a natural framed portrait photograph (such as outdoor photography with dark vehicles)
 * without running dark-backdrop flood-fill so dark details remain completely intact.
 */
export function loadFramedPortraitTexture(
  url: string,
  maxAnisotropy = 8,
): Promise<KeyedStudioAsset> {
  const cacheKey = `framed-portrait:${url}`;
  const existing = cachedAssets.get(cacheKey);
  if (existing) return existing;

  const promise = new Promise<KeyedStudioAsset>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;

        const outCanvas = document.createElement('canvas');
        outCanvas.width = w;
        outCanvas.height = h;
        const outCtx = outCanvas.getContext('2d');
        if (!outCtx) {
          reject(new Error('2D context unavailable'));
          return;
        }
        outCtx.drawImage(img, 0, 0, w, h);

        const texture = new THREE.CanvasTexture(outCanvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = maxAnisotropy;
        texture.needsUpdate = true;

        resolve({
          texture,
          aspectRatio: w / Math.max(1, h),
        });
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error(`Failed to load portrait image: ${url}`));
    img.src = url;
  });

  cachedAssets.set(cacheKey, promise);
  return promise;
}
