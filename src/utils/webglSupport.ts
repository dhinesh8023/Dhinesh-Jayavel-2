import * as THREE from 'three';

let cachedSoftwareGl: boolean | null = null;

export type ThemeMode = 'dark' | 'light';

/**
 * Detects CPU/software WebGL renderers (SwiftShader, llvmpipe, WARP)
 * from the WebGL2 renderer string so rendering cost adapts gracefully
 * without altering scene content, layout, or logic.
 */
export function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') return false;

  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = false;
    return false;
  }
}

export function isWebGLAvailable(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

/**
 * Generates a tileable procedural showroom floor texture (dark obsidian in Dark Mode,
 * refined warm pearl-quartz slate in Light Mode) with architectural grid seams.
 */
export function createShowroomFloorTextures(
  theme: ThemeMode = 'dark',
  maxAnisotropy = 4,
): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const isLight = theme === 'light';

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  ctx.fillStyle = isLight ? '#E7E0F2' : '#0c0a12';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    if (isLight) {
      const v = 216 + Math.floor(Math.random() * 22);
      ctx.fillStyle = `rgb(${v},${v - 6},${v + 8})`;
    } else {
      const v = 14 + Math.floor(Math.random() * 18);
      ctx.fillStyle = `rgb(${v},${v - 2},${v + 6})`;
    }
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.strokeStyle = isLight ? 'rgba(180, 120, 24, 0.24)' : 'rgba(217, 164, 65, 0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  ctx.strokeStyle = isLight ? 'rgba(147, 51, 234, 0.14)' : 'rgba(255, 50, 200, 0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(size / 2, 0);
  ctx.lineTo(size / 2, size);
  ctx.moveTo(0, size / 2);
  ctx.lineTo(size, size / 2);
  ctx.stroke();

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(14, 70);
  map.anisotropy = maxAnisotropy;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;
  rctx.fillStyle = isLight ? '#525252' : '#2d2d2d';
  rctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const g = (isLight ? 60 : 28) + Math.floor(Math.random() * 44);
    rctx.fillStyle = `rgb(${g},${g},${g})`;
    rctx.fillRect(x, y, 4, 4);
  }
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(14, 70);
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, roughnessMap };
}

/**
 * Creates the panoramic golden-hour sunset city skyline seen through the Home Garage windows
 * (shifts cleanly to crisp daylight sky skyline in Light Mode).
 */
