import * as THREE from 'three';

export interface ProceduralTextures {
  grassMap: THREE.CanvasTexture;
  grassBump: THREE.CanvasTexture;
  soilMap: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
  shadowDisc: THREE.CanvasTexture;
  taterSign: THREE.CanvasTexture;
  vetSign: THREE.CanvasTexture;
  archSign: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function makeSignTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 12;
  ctx.strokeRect(12, 12, c.width - 24, c.height - 24);

  ctx.fillStyle = '#1d312c';
  ctx.font = '700 56px "Fredoka", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, c.width / 2, 68);

  ctx.fillStyle = accentHex;
  ctx.font = '600 24px "DM Sans", system-ui, sans-serif';
  ctx.fillText(subtitle, c.width / 2, 118);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  // 1. Meadow clover grass texture (rich storybook emerald-sage)
  const [gCanvas, gCtx] = makeCanvas(256, 256);
  gCtx.fillStyle = '#4e964b';
  gCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = (i * 73) % 256;
    const y = (i * 151) % 256;
    const r = 4 + (i % 9);
    gCtx.fillStyle = i % 3 === 0 ? 'rgba(60,122,56,0.42)' : 'rgba(104,174,84,0.34)';
    gCtx.beginPath();
    gCtx.arc(x, y, r, 0, Math.PI * 2);
    gCtx.fill();
  }
  for (let i = 0; i < 38; i++) {
    const x = (i * 59 + 17) % 256;
    const y = (i * 97 + 31) % 256;
    gCtx.fillStyle = i % 2 === 0 ? 'rgba(255,232,125,0.68)' : 'rgba(255,250,235,0.52)';
    gCtx.beginPath();
    gCtx.arc(x, y, 1.9, 0, Math.PI * 2);
    gCtx.fill();
  }
  const grassMap = new THREE.CanvasTexture(gCanvas);
  grassMap.colorSpace = THREE.SRGBColorSpace;
  grassMap.wrapS = THREE.RepeatWrapping;
  grassMap.wrapT = THREE.RepeatWrapping;
  grassMap.repeat.set(16, 16);
  grassMap.anisotropy = maxAnisotropy;

  // 2. Grass bump map (linear)
  const [gbCanvas, gbCtx] = makeCanvas(128, 128);
  gbCtx.fillStyle = '#808080';
  gbCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 600; i++) {
    const x = (i * 37) % 128;
    const y = (i * 61) % 128;
    const v = 90 + (i % 75);
    gbCtx.fillStyle = `rgb(${v},${v},${v})`;
    gbCtx.fillRect(x, y, 3, 3);
  }
  const grassBump = new THREE.CanvasTexture(gbCanvas);
  grassBump.wrapS = THREE.RepeatWrapping;
  grassBump.wrapT = THREE.RepeatWrapping;
  grassBump.repeat.set(20, 20);

  // 3. Tilled potato soil rows
  const [sCanvas, sCtx] = makeCanvas(128, 128);
  sCtx.fillStyle = '#735138';
  sCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 16) {
    sCtx.fillStyle = '#8c6445';
    sCtx.fillRect(0, y, 128, 9);
    sCtx.fillStyle = '#5a3d27';
    sCtx.fillRect(0, y + 9, 128, 7);
  }
  const soilMap = new THREE.CanvasTexture(sCanvas);
  soilMap.colorSpace = THREE.SRGBColorSpace;
  soilMap.wrapS = THREE.RepeatWrapping;
  soilMap.wrapT = THREE.RepeatWrapping;
  soilMap.repeat.set(2, 3);
  soilMap.anisotropy = maxAnisotropy;

  // 4. Water ripple bump (linear)
  const [wCanvas, wCtx] = makeCanvas(256, 256);
  wCtx.fillStyle = '#808080';
  wCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 16; i++) {
    const y = (i / 16) * 256;
    const grad = wCtx.createLinearGradient(0, y, 0, y + 16);
    grad.addColorStop(0, '#6a6a6a');
    grad.addColorStop(0.5, '#a8a8a8');
    grad.addColorStop(1, '#6a6a6a');
    wCtx.fillStyle = grad;
    wCtx.fillRect(0, y, 256, 16);
  }
  const waterBump = new THREE.CanvasTexture(wCanvas);
  waterBump.wrapS = THREE.RepeatWrapping;
  waterBump.wrapT = THREE.RepeatWrapping;
  waterBump.repeat.set(6, 6);

  // 5. Soft radial contact shadow disc
  const [shCanvas, shCtx] = makeCanvas(128, 128);
  const sGrad = shCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  sGrad.addColorStop(0, 'rgba(20, 42, 32, 0.55)');
  sGrad.addColorStop(0.6, 'rgba(20, 42, 32, 0.2)');
  sGrad.addColorStop(1, 'rgba(20, 42, 32, 0)');
  shCtx.fillStyle = sGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const shadowDisc = new THREE.CanvasTexture(shCanvas);

  // 6. Storybook wooden signboards
  const taterSign = makeSignTexture('RoboTaterTown', 'Harvesting Joy for Earth', '#faf4e6', '#c98830');
  const vetSign = makeSignTexture('RoboVet Clinic', 'Kind Paws · Open Hearts', '#faf4e6', '#439457');
  const archSign = makeSignTexture('BE FRIENDLY', 'Welcome to RoboTown', '#faf4e6', '#2f6ea8');

  [taterSign, vetSign, archSign].forEach((t) => {
    t.anisotropy = maxAnisotropy;
  });

  return {
    grassMap,
    grassBump,
    soilMap,
    waterBump,
    shadowDisc,
    taterSign,
    vetSign,
    archSign,
    dispose: () => {
      grassMap.dispose();
      grassBump.dispose();
      soilMap.dispose();
      waterBump.dispose();
      shadowDisc.dispose();
      taterSign.dispose();
      vetSign.dispose();
      archSign.dispose();
    },
  };
}
