import * as THREE from 'three';
import { createContactShadowTexture, createPcbTexture } from './textures';

export type RoverFinish = 'rose' | 'titanium' | 'obsidian';

export interface ExplodePart {
  object: THREE.Object3D;
  base: THREE.Vector3;
  offset: THREE.Vector3;
}

export interface RoverRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  wheels: THREE.Group[];
  coreMesh: THREE.Mesh;
  thrusterMats: THREE.MeshStandardMaterial[];
  shellMat: THREE.MeshPhysicalMaterial;
  explodeParts: ExplodePart[];
  setFinish: (finish: RoverFinish) => void;
  setHitFlash: (amount: number) => void;
  dispose: () => void;
}

const FINISH_COLORS: Record<
  RoverFinish,
  { color: number; metalness: number; roughness: number; clearcoat: number }
> = {
  rose: { color: 0xc83762, metalness: 0.62, roughness: 0.24, clearcoat: 0.9 },
  titanium: { color: 0xd9d6d3, metalness: 0.88, roughness: 0.18, clearcoat: 0.65 },
  obsidian: { color: 0x242329, metalness: 0.55, roughness: 0.3, clearcoat: 0.95 },
};

export function createRoverModel(options: {
  renderer: THREE.WebGLRenderer;
  isSoftwareGl: boolean;
  finish?: RoverFinish;
  includeContactShadow?: boolean;
}): RoverRig {
  const {
    renderer,
    isSoftwareGl,
    finish = 'rose',
    includeContactShadow = true,
  } = options;

  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const disposables: Array<{ dispose: () => void }> = [];
  const explodeParts: ExplodePart[] = [];
  const registerExplode = (
    object: THREE.Object3D,
    offsetX: number,
    offsetY: number,
    offsetZ: number,
  ) => {
    explodeParts.push({
      object,
      base: object.position.clone(),
      offset: new THREE.Vector3(offsetX, offsetY, offsetZ),
    });
  };

  // Materials with clear roughness/metalness contrast across adjacent parts
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x1e1d22,
    roughness: 0.56,
    metalness: 0.3,
  });
  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x161518,
    roughness: 0.88,
    metalness: 0.04,
  });
  const brushedAlloyMat = new THREE.MeshStandardMaterial({
    color: 0xd4d0cc,
    roughness: 0.2,
    metalness: 0.92,
  });
  const finishSpec = FINISH_COLORS[finish];
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: finishSpec.color,
    roughness: finishSpec.roughness,
    metalness: finishSpec.metalness,
    clearcoat: finishSpec.clearcoat,
    clearcoatRoughness: 0.12,
  });
  const pcbTex = createPcbTexture(renderer);
  const pcbMat = new THREE.MeshStandardMaterial({
    map: pcbTex,
    roughness: 0.36,
    metalness: 0.62,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xfadce4,
    emissive: 0xc83762,
    emissiveIntensity: 1.5,
    roughness: 0.22,
    metalness: 0.15,
  });
  const glassCanopyMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff5f8,
    roughness: 0.08,
    metalness: 0.0,
    transmission: isSoftwareGl ? 0 : 0.88,
    transparent: true,
    opacity: isSoftwareGl ? 0.38 : 1.0,
    ior: 1.52,
    thickness: 0.45,
    depthWrite: false,
  });
  const opticLensMat = new THREE.MeshStandardMaterial({
    color: 0xf4a6bc,
    emissive: 0xc83762,
    emissiveIntensity: 1.15,
    roughness: 0.15,
    metalness: 0.2,
  });

  disposables.push(
    frameMat,
    rubberMat,
    brushedAlloyMat,
    shellMat,
    pcbTex,
    pcbMat,
    coreMat,
    glassCanopyMat,
    opticLensMat,
  );

  // 1. Soft radial contact shadow flush on ground (y = 0.015)
  if (includeContactShadow) {
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(2.8, 3.4);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.015;
    group.add(shadowPlane);
    disposables.push(shadowTex, shadowGeo, shadowMat);
  }

  // Wheel radius = 0.34 => axle height sits at y = 0.34 so tires touch y = 0 flush
  const wheelRadius = 0.34;
  const wheelWidth = 0.22;

  // 2. Main beveled chassis bed (ExtrudeGeometry)
  const chassisShape = new THREE.Shape();
  chassisShape.moveTo(-0.62, -0.95);
  chassisShape.lineTo(0.62, -0.95);
  chassisShape.lineTo(0.72, -0.45);
  chassisShape.lineTo(0.66, 0.72);
  chassisShape.lineTo(0.45, 0.98);
  chassisShape.lineTo(-0.45, 0.98);
  chassisShape.lineTo(-0.66, 0.72);
  chassisShape.lineTo(-0.72, -0.45);
  chassisShape.closePath();

  const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  chassisGeo.rotateX(Math.PI / 2);
  const chassisMesh = new THREE.Mesh(chassisGeo, frameMat);
  chassisMesh.position.set(0, 0.44, 0);
  chassisMesh.castShadow = true;
  chassisMesh.receiveShadow = true;
  bodyPivot.add(chassisMesh);
  registerExplode(chassisMesh, 0, -0.18, 0);
  disposables.push(chassisGeo);

  // 3. Internal Raspberry Pi / Microcontroller PCB deck
  const pcbGeo = new THREE.BoxGeometry(0.78, 0.06, 1.06);
  const pcbMesh = new THREE.Mesh(pcbGeo, pcbMat);
  pcbMesh.position.set(0, 0.52, 0.02);
  pcbMesh.castShadow = true;
  bodyPivot.add(pcbMesh);
  registerExplode(pcbMesh, 0, 0.26, 0);
  disposables.push(pcbGeo);

  // 4. Glowing Neural AI Core inside central bay
  const coreGeo = new THREE.IcosahedronGeometry(0.22, 1);
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.position.set(0, 0.74, 0.02);
  bodyPivot.add(coreMesh);
  registerExplode(coreMesh, 0, 0.62, 0);
  disposables.push(coreGeo);

  // 5. Sculpted anodized upper body hood shell (ExtrudeGeometry)
  const shellShape = new THREE.Shape();
  shellShape.moveTo(-0.5, -0.78);
  shellShape.lineTo(0.5, -0.78);
  shellShape.lineTo(0.58, 0.25);
  shellShape.lineTo(0.38, 0.86);
  shellShape.lineTo(-0.38, 0.86);
  shellShape.lineTo(-0.58, 0.25);
  shellShape.closePath();

  const shellGeo = new THREE.ExtrudeGeometry(shellShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 3,
  });
  shellGeo.rotateX(Math.PI / 2);
  const shellMesh = new THREE.Mesh(shellGeo, shellMat);
  shellMesh.position.set(0, 0.7, 0);
  shellMesh.castShadow = true;
  shellMesh.receiveShadow = true;
  bodyPivot.add(shellMesh);
  registerExplode(shellMesh, 0, 0.52, 0);
  disposables.push(shellGeo);

  // 6. Optical glass sensor dome canopy (LatheGeometry)
  const domePoints = [
    new THREE.Vector2(0.001, 0.32),
    new THREE.Vector2(0.18, 0.3),
    new THREE.Vector2(0.32, 0.2),
    new THREE.Vector2(0.38, 0.05),
    new THREE.Vector2(0.39, 0),
  ];
  const domeGeo = new THREE.LatheGeometry(domePoints, 28);
  const domeMesh = new THREE.Mesh(domeGeo, glassCanopyMat);
  domeMesh.position.set(0, 0.7, 0.02);
  domeMesh.scale.set(1, 0.95, 1.25);
  domeMesh.renderOrder = 2;
  bodyPivot.add(domeMesh);
  registerExplode(domeMesh, 0, 1.05, 0);
  disposables.push(domeGeo);

  // 7. 4x Composite Wheel Assemblies (tire + alloy rim + rose center cap)
  const tireGeo = new THREE.CylinderGeometry(
    wheelRadius,
    wheelRadius,
    wheelWidth,
    24,
  );
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(
    wheelRadius * 0.62,
    wheelRadius * 0.62,
    wheelWidth + 0.02,
    18,
  );
  rimGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(
    wheelRadius * 0.28,
    wheelRadius * 0.28,
    wheelWidth + 0.04,
    12,
  );
  hubGeo.rotateZ(Math.PI / 2);
  disposables.push(tireGeo, rimGeo, hubGeo);

  const wheels: THREE.Group[] = [];
  const wheelCoords: Array<[number, number]> = [
    [-0.78, 0.58],
    [0.78, 0.58],
    [-0.78, -0.58],
    [0.78, -0.58],
  ];

  for (const [wx, wz] of wheelCoords) {
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(wx, wheelRadius, wz);

    const tire = new THREE.Mesh(tireGeo, rubberMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, brushedAlloyMat);
    const hub = new THREE.Mesh(hubGeo, shellMat);

    wheelGroup.add(tire, rim, hub);
    bodyPivot.add(wheelGroup);
    wheels.push(wheelGroup);
    registerExplode(wheelGroup, Math.sign(wx) * 0.48, -0.05, Math.sign(wz) * 0.16);
  }

  // 8. Upright Sensor Mast & Stereo Vision Optics Bar (front)
  const mastGroup = new THREE.Group();
  mastGroup.position.set(0, 0.72, -0.46);

  const mastPostGeo = new THREE.CylinderGeometry(0.055, 0.07, 0.36, 12);
  const mastPost = new THREE.Mesh(mastPostGeo, brushedAlloyMat);
  mastPost.position.y = 0.18;
  mastPost.castShadow = true;

  const visorGeo = new THREE.BoxGeometry(0.52, 0.14, 0.16);
  const visorMesh = new THREE.Mesh(visorGeo, frameMat);
  visorMesh.position.y = 0.38;
  visorMesh.castShadow = true;

  const eyeGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.04, 16);
  eyeGeo.rotateX(Math.PI / 2);
  const leftEye = new THREE.Mesh(eyeGeo, opticLensMat);
  leftEye.position.set(-0.14, 0.38, -0.085);
  const rightEye = new THREE.Mesh(eyeGeo, opticLensMat);
  rightEye.position.set(0.14, 0.38, -0.085);

  mastGroup.add(mastPost, visorMesh, leftEye, rightEye);
  bodyPivot.add(mastGroup);
  registerExplode(mastGroup, 0, 0.85, -0.35);
  disposables.push(mastPostGeo, visorGeo, eyeGeo);

  // 9. Rear Curved Spoiler & Twin Struts (TubeGeometry)
  const spoilerGroup = new THREE.Group();
  spoilerGroup.position.set(0, 0.72, 0.72);

  const strutCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, -0.02, -0.06),
    new THREE.Vector3(-0.36, 0.14, 0.05),
    new THREE.Vector3(-0.34, 0.24, 0.12),
  ]);
  const strutCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.34, -0.02, -0.06),
    new THREE.Vector3(0.36, 0.14, 0.05),
    new THREE.Vector3(0.34, 0.24, 0.12),
  ]);
  const strutLGeo = new THREE.TubeGeometry(strutCurveL, 12, 0.032, 8, false);
  const strutRGeo = new THREE.TubeGeometry(strutCurveR, 12, 0.032, 8, false);
  const wingGeo = new THREE.BoxGeometry(1.04, 0.045, 0.22);

  const wingMesh = new THREE.Mesh(wingGeo, shellMat);
  wingMesh.position.set(0, 0.26, 0.14);
  wingMesh.rotation.x = 0.16;
  wingMesh.castShadow = true;

  spoilerGroup.add(
    new THREE.Mesh(strutLGeo, brushedAlloyMat),
    new THREE.Mesh(strutRGeo, brushedAlloyMat),
    wingMesh,
  );
  bodyPivot.add(spoilerGroup);
  registerExplode(spoilerGroup, 0, 0.56, 0.48);
  disposables.push(strutLGeo, strutRGeo, wingGeo);

  // 10. Curved Telemetry Whip Antenna (TubeGeometry) + Tip Beacon
  const antennaGroup = new THREE.Group();
  antennaGroup.position.set(0.38, 0.72, 0.44);
  const antennaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.03, 0.25, 0.06),
    new THREE.Vector3(0.05, 0.52, 0.16),
  ]);
  const antennaGeo = new THREE.TubeGeometry(antennaCurve, 14, 0.016, 8, false);
  const tipGeo = new THREE.SphereGeometry(0.042, 12, 12);
  const tipMesh = new THREE.Mesh(tipGeo, opticLensMat);
  tipMesh.position.set(0.05, 0.52, 0.16);
  antennaGroup.add(new THREE.Mesh(antennaGeo, brushedAlloyMat), tipMesh);
  bodyPivot.add(antennaGroup);
  registerExplode(antennaGroup, 0.35, 0.72, 0.32);
  disposables.push(antennaGeo, tipGeo);

  // 11. Twin Rear Plasma Thruster Nozzles (LatheGeometry)
  const nozzlePoints = [
    new THREE.Vector2(0.09, 0),
    new THREE.Vector2(0.11, 0.08),
    new THREE.Vector2(0.075, 0.16),
  ];
  const nozzleGeo = new THREE.LatheGeometry(nozzlePoints, 16);
  nozzleGeo.rotateX(Math.PI / 2);
  const glowDiscGeo = new THREE.CircleGeometry(0.075, 16);
  disposables.push(nozzleGeo, glowDiscGeo);

  const thrusterMats: THREE.MeshStandardMaterial[] = [];
  for (const tx of [-0.26, 0.26]) {
    const nozzle = new THREE.Mesh(nozzleGeo, brushedAlloyMat);
    nozzle.position.set(tx, 0.44, 0.94);

    const tMat = new THREE.MeshStandardMaterial({
      color: 0xfadce4,
      emissive: 0xc83762,
      emissiveIntensity: 1.6,
      roughness: 0.2,
      side: THREE.DoubleSide,
    });
    thrusterMats.push(tMat);
    disposables.push(tMat);

    const disc = new THREE.Mesh(glowDiscGeo, tMat);
    disc.position.set(tx, 0.44, 1.06);
    bodyPivot.add(nozzle, disc);
  }

  const setFinish = (nextFinish: RoverFinish) => {
    const spec = FINISH_COLORS[nextFinish];
    shellMat.color.setHex(spec.color);
    shellMat.metalness = spec.metalness;
    shellMat.roughness = spec.roughness;
    shellMat.clearcoat = spec.clearcoat;
  };

  const setHitFlash = (amount: number) => {
    shellMat.emissive.setHex(0xffffff);
    shellMat.emissiveIntensity = amount * 0.75;
  };

  const dispose = () => {
    for (const item of disposables) {
      item.dispose();
    }
  };

  return {
    group,
    bodyPivot,
    wheels,
    coreMesh,
    thrusterMats,
    shellMat,
    explodeParts,
    setFinish,
    setHitFlash,
    dispose,
  };
}