export function createCitySkylineTexture(theme: ThemeMode = 'dark'): THREE.CanvasTexture {
  const w = 1024;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  if (theme === 'light') {
    sky.addColorStop(0, '#B9B0E6');
    sky.addColorStop(0.5, '#E9C8F5');
    sky.addColorStop(0.85, '#FCD9A8');
    sky.addColorStop(1, '#F6C177');
  } else {
    sky.addColorStop(0, '#1D0F38');
    sky.addColorStop(0.45, '#591D6E');
    sky.addColorStop(0.78, '#D97B38');
    sky.addColorStop(1, '#F6B85C');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Subtle glowing horizon sun disc
  const sunGrad = ctx.createRadialGradient(w * 0.72, h * 0.78, 12, w * 0.72, h * 0.78, 220);
  sunGrad.addColorStop(0, 'rgba(255, 240, 190, 0.92)');
  sunGrad.addColorStop(0.5, 'rgba(246, 173, 70, 0.35)');
  sunGrad.addColorStop(1, 'rgba(246, 173, 70, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, w, h);

  // Architectural skyscraper silhouettes
  const buildings = [
    [20, 150, 48], [74, 210, 56], [136, 130, 42], [186, 250, 62],
    [256, 175, 50], [312, 230, 58], [380, 145, 44], [430, 275, 68],
    [506, 195, 52], [564, 155, 48], [620, 240, 60], [688, 185, 46],
    [742, 290, 66], [818, 210, 54], [878, 160, 44], [930, 235, 62],
  ];

  buildings.forEach(([bx, bh, bw], idx) => {
    ctx.fillStyle = theme === 'light' ? 'rgba(46, 30, 74, 0.78)' : '#120A22';
    ctx.fillRect(bx, h - bh, bw, bh);

    // Subtle warm golden window grid
    ctx.fillStyle = idx % 2 === 0 ? 'rgba(255, 210, 120, 0.55)' : 'rgba(255, 110, 220, 0.4)';
    for (let wy = h - bh + 14; wy < h - 18; wy += 16) {
      for (let wx = bx + 8; wx < bx + bw - 10; wx += 12) {
        if ((wx + wy) % 3 !== 0) {
          ctx.fillRect(wx, wy, 5, 8);
        }
      }
    }
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural monitor code screen texture for the 3D developer workstation.
 */
export function createCodeMonitorTexture(variant: 'left' | 'right', maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0c0914';
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = '#17131D';
  ctx.fillRect(0, 0, 512, 28);
  ctx.fillStyle = '#FF32C8';
  ctx.fillRect(14, 11, 8, 8);
  ctx.fillStyle = '#D9A441';
  ctx.fillRect(28, 11, 8, 8);
  ctx.fillStyle = '#6E3FA3';
  ctx.fillRect(42, 11, 8, 8);

  ctx.font = 'bold 12px monospace';
  ctx.fillStyle = '#C9BEDB';
  ctx.fillText(variant === 'left' ? 'garage_rig.tsx' : 'telemetry_api.ts', 64, 19);

  const lines =
    variant === 'left'
      ? [
          ['const ', '#FF32C8', 'chassis = new SedanGroup({ model: "M340i" });', '#E8E0F5'],
          ['import ', '#FF32C8', '{ CameraRig, Showroom } from "./scene";', '#D9A441'],
          ['', '#fff', '', '#fff'],
          ['export function ', '#FF32C8', 'driveTelemetry(delta: number) {', '#E8E0F5'],
          ['  const ', '#9E5CFF', 'rpm = Math.sin(delta * 2.4) * 4200;', '#B8AECB'],
          ['  wheelFL.rotation.x += delta * 3.8;', '#D9A441', '', '#fff'],
          ['  headlightL.intensity = 2.4;', '#FF32C8', '', '#fff'],
          ['  camera.fov = damp(camera.fov, targetFov, 4);', '#E8E0F5', '', '#fff'],
          ['}', '#FF32C8', '', '#fff'],
        ]
      : [
          ['app.post(', '#D9A441', '"/api/contact", validatePayload);', '#E8E0F5'],
          ['const ', '#FF32C8', 'stack = ["React", "Node", "Python", "ML"];', '#D9A441'],
          ['', '#fff', '', '#fff'],
          ['// Active Deployments', '#6E5E8A', '', '#fff'],
          ['[01] ', '#D9A441', 'JUSTICEVAULT AI  · SIH-26190', '#E8E0F5'],
          ['[02] ', '#D9A441', 'Drive Legal AI   · Vercel Live', '#FF32C8'],
          ['[03] ', '#D9A441', 'Campus Lost&Found· GitHub Pages', '#E8E0F5'],
          ['[04] ', '#D9A441', 'Study Material   · Vercel Live', '#E8E0F5'],
          ['[05] ', '#D9A441', 'House Price ML   · Scikit-Learn', '#D9A441'],
        ];

  ctx.font = '13px monospace';
  lines.forEach(([a, ca, b, cb], idx) => {
    const y = 58 + idx * 26;
    ctx.fillStyle = '#4C3D66';
    ctx.fillText(String(idx + 1).padStart(2, '0'), 14, y);
    ctx.fillStyle = ca;
    ctx.fillText(a, 44, y);
    const offset = ctx.measureText(a).width;
    ctx.fillStyle = cb;
    ctx.fillText(b, 44 + offset, y);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates holographic 3D showcase panel textures matching the reference collage's
 * gold-and-magenta edged project monoliths.
 */
export function createProjectPanelTexture(
  number: string,
  title: string,
  subtitle: string,
  techStack: string[],
  accentColor: string,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 420;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 640, 420);
  grad.addColorStop(0, '#1B112E');
  grad.addColorStop(0.55, '#120C1F');
  grad.addColorStop(1, '#261433');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 420);

  // Subtle holographic top sheen
  const sheen = ctx.createRadialGradient(320, 90, 10, 320, 90, 260);
  sheen.addColorStop(0, 'rgba(255, 50, 200, 0.24)');
  sheen.addColorStop(0.5, 'rgba(217, 164, 65, 0.14)');
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 640, 420);

  // Architectural balance emblem at top center (matching JUSTICEVAULT / project artwork vibe)
  ctx.strokeStyle = '#D9A441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(320, 74, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(320, 74, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '600 15px monospace';
  ctx.fillStyle = '#D9A441';
  ctx.textAlign = 'center';
  ctx.fillText(`PROJECT ${number}`, 320, 126);

  // Centered bold title
  ctx.font = 'bold 34px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  const words = title.split(' ');
  let line = '';
  let y = 172;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 540) {
      ctx.fillText(line, 320, y);
      line = w;
      y += 40;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 320, y);

  ctx.font = '500 19px sans-serif';
  ctx.fillStyle = '#D7CEE6';
  ctx.fillText(subtitle, 320, y + 40, 560);

  // Bottom tech bar
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.38)';
  ctx.beginPath();
  ctx.moveTo(64, 322);
  ctx.lineTo(576, 322);
  ctx.stroke();

  ctx.font = '600 15px monospace';
  ctx.fillStyle = accentColor;
  ctx.fillText(techStack.join('  ·  '), 320, 356, 540);

  // Clean "Inspect Project" pill prompt inside panel
  ctx.fillStyle = 'rgba(255, 50, 200, 0.22)';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2;
  ctx.fillRect(220, 372, 200, 32);
  ctx.strokeRect(220, 372, 200, 32);
  ctx.font = '600 14px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('View Project →', 320, 393);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates holographic 3D skill tile textures matching the rounded glass icon tiles in the collage.
 */
export function createSkillBadgeTexture(
  name: string,
  category: string,
  accentHex: string,
  proficiency?: number,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 280;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 384, 280);
  bg.addColorStop(0, '#1D1333');
  bg.addColorStop(1, '#100B1C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 384, 280);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 5;
  ctx.strokeRect(10, 10, 364, 260);

  // Subtle center emblem circle
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.beginPath();
  ctx.arc(192, 92, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Stylized Monogram inside emblem
  const shortCode = name
    .replace('.js', '')
    .split(/[\s&]+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();

  ctx.textAlign = 'center';
  ctx.font = 'bold 28px monospace';
  ctx.fillStyle = accentHex;
  ctx.fillText(shortCode, 192, 102);

  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(name, 192, 184, 332);

  if (typeof proficiency === 'number') {
    ctx.fillStyle = '#2B1F3F';
    ctx.fillRect(48, 212, 288, 8);
    ctx.fillStyle = accentHex;
    ctx.fillRect(48, 212, (288 * proficiency) / 100, 8);
    ctx.font = '600 15px monospace';
    ctx.fillStyle = '#D9A441';
    ctx.fillText(`${proficiency}% · ${category}`, 192, 246);
  } else {
    ctx.font = '600 15px monospace';
    ctx.fillStyle = '#C9BEDB';
    ctx.fillText(category.toUpperCase(), 192, 232);
  }
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates crisp 3D holographic texture for Education milestone spheres (10th, 12th, B.Tech IT).
 */
export function createEducationOrbTexture(
  headline: string,
  subline: string,
  metric: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(192, 160, 20, 192, 192, 185);
  grad.addColorStop(0, '#3C1D6B');
  grad.addColorStop(0.75, '#190E2E');
  grad.addColorStop(1, '#0C0716');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 384, 384);

  ctx.strokeStyle = '#FF32C8';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(192, 192, 178, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#D9A441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(192, 192, 164, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(headline, 192, 152, 290);

  ctx.font = '600 24px monospace';
  ctx.fillStyle = '#D9A441';
  ctx.fillText(subline, 192, 198, 290);

  ctx.font = 'bold 28px monospace';
  ctx.fillStyle = '#FF32C8';
  ctx.fillText(metric, 192, 248, 290);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates sleek holographic vertical monolith plaque textures for each Service pedestal.
 */
export function createServiceCardTexture(
  number: string,
  title: string,
  accentHex: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 440;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 320, 440);
  grad.addColorStop(0, '#22153B');
  grad.addColorStop(1, '#100B1C');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 320, 440);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 5;
  ctx.strokeRect(10, 10, 300, 420);

  ctx.textAlign = 'center';
  ctx.font = 'bold 20px monospace';
  ctx.fillStyle = '#D9A441';
  ctx.fillText(number, 160, 62);

  // Geometric center icon ring
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(160, 158, 44, 0, Math.PI * 2);
  ctx.stroke();

  ctx.font = 'bold 26px monospace';
  ctx.fillStyle = '#FFFFFF';
  const glyphs = ['</>', '{ }', 'UI', 'API', 'UX', 'AI'];
  const glyphIdx = Math.max(0, (parseInt(number, 10) || 1) - 1) % glyphs.length;
  ctx.fillText(glyphs[glyphIdx], 160, 167);

  // Title wrapped centered
  ctx.font = 'bold 28px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  const words = title.split(' ');
  let line = '';
  let y = 264;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 250) {
      ctx.fillText(line, 160, y);
      line = w;
      y += 36;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 160, y);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
