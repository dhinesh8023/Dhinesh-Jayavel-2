export function clampScrollRange(value: number, min: number, max: number): number {
  if (value <= min) return min;
  if (value >= max) return max;
  return value;
}

/**
 * Converts DOM WheelEvent deltaY across pixel (0), line (1), and page (2) modes
 * into consistent, bounded pixel steps so mouse wheels and trackpads glide smoothly.
 */
export function normalizeWheelDeltaPx(
  deltaY: number,
  deltaMode = 0,
  viewportHeight = 900,
): number {
  let px = deltaY;
  if (deltaMode === 1) {
    px = deltaY * 20;
  } else if (deltaMode === 2) {
    px = deltaY * Math.max(320, viewportHeight * 0.85);
  }
  return clampScrollRange(px, -220, 220);
}

/**
 * Frame-rate-independent exponential scroll damping.
 * Returns updated scroll position and whether motion has settled at targetY.
 */
export function stepInertiaScroll(
  currentY: number,
  targetY: number,
  dtSeconds: number,
  stiffness = 10.5,
): { nextY: number; settled: boolean } {
  const diff = targetY - currentY;
  if (Math.abs(diff) <= 0.35) {
    return { nextY: targetY, settled: true };
  }
  const safeDt = clampScrollRange(dtSeconds, 0.001, 0.08);
  const alpha = 1 - Math.exp(-stiffness * safeDt);
  const nextY = currentY + diff * alpha;
  if (Math.abs(targetY - nextY) <= 0.35) {
    return { nextY: targetY, settled: true };
  }
  return { nextY, settled: false };
}

/**
 * Computes normalized [0..1] 3D corridor progress from pre-cached section Y stops
 * without triggering per-frame DOM layout measurements.
 */
export function computeCorridorProgressFromStops(
  scrollY: number,
  stops: readonly number[],
): number {
  if (stops.length <= 1) return 0;
  const lastIdx = stops.length - 1;
  if (scrollY <= stops[0]) return 0;
  if (scrollY >= stops[lastIdx]) return 1;

  for (let i = 0; i < lastIdx; i++) {
    const start = stops[i];
    const end = stops[i + 1];
    if (scrollY >= start && scrollY <= end) {
      const span = Math.max(1, end - start);
      const local = (scrollY - start) / span;
      return (i + local) / lastIdx;
    }
  }
  return 0;
}

/**
 * Returns true if the event target is inside an independently scrollable container
 * (e.g., Certificates grid drawer) that still has room to scroll in the wheel direction.
 */
export function shouldYieldWheelToInnerScroller(
  deltaY: number,
  containers: readonly {
    scrollTop: number;
    scrollHeight: number;
    clientHeight: number;
    overflowY: string;
  }[],
): boolean {
  for (const box of containers) {
    const allowsScroll = box.overflowY === 'auto' || box.overflowY === 'scroll';
    if (!allowsScroll || box.scrollHeight <= box.clientHeight + 2) continue;

    if (deltaY > 0 && box.scrollTop + box.clientHeight < box.scrollHeight - 1) {
      return true;
    }
    if (deltaY < 0 && box.scrollTop > 1) {
      return true;
    }
  }
  return false;
}