export function createDataNodeModel(): {
  group: THREE.Group;
  ringA: THREE.Mesh;
  ringB: THREE.Mesh;
  dispose: () => void;
} {
  const group = new THREE.Group();

  const crystalGeo = new THREE.OctahedronGeometry(0.32, 0);
  const ringGeo = new THREE.TorusGeometry(0.46, 0.04, 10, 28);
  const gemGeo = new THREE.SphereGeometry(0.14, 12, 12);

  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0xfadce4,
    emissive: 0xc83762,
    emissiveIntensity: 1.1,
    roughness: 0.16,
    metalness: 0.35,
  });
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xebe6e3,
    roughness: 0.22,
    metalness: 0.9,
  });
  const gemMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xf4a6bc,
    emissiveIntensity: 1.6,
    roughness: 0.1,
  });

  const crystal = new THREE.Mesh(crystalGeo, crystalMat);
  crystal.position.y = 0.65;
  const ringA = new THREE.Mesh(ringGeo, ringMat);
  ringA.position.y = 0.65;
  ringA.rotation.x = Math.PI / 3;
  const ringB = new THREE.Mesh(ringGeo, ringMat);
  ringB.position.y = 0.65;
  ringB.rotation.y = Math.PI / 3;
  const gem = new THREE.Mesh(gemGeo, gemMat);
  gem.position.y = 0.65;

  group.add(crystal, ringA, ringB, gem);

  return {
    group,
    ringA,
    ringB,
    dispose: () => {
      crystalGeo.dispose();
      ringGeo.dispose();
      gemGeo.dispose();
      crystalMat.dispose();
      ringMat.dispose();
      gemMat.dispose();
    },
  };
}

