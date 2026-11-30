import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Box, Gamepad2 } from 'lucide-react';
import {
  afterDraw,
  applyStudioEnvironment,
  createStudioRenderer,
  detectSoftwareWebGL,
} from '../three/glHelpers';
import {
  createRoverModel,
  type RoverFinish,
  type RoverRig,
} from '../three/roverModel';
import { createGridFloorTexture } from '../three/textures';

interface ThreeMiniPreviewProps {
  finish?: RoverFinish;
  paused?: boolean;
  onOpenLab: () => void;
  onOpenGame: () => void;
}

export function ThreeMiniPreview({
  finish = 'rose',
  paused = false,
  onOpenLab,
  onOpenGame,
}: ThreeMiniPreviewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const roverRef = useRef<RoverRig | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const [inView, setInView] = useState(true);
  const [webglFallback, setWebglFallback] = useState(false);

  // Observe visibility so the mini preview only animates/renders while visible
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Update rover finish cleanly when finish prop changes
  useEffect(() => {
    if (roverRef.current) {
      roverRef.current.setFinish(finish);
      requestRenderRef.current();
    }
  }, [finish]);

  useEffect(() => {
    if (paused) {
      roverRef.current = null;
      return;
    }

    const mount = mountRef.current;
    if (!mount) return;

    let disposed = false;
    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = createStudioRenderer(isSoftwareGl);
    } catch {
      setWebglFallback(true);
      return;
    }

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('data-testid', 'mini-3d-canvas');
    mount.innerHTML = '';
    mount.appendChild(canvas);

    const width = Math.max(1, mount.clientWidth);
    const height = Math.max(1, mount.clientHeight);
    renderer.setSize(width, height, false);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x16131a);
    scene.fog = new THREE.FogExp2(0x16131a, 0.045);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(3.2, 2.05, 3.35);

    const envTexture = applyStudioEnvironment(renderer, scene);

    // Three-point studio lighting + hemisphere bounce
    const hemiLight = new THREE.HemisphereLight(0xc2d5ff, 0x1e1722, 0.8);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff2e6, 2.6);
    keyLight.position.set(4.5, 6.2, 4.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0008;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf4a6bc, 1.35);
    rimLight.position.set(-4.2, 2.8, -3.5);
    scene.add(rimLight);

    // Studio floor & pedestal ring
    const floorTex = createGridFloorTexture(renderer);
    floorTex.repeat.set(8, 8);
    const floorGeo = new THREE.CircleGeometry(14, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.72,
      metalness: 0.25,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    const ringGeo = new THREE.RingGeometry(1.42, 1.5, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc83762,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
    });
    const pedestalRing = new THREE.Mesh(ringGeo, ringMat);
    pedestalRing.rotation.x = -Math.PI / 2;
    pedestalRing.position.y = 0.008;
    scene.add(pedestalRing);

    const rover = createRoverModel({
      renderer,
      isSoftwareGl,
      finish,
      includeContactShadow: true,
    });
    rover.group.rotation.y = -0.35;
    scene.add(rover.group);
    roverRef.current = rover;

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(0, 0.58, 0);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 1.15;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.update();

    const rafIdRef = { current: 0 };
    const swScheduleRef = { current: 0 };
    let renderQueued = false;
    let isDrawing = false;
    let needsAnother = false;

    const renderOnce = () => {
      if (disposed) return;
      if (isSoftwareGl) {
        if (isDrawing) {
          needsAnother = true;
          return;
        }
        isDrawing = true;
        renderQueued = false;
        renderer.render(scene, camera);
        afterDraw(renderer, swScheduleRef, () => {
          isDrawing = false;
          if (needsAnother && !disposed) {
            needsAnother = false;
            renderOnce();
          }
        });
      } else {
        renderQueued = false;
        renderer.render(scene, camera);
      }
    };

    const requestRender = () => {
      if (disposed || renderQueued) return;
      renderQueued = true;
      if (isSoftwareGl) {
        renderOnce();
      } else {
        rafIdRef.current = window.requestAnimationFrame(renderOnce);
      }
    };
    requestRenderRef.current = requestRender;

    const handleControlChange = () => {
      if (isSoftwareGl) {
        requestRender();
      }
    };
    controls.addEventListener('change', handleControlChange);

    // Hardware GPU loop while in view; software WebGL renders on-demand + initial frame
    let lastTime = performance.now();
    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      rover.coreMesh.rotation.y += dt * 0.95;
      controls.update();
      renderer.render(scene, camera);
      if (inView) {
        rafIdRef.current = window.requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      requestRender();
    } else if (inView) {
      rafIdRef.current = window.requestAnimationFrame(tick);
    } else {
      renderer.render(scene, camera);
    }

    const handleResize = () => {
      if (disposed || !mount) return;
      const w = Math.max(1, mount.clientWidth);
      const h = Math.max(1, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mount);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFallback(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    return () => {
      disposed = true;
      requestRenderRef.current = () => {};
      roverRef.current = null;
      window.cancelAnimationFrame(rafIdRef.current);
      window.clearTimeout(swScheduleRef.current);
      resizeObserver.disconnect();
      controls.removeEventListener('change', handleControlChange);
      controls.dispose();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      rover.dispose();
      floorTex.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      envTexture.dispose();
      renderer.dispose();
      mount.innerHTML = '';
    };
  }, [paused, inView]);

  return (
    <div
      ref={containerRef}
      className="relative h-[360px] w-full overflow-hidden rounded-3xl border border-[#2B2732] bg-[#16131A] shadow-[0_24px_60px_-24px_rgba(24,24,27,0.5)] sm:h-[420px]"
    >
      {webglFallback ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-[#FAF6F2]">
          <Box className="h-9 w-9 text-[#F4A6BC]" />
          <p className="font-display text-base font-bold">
            Build-a-Brain Rover 3D Preview
          </p>
          <p className="max-w-xs text-xs text-[#D4C9C5]">
            Open the interactive 3D Robotics Lab or launch Rover Dash 3D in a full viewport.
          </p>
        </div>
      ) : (
        <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      )}

      {/* Top label & drag hint (no backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
        <span className="rounded-lg border border-white/10 bg-[#16131A]/90 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#F4A6BC]">
          11-Part Procedural Three.js Rig
        </span>
        <span className="rounded-lg border border-white/10 bg-[#16131A]/90 px-2.5 py-1.5 text-[11px] font-medium text-[#D4C9C5]">
          Drag to orbit
        </span>
      </div>

      {/* Bottom quick-launch strip */}
      <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-lg bg-[#16131A]/90 px-2.5 py-1.5 text-[11px] font-medium text-[#A1A1AA]">
          Studio PBR · RoomEnvironment
        </span>
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenLab}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#201D26]/95 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#F4A6BC] hover:text-[#F4A6BC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83762]"
          >
            <Box className="h-3.5 w-3.5" aria-hidden="true" />
            <span>3D Lab</span>
          </button>
          <button
            type="button"
            onClick={onOpenGame}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#C83762] px-3 py-1.5 text-xs font-semibold text-white shadow-[0_8px_20px_-6px_rgba(200,55,98,0.7)] transition-colors hover:bg-[#AD2951] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Play Game</span>
          </button>
        </div>
      </div>
    </div>
  );
}
