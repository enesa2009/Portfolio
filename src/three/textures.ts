import * as THREE from 'three';

export function createGridFloorTexture(
  renderer: THREE.WebGLRenderer,
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#18161C';
    ctx.fillRect(0, 0, size, size);

    // Subtle micro-dot matrix
    ctx.fillStyle = 'rgba(244, 166, 188, 0.14)';
    for (let x = 16; x < size; x += 32) {
      for (let y = 16; y < size; y += 32) {
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }

    // Precision grid lines
    ctx.strokeStyle = 'rgba(244, 166, 188, 0.16)';
    ctx.lineWidth = 1.5;
    for (let g = 0; g <= size; g += 128) {
      ctx.beginPath();
      ctx.moveTo(g, 0);
      ctx.lineTo(g, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, g);
      ctx.lineTo(size, g);
      ctx.stroke();
    }

    // Rose accent lane trace
    ctx.strokeStyle = 'rgba(200, 55, 98, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.5);
    ctx.lineTo(size, size * 0.5);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(16, 16);
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

export function createPcbTexture(
  renderer: THREE.WebGLRenderer,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#1E2D2F';
    ctx.fillRect(0, 0, size, size);

    // Copper traces
    ctx.strokeStyle = '#E6A96C';
    ctx.lineWidth = 2.5;
    for (let i = 24; i < size; i += 32) {
      ctx.beginPath();
      ctx.moveTo(16, i);
      ctx.lineTo(size * 0.42, i);
      ctx.lineTo(size * 0.54, i + 12);
      ctx.lineTo(size - 20, i + 12);
      ctx.stroke();

      ctx.fillStyle = '#F6D198';
      ctx.beginPath();
      ctx.arc(16, i, 4, 0, Math.PI * 2);
      ctx.arc(size - 20, i + 12, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rose silkscreen chip pad
    ctx.fillStyle = '#18181B';
    ctx.strokeStyle = '#F4A6BC';
    ctx.lineWidth = 2;
    ctx.fillRect(size * 0.36, size * 0.36, size * 0.28, size * 0.28);
    ctx.strokeRect(size * 0.36, size * 0.36, size * 0.28, size * 0.28);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.48,
    );
    grad.addColorStop(0, 'rgba(12, 10, 14, 0.72)');
    grad.addColorStop(0.55, 'rgba(12, 10, 14, 0.26)');
    grad.addColorStop(1, 'rgba(12, 10, 14, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