export function createHazardBarrierModel(): {
  group: THREE.Group;
  beamMat: THREE.MeshStandardMaterial;
  dispose: () => void;
} {
  const group = new THREE.Group();

  const pylonGeo = new THREE.CylinderGeometry(0.11, 0.16, 0.92, 8);
  const capGeo = new THREE.ConeGeometry(0.14, 0.18, 8);
  const beamGeo = new THREE.CylinderGeometry(0.09, 0.09, 1.78, 12);
  beamGeo.rotateZ(Math.PI / 2);
  const chevronGeo = new THREE.PlaneGeometry(1.9, 1.15);

  const pylonMat = new THREE.MeshStandardMaterial({
    color: 0x242228,
    roughness: 0.38,
    metalness: 0.72,
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: 0xff6b8b,
    emissive: 0xc83762,
    emissiveIntensity: 0.9,
    roughness: 0.25,
    metalness: 0.3,
  });
  const beamMat = new THREE.MeshStandardMaterial({
    color: 0xff8da6,
    emissive: 0xe11d48,
    emissiveIntensity: 1.8,
    roughness: 0.15,
  });
  const chevronMat = new THREE.MeshBasicMaterial({
    color: 0xe11d48,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  });

  for (const sx of [-0.9, 0.9]) {
    const pylon = new THREE.Mesh(pylonGeo, pylonMat);
    pylon.position.set(sx, 0.46, 0);
    pylon.castShadow = true;
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.set(sx, 0.98, 0);
    group.add(pylon, cap);
  }

  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.set(0, 0.56, 0);

  const groundWarn = new THREE.Mesh(chevronGeo, chevronMat);
  groundWarn.rotation.x = -Math.PI / 2;
  groundWarn.position.set(0, 0.025, 0);

  group.add(beam, groundWarn);

  return {
    group,
    beamMat,
    dispose: () => {
      pylonGeo.dispose();
      capGeo.dispose();
      beamGeo.dispose();
      chevronGeo.dispose();
      pylonMat.dispose();
      capMat.dispose();
      beamMat.dispose();
      chevronMat.dispose();
    },
  };
}
