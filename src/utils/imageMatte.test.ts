import test from 'node:test';
import assert from 'node:assert/strict';
import { removeStudioBackdrop } from './imageMatte';

test('removeStudioBackdrop keys outer white studio background while keeping enclosed white car highlights opaque', () => {
  // 9x9 RGBA grid: outer ring white (255,255,255), dark silhouette box [2..6, 2..6], interior bright reflection at (4,4)
  const w = 9;
  const h = 9;
  const rgba = new Uint8ClampedArray(w * h * 4);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      const inOuterBox = x >= 2 && x <= 6 && y >= 2 && y <= 6;
      const isHighlight = x === 4 && y === 4;

      if (inOuterBox && !isHighlight) {
        // Dark body edge
        rgba[o] = 40;
        rgba[o + 1] = 44;
        rgba[o + 2] = 52;
        rgba[o + 3] = 255;
      } else {
        // Studio white (either outer backdrop or bright reflection enclosed inside car)
        rgba[o] = 252;
        rgba[o + 1] = 252;
        rgba[o + 2] = 252;
        rgba[o + 3] = 255;
      }
    }
  }

  const bounds = removeStudioBackdrop(rgba, w, h, 236, 24);

  // Corner white pixels must be fully transparent
  assert.equal(rgba[3], 0, 'top-left white backdrop pixel must be removed');
  assert.equal(rgba[((h - 1) * w + (w - 1)) * 4 + 3], 0, 'bottom-right backdrop pixel must be removed');

  // Enclosed bright reflection inside sealed silhouette must remain opaque!
  const centerAlpha = rgba[(4 * w + 4) * 4 + 3];
  assert.equal(centerAlpha, 255, 'interior specular highlight inside vehicle must stay opaque');

  // Tight bounds should match [2..6, 2..6]
  assert.equal(bounds.minX, 2);
  assert.equal(bounds.minY, 2);
  assert.equal(bounds.maxX, 6);
  assert.equal(bounds.maxY, 6);
  assert.equal(bounds.trimmedWidth, 5);
  assert.equal(bounds.trimmedHeight, 5);
});

import { removeDarkBackdrop } from './imageMatte';

test('removeDarkBackdrop keys outer black portrait backdrop while keeping dark interior hair/clothing opaque', () => {
  const w = 9;
  const h = 9;
  const rgba = new Uint8ClampedArray(w * h * 4);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      const inSubjectEdge = x >= 2 && x <= 6 && y >= 2 && y <= 6;
      const isInteriorDarkFeature = x === 4 && y === 4;

      if (inSubjectEdge && !isInteriorDarkFeature) {
        // White shirt / skin edge sealing the subject
        rgba[o] = 215;
        rgba[o + 1] = 210;
        rgba[o + 2] = 205;
        rgba[o + 3] = 255;
      } else {
        // Pure black studio backdrop OR enclosed dark pupil/button inside subject
        rgba[o] = 4;
        rgba[o + 1] = 4;
        rgba[o + 2] = 5;
        rgba[o + 3] = 255;
      }
    }
  }

  const bounds = removeDarkBackdrop(rgba, w, h, 18, 16);

  assert.equal(rgba[3], 0, 'outer black backdrop must be transparent');
  assert.equal(rgba[((h - 1) * w + (w - 1)) * 4 + 3], 0, 'bottom-right black backdrop must be transparent');
  assert.equal(rgba[(4 * w + 4) * 4 + 3], 255, 'enclosed dark feature inside portrait must stay opaque');
  assert.equal(bounds.minX, 2);
  assert.equal(bounds.maxX, 6);
});

