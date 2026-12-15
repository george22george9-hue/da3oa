import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { TRANSLATIONS } from '../i18n/translations';
import type { InvitationConfig, InvitationLang } from '../types/invitation';
import {
  THEME_3D_PALETTES,
  createCardFrontTexture,
  createCottonPaperDiffuseTexture,
  createSoftShadowTexture,
  createWaxSealTextures,
} from './proceduralTextures';

export type OpeningPhase =
  | 'idle'
  | 'breaking-seal'
  | 'opening-flap'
  | 'emerging-card'
  | 'zooming'
  | 'opened';

interface EnvelopeSceneProps {
  invitation: InvitationConfig;
  lang: InvitationLang;
  onPhaseChange?: (phase: OpeningPhase) => void;
  onOpenStart?: () => void;
  onSkip: () => void;
  onComplete: () => void;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t));
}

function createRoundedPanelShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function createWaxHalfGeometry(side: 'left' | 'right', radius: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const arcSteps = 18;
  const seamSteps = 9;

  const seamX = (idx: number): number => {
    if (idx === 0 || idx === seamSteps) return 0;
    const t = idx / seamSteps;
    return Math.sin(t * Math.PI * 3.2) * 0.022 + Math.cos(t * Math.PI * 5.1) * 0.011;
  };

  if (side === 'left') {
    for (let i = 0; i <= arcSteps; i++) {
      const a = Math.PI / 2 + (i / arcSteps) * Math.PI;
      const wobble = 1 + 0.06 * Math.sin(a * 5 + 0.7) + 0.035 * Math.cos(a * 8);
      const px = Math.cos(a) * radius * wobble;
      const py = Math.sin(a) * radius * wobble;
      if (i === 0) shape.moveTo(0, py);
      else shape.lineTo(px, py);
    }
    for (let j = seamSteps - 1; j >= 0; j--) {
      const py = -radius + ((seamSteps - j) / seamSteps) * (radius * 2);
      shape.lineTo(seamX(j), py);
    }
  } else {
    for (let i = 0; i <= arcSteps; i++) {
      const a = Math.PI / 2 - (i / arcSteps) * Math.PI;
      const wobble = 1 + 0.06 * Math.sin(a * 5 + 0.7) + 0.035 * Math.cos(a * 8);
      const px = Math.cos(a) * radius * wobble;
      const py = Math.sin(a) * radius * wobble;
      if (i === 0) shape.moveTo(0, py);
      else shape.lineTo(px, py);
    }
    for (let j = seamSteps - 1; j >= 0; j--) {
      const py = -radius + ((seamSteps - j) / seamSteps) * (radius * 2);
      shape.lineTo(seamX(j), py);
    }
  }

  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.034,
    bevelEnabled: true,
    bevelSegments: 1,
    steps: 1,
    curveSegments: 6,
    bevelSize: 0.016,
    bevelThickness: 0.014,
  });
}

export function EnvelopeScene({
  invitation,
  lang,
  onPhaseChange,
  onOpenStart,
  onSkip,
  onComplete,
}: EnvelopeSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<OpeningPhase>('idle');
  const openStartRef = useRef<number | null>(null);
  const triggerOpenRef = useRef<(() => void) | null>(null);
  const onPhaseChangeRef = useRef(onPhaseChange);
  const onOpenStartRef = useRef(onOpenStart);
  const onSkipRef = useRef(onSkip);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onPhaseChangeRef.current = onPhaseChange;
    onOpenStartRef.current = onOpenStart;
    onSkipRef.current = onSkip;
    onCompleteRef.current = onComplete;
  }, [onPhaseChange, onOpenStart, onSkip, onComplete]);

  const strings = TRANSLATIONS[lang];
  const coupleDisplay =
    lang === 'ar'
      ? `${invitation.groomAr} و ${invitation.brideAr}`
      : `${invitation.groomEn.charAt(0).toUpperCase() + invitation.groomEn.slice(1).toLowerCase()} & ${invitation.brideEn.charAt(0).toUpperCase() + invitation.brideEn.slice(1).toLowerCase()}`;

  const [phase, setPhase] = useState<OpeningPhase>('idle');
  const [sceneReady, setSceneReady] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);
  const [veilOpacity, setVeilOpacity] = useState(0);

  const updatePhase = (next: OpeningPhase) => {
    if (phaseRef.current !== next) {
      phaseRef.current = next;
      setPhase(next);
      onPhaseChangeRef.current?.(next);
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      queueMicrotask(() => {
        setWebglFallback(true);
        setSceneReady(true);
      });
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobile = width < 768;

    // Cap DPR cleanly on phones so mid-range mobile GPUs stay locked at 60fps
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    const theme = invitation.theme || 'ivory-gold';
    const theme3D = THEME_3D_PALETTES[theme] || THEME_3D_PALETTES['ivory-gold'];

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(theme3D.bgHex);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 35);
    const computeBaseZ = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      return Math.max(5.95, 6.25 / Math.max(0.38, aspect));
    };
    let baseCamZ = computeBaseZ(width, height);
    camera.position.set(0, 0.08, baseCamZ);
    camera.lookAt(0, -0.02, 0);

    // Lightweight Warm Studio Lighting
    const ambientLight = new THREE.AmbientLight('#FFFBF4', 1.55);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight('#FFFDF9', '#DFD0BC', 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF5E4', 1.35);
    keyLight.position.set(2.8, 4.2, 4.8);
    scene.add(keyLight);

    // Pre-baked soft studio drop shadow plane (1 quad = zero shadow map pass overhead)
    const shadowTex = createSoftShadowTexture();
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.65, 3.35), shadowPlaneMat);
    shadowPlane.position.set(-0.14, -0.24, -0.35);
    scene.add(shadowPlane);

    // Lightweight Materials
    const paperDiffuse = createCottonPaperDiffuseTexture(theme);
    const waxTex = createWaxSealTextures(invitation.monogram, invitation.sealTone);
    const formattedDate = new Date(invitation.eventDateIso).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const cardTex = createCardFrontTexture({
      groom: invitation.groomEn,
      bride: invitation.brideEn,
      blessingAr: invitation.heroBlessingAr,
      metaLine: `${formattedDate}  •  ${invitation.venueNameEn}`,
      theme,
    });

    const paperMaterial = new THREE.MeshLambertMaterial({
      map: paperDiffuse,
      color: theme3D.paperTint,
    });

    const innerPaperMaterial = new THREE.MeshLambertMaterial({
      map: paperDiffuse,
      color: theme3D.innerHex,
    });

    const goldFoilMaterial = new THREE.MeshStandardMaterial({
      color: theme3D.foilHex,
      roughness: 0.3,
      metalness: 0.78,
    });

    const waxTint =
      invitation.sealTone === 'muted-burgundy'
        ? '#D9B6B9'
        : invitation.sealTone === 'emerald-sage'
          ? '#BDD0C0'
          : '#F5E4C3';

    const waxMaterial = new THREE.MeshStandardMaterial({
      map: waxTex.diffuseMap,
      bumpMap: waxTex.bumpMap,
      bumpScale: 0.016,
      color: waxTint,
      roughness: 0.3,
      metalness: 0.45,
      transparent: true,
      opacity: 1,
    });

    const waxCrestMaterial = new THREE.MeshStandardMaterial({
      map: waxTex.diffuseMap,
      bumpMap: waxTex.bumpMap,
      bumpScale: 0.024,
      color: '#FFFFFF',
      roughness: 0.24,
      metalness: 0.55,
      transparent: true,
      opacity: 1,
    });

    const stageGroup = new THREE.Group();
    stageGroup.position.set(0, -0.08, 0);
    stageGroup.rotation.set(-0.08, 0.02, 0);
    scene.add(stageGroup);

    const envelopeGroup = new THREE.Group();
    stageGroup.add(envelopeGroup);

    const envW = 3.2;
    const envH = 2.18;

    // 1. Back Panel
    const backShape = createRoundedPanelShape(envW, envH, 0.05);
    const backGeo = new THREE.ExtrudeGeometry(backShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelSize: 0.008,
      bevelThickness: 0.008,
      bevelSegments: 1,
      curveSegments: 4,
    });
    const backMesh = new THREE.Mesh(backGeo, paperMaterial);
    backMesh.position.z = -0.032;
    envelopeGroup.add(backMesh);

    const linerGeo = new THREE.PlaneGeometry(envW - 0.14, envH - 0.12);
    const linerMesh = new THREE.Mesh(linerGeo, innerPaperMaterial);
    linerMesh.position.set(0, 0, -0.006);
    envelopeGroup.add(linerMesh);

    // 2. Invitation Card inside pocket
    const cardGroup = new THREE.Group();
    cardGroup.position.set(0, -0.02, 0.014);
    stageGroup.add(cardGroup);

    const cardGeo = new THREE.BoxGeometry(2.94, 2.02, 0.026);
    const cardEdgeMat = new THREE.MeshLambertMaterial({ color: '#D8C39A' });
    const cardFrontMat = new THREE.MeshLambertMaterial({ map: cardTex });
    const cardMesh = new THREE.Mesh(cardGeo, [
      cardEdgeMat,
      cardEdgeMat,
      cardEdgeMat,
      cardEdgeMat,
      cardFrontMat,
      paperMaterial,
    ]);
    cardGroup.add(cardMesh);

    // 3. Envelope Pocket Front (Left, Right, Bottom folded flaps)
    const sideLeftShape = new THREE.Shape();
    sideLeftShape.moveTo(-envW / 2, -envH / 2);
    sideLeftShape.lineTo(-envW / 2, envH / 2 - 0.04);
    sideLeftShape.lineTo(0.08, -0.04);
    sideLeftShape.closePath();

    const sideLeftMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(sideLeftShape, {
        depth: 0.012,
        bevelEnabled: true,
        bevelSize: 0.005,
        bevelThickness: 0.005,
        bevelSegments: 1,
      }),
      paperMaterial
    );
    sideLeftMesh.position.z = 0.032;
    envelopeGroup.add(sideLeftMesh);

    const sideRightShape = new THREE.Shape();
    sideRightShape.moveTo(envW / 2, -envH / 2);
    sideRightShape.lineTo(envW / 2, envH / 2 - 0.04);
    sideRightShape.lineTo(-0.08, -0.04);
    sideRightShape.closePath();

    const sideRightMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(sideRightShape, {
        depth: 0.012,
        bevelEnabled: true,
        bevelSize: 0.005,
        bevelThickness: 0.005,
        bevelSegments: 1,
      }),
      paperMaterial
    );
    sideRightMesh.position.z = 0.036;
    envelopeGroup.add(sideRightMesh);

    const bottomShape = new THREE.Shape();
    bottomShape.moveTo(-envW / 2, -envH / 2);
    bottomShape.lineTo(envW / 2, -envH / 2);
    bottomShape.lineTo(0.28, 0.06);
    bottomShape.quadraticCurveTo(0, 0.14, -0.28, 0.06);
    bottomShape.closePath();

    const bottomMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(bottomShape, {
        depth: 0.014,
        bevelEnabled: true,
        bevelSize: 0.006,
        bevelThickness: 0.006,
        bevelSegments: 1,
        curveSegments: 5,
      }),
      paperMaterial
    );
    bottomMesh.position.z = 0.046;
    envelopeGroup.add(bottomMesh);

    const bottomTrimCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-envW / 2 + 0.06, -envH / 2 + 0.04, 0.067),
      new THREE.Vector3(-0.27, 0.06, 0.067),
      new THREE.Vector3(0, 0.105, 0.067),
      new THREE.Vector3(0.27, 0.06, 0.067),
      new THREE.Vector3(envW / 2 - 0.06, -envH / 2 + 0.04, 0.067),
    ]);
    envelopeGroup.add(
      new THREE.Mesh(new THREE.TubeGeometry(bottomTrimCurve, 18, 0.0045, 5, false), goldFoilMaterial)
    );

    // 4. Hinged Top Flap
    const flapPivot = new THREE.Group();
    flapPivot.position.set(0, envH / 2, 0.066);
    envelopeGroup.add(flapPivot);

    const flapH = 1.24;
    const flapShape = new THREE.Shape();
    flapShape.moveTo(-envW / 2 + 0.04, -0.015);
    flapShape.lineTo(envW / 2 - 0.04, -0.015);
    flapShape.lineTo(0.18, -flapH + 0.12);
    flapShape.quadraticCurveTo(0, -flapH - 0.04, -0.18, -flapH + 0.12);
    flapShape.closePath();

    flapPivot.add(
      new THREE.Mesh(
        new THREE.ExtrudeGeometry(flapShape, {
          depth: 0.013,
          bevelEnabled: true,
          bevelSize: 0.006,
          bevelThickness: 0.006,
          bevelSegments: 1,
          curveSegments: 5,
        }),
        paperMaterial
      )
    );

    const flapUnderShape = new THREE.Shape();
    flapUnderShape.moveTo(-envW / 2 + 0.1, -0.03);
    flapUnderShape.lineTo(envW / 2 - 0.1, -0.03);
    flapUnderShape.lineTo(0.14, -flapH + 0.16);
    flapUnderShape.quadraticCurveTo(0, -flapH + 0.04, -0.14, -flapH + 0.16);
    flapUnderShape.closePath();
    const flapUnderMesh = new THREE.Mesh(new THREE.ShapeGeometry(flapUnderShape, 5), innerPaperMaterial);
    flapUnderMesh.position.z = -0.007;
    flapUnderMesh.rotation.y = Math.PI;
    flapPivot.add(flapUnderMesh);

    const flapTrimCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-envW / 2 + 0.05, -0.02, 0.021),
      new THREE.Vector3(-0.18, -flapH + 0.125, 0.021),
      new THREE.Vector3(0, -flapH + 0.02, 0.021),
      new THREE.Vector3(0.18, -flapH + 0.125, 0.021),
      new THREE.Vector3(envW / 2 - 0.05, -0.02, 0.021),
    ]);
    flapPivot.add(
      new THREE.Mesh(new THREE.TubeGeometry(flapTrimCurve, 20, 0.0055, 5, false), goldFoilMaterial)
    );

    // 5. Fracturable 3D Wax Seal ("A & M")
    const sealGroup = new THREE.Group();
    sealGroup.position.set(0, envH / 2 - flapH + 0.08, 0.095);
    envelopeGroup.add(sealGroup);

    const sealRadius = 0.255;
    const leftSealGroup = new THREE.Group();
    const rightSealGroup = new THREE.Group();

    leftSealGroup.add(new THREE.Mesh(createWaxHalfGeometry('left', sealRadius), waxMaterial));
    rightSealGroup.add(new THREE.Mesh(createWaxHalfGeometry('right', sealRadius), waxMaterial));

    const leftCrestMesh = new THREE.Mesh(
      new THREE.CircleGeometry(sealRadius * 0.78, 22, Math.PI / 2, Math.PI),
      waxCrestMaterial
    );
    leftCrestMesh.position.z = 0.05;
    leftSealGroup.add(leftCrestMesh);

    const rightCrestMesh = new THREE.Mesh(
      new THREE.CircleGeometry(sealRadius * 0.78, 22, -Math.PI / 2, Math.PI),
      waxCrestMaterial
    );
    rightCrestMesh.position.z = 0.05;
    rightSealGroup.add(rightCrestMesh);

    sealGroup.add(leftSealGroup);
    sealGroup.add(rightSealGroup);

    // 6. Lightweight Gold dust particles
    const moteCount = 12;
    const moteGeo = new THREE.SphereGeometry(0.012, 6, 6);
    const moteMat = new THREE.MeshBasicMaterial({
      color: '#DFC180',
      transparent: true,
      opacity: 0,
    });
    const motes: Array<{ mesh: THREE.Mesh; vx: number; vy: number; vz: number }> = [];
    for (let i = 0; i < moteCount; i++) {
      const mesh = new THREE.Mesh(moteGeo, moteMat);
      const angle = (i / moteCount) * Math.PI * 2 + (i % 3) * 0.2;
      const speed = 0.45 + (i % 4) * 0.16;
      mesh.position.copy(sealGroup.position);
      mesh.position.z += 0.05;
      envelopeGroup.add(mesh);
      motes.push({
        mesh,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + 0.18,
        vz: 0.25 + (i % 3) * 0.14,
      });
    }

    // 7. Gentle peripheral botanical olive sprigs
    const botanicalMat = new THREE.MeshBasicMaterial({
      color: theme3D.botanicalHex,
      side: THREE.DoubleSide,
    });
    const stemMat = new THREE.MeshBasicMaterial({ color: theme3D.stemHex });
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.085, 0.2, 0, 0.44);
    leafShape.quadraticCurveTo(-0.085, 0.2, 0, 0);
    const leafGeo = new THREE.ShapeGeometry(leafShape, 5);

    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08, -0.25, 0),
      new THREE.Vector3(0.02, 0.18, 0.02),
      new THREE.Vector3(0.14, 0.62, 0),
    ]);
    const stemGeo = new THREE.TubeGeometry(stemCurve, 12, 0.008, 4, false);

    const botanicalClusterLeft = new THREE.Group();
    botanicalClusterLeft.position.set(-1.95, -0.78, -0.22);
    botanicalClusterLeft.add(new THREE.Mesh(stemGeo, stemMat));

    const botanicalClusterRight = new THREE.Group();
    botanicalClusterRight.position.set(1.95, 0.58, -0.24);
    const rightStem = new THREE.Mesh(stemGeo, stemMat);
    rightStem.rotation.z = Math.PI;
    botanicalClusterRight.add(rightStem);

    for (const spec of [
      { pos: [-0.02, -0.05, 0], rot: [0.1, 0.2, 0.62], scale: 0.95 },
      { pos: [0.02, 0.16, 0.02], rot: [-0.08, 0.15, -0.52], scale: 0.88 },
      { pos: [0.08, 0.36, 0.01], rot: [0.1, -0.1, 0.48], scale: 0.8 },
      { pos: [0.13, 0.56, 0], rot: [0.05, 0.1, -0.25], scale: 0.72 },
    ]) {
      const l1 = new THREE.Mesh(leafGeo, botanicalMat);
      l1.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      l1.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
      l1.scale.setScalar(spec.scale);
      botanicalClusterLeft.add(l1);

      const l2 = new THREE.Mesh(leafGeo, botanicalMat);
      l2.position.set(-spec.pos[0], -spec.pos[1], spec.pos[2]);
      l2.rotation.set(spec.rot[0], -spec.rot[1], spec.rot[2] + Math.PI);
      l2.scale.setScalar(spec.scale * 0.94);
      botanicalClusterRight.add(l2);
    }
    scene.add(botanicalClusterLeft);
    scene.add(botanicalClusterRight);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      baseCamZ = computeBaseZ(w, h);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    triggerOpenRef.current = () => {
      if (phaseRef.current !== 'idle') return;
      openStartRef.current = performance.now();
      updatePhase('breaking-seal');
    };

    let rafId = 0;
    const startClock = performance.now();
    let completed = false;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return; // pause rendering in background tabs
      const elapsed = (now - startClock) * 0.001;

      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      botanicalClusterLeft.rotation.z = Math.sin(elapsed * 0.65) * 0.04;
      botanicalClusterRight.rotation.z = Math.cos(elapsed * 0.55) * 0.04;

      if (phaseRef.current === 'idle') {
        const floatY = Math.sin(elapsed * 1.15) * 0.028;
        stageGroup.position.y = -0.08 + floatY;
        stageGroup.rotation.x = -0.07 + Math.sin(elapsed * 0.7) * 0.016 + pointer.y * 0.03;
        stageGroup.rotation.y = 0.02 + Math.cos(elapsed * 0.55) * 0.022 + pointer.x * 0.048;

        shadowPlane.position.y = -0.24 + floatY * 0.5;
        camera.position.x = Math.sin(elapsed * 0.32) * 0.06;
        camera.position.y = 0.08 + Math.cos(elapsed * 0.28) * 0.03;
        camera.position.z = baseCamZ;
        camera.lookAt(0, -0.04, 0);
      } else if (openStartRef.current !== null) {
        const t = (now - openStartRef.current) * 0.001;

        if (t < 0.75) {
          updatePhase('breaking-seal');
        } else if (t < 1.5) {
          updatePhase('opening-flap');
        } else if (t < 2.55) {
          updatePhase('emerging-card');
        } else if (t < 3.55) {
          updatePhase('zooming');
        }

        const pressP = clamp01(t / 0.16);
        const splitP = easeOutCubic(clamp01((t - 0.18) / 0.7));

        if (t <= 0.18) {
          sealGroup.position.z = 0.095 - Math.sin(pressP * Math.PI) * 0.018;
          sealGroup.scale.setScalar(1 - Math.sin(pressP * Math.PI) * 0.04);
        } else {
          sealGroup.position.z = 0.095 + splitP * 0.18;
          leftSealGroup.position.x = -splitP * 0.42;
          leftSealGroup.position.y = -splitP * 0.08;
          leftSealGroup.rotation.z = splitP * 0.36;
          leftSealGroup.rotation.y = -splitP * 0.28;

          rightSealGroup.position.x = splitP * 0.42;
          rightSealGroup.position.y = -splitP * 0.08;
          rightSealGroup.rotation.z = -splitP * 0.36;
          rightSealGroup.rotation.y = splitP * 0.28;

          const sealOpacity = 1 - easeInOutCubic(clamp01((t - 0.36) / 0.52));
          waxMaterial.opacity = sealOpacity;
          waxCrestMaterial.opacity = sealOpacity;
          sealGroup.visible = sealOpacity > 0.01;

          const moteLife = clamp01((t - 0.2) / 0.85);
          moteMat.opacity = Math.sin(moteLife * Math.PI) * 0.78;
          for (const m of motes) {
            m.mesh.position.set(
              sealGroup.position.x + m.vx * moteLife,
              sealGroup.position.y + m.vy * moteLife - moteLife * moteLife * 0.25,
              sealGroup.position.z + m.vz * moteLife
            );
            m.mesh.scale.setScalar(1 - moteLife * 0.65);
          }
        }

        const flapP = easeInOutCubic(clamp01((t - 0.58) / 0.96));
        flapPivot.rotation.x = -flapP * Math.PI * 0.92;
        flapPivot.position.z = 0.066 - flapP * 0.115;

        const riseP = easeOutQuart(clamp01((t - 1.28) / 0.92));
        const presentP = easeInOutCubic(clamp01((t - 1.85) / 0.85));

        const cardY = riseP * 2.28 - presentP * 1.98;
        const cardZ = 0.018 + clamp01((t - 1.4) / 0.5) * 0.45 + presentP * 0.35;
        cardGroup.position.set(0, cardY, cardZ);
        cardGroup.rotation.x = Math.sin(riseP * Math.PI) * -0.06 + presentP * 0.06;

        const envDropP = easeInOutCubic(clamp01((t - 1.55) / 1.15));
        envelopeGroup.position.y = -envDropP * 1.48;
        envelopeGroup.position.z = -envDropP * 0.45;
        envelopeGroup.rotation.x = envDropP * 0.28;

        shadowPlane.position.y = -0.24 - envDropP * 1.48;
        shadowPlaneMat.opacity = 0.78 * (1 - envDropP);

        stageGroup.rotation.x = -0.07 * (1 - presentP);
        stageGroup.rotation.y = 0.02 * (1 - presentP);
        stageGroup.position.y = -0.08 * (1 - presentP);

        const zoomP = easeInOutCubic(clamp01((t - 2.45) / 1.05));
        const targetZoomZ = Math.max(2.35, 3.1 / Math.max(0.42, camera.aspect));
        camera.position.x = 0;
        camera.position.y = 0.08 + presentP * 0.16;
        camera.position.z = baseCamZ - zoomP * (baseCamZ - targetZoomZ);
        camera.lookAt(0, presentP * 0.25, 0);

        const dissolveP = easeInOutCubic(clamp01((t - 2.85) / 0.65));
        setVeilOpacity(dissolveP);

        if (t >= 3.55 && !completed) {
          completed = true;
          updatePhase('opened');
          onCompleteRef.current();
        }
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);
    requestAnimationFrame(() => setSceneReady(true));

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      paperDiffuse.dispose();
      shadowTex.dispose();
      waxTex.diffuseMap.dispose();
      waxTex.bumpMap.dispose();
      cardTex.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [
    invitation.brideEn,
    invitation.eventDateIso,
    invitation.groomEn,
    invitation.heroBlessingAr,
    invitation.monogram,
    invitation.sealTone,
    invitation.theme,
    invitation.venueNameEn,
  ]);

  const handleTapToOpen = () => {
    onOpenStartRef.current?.();
    if (webglFallback) {
      updatePhase('opened');
      onCompleteRef.current();
      return;
    }
    triggerOpenRef.current?.();
  };

  const isIdle = phase === 'idle';

  return (
    <section
      aria-label="3D Wedding Invitation Envelope"
      onClick={isIdle ? handleTapToOpen : undefined}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 30,
        backgroundColor: 'var(--ivory)',
        cursor: isIdle ? 'pointer' : 'default',
        opacity: sceneReady ? 1 : 0,
        transition: 'opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      <div
        ref={containerRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
        }}
      />

      {webglFallback && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 'min(340px, 84vw)',
              aspectRatio: '1.46',
              background: 'linear-gradient(145deg, #FBF7F0, #EAE0CE)',
              border: '1px solid rgba(198,167,105,0.55)',
              boxShadow: '0 28px 60px -18px rgba(44,34,30,0.22)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 35%, #DFC388, #A8843F)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FAF7F2',
                fontSize: '1.05rem',
                letterSpacing: '0.08em',
                boxShadow: '0 8px 18px rgba(44,34,30,0.25)',
              }}
            >
              {invitation.monogram}
            </div>
          </div>
        </div>
      )}

      {/* Top-right Skip button */}
      {isIdle && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenStartRef.current?.();
            onSkipRef.current();
          }}
          style={{
            position: 'absolute',
            top: 'max(1.1rem, env(safe-area-inset-top))',
            right: 'clamp(1rem, 3vw, 2rem)',
            zIndex: 5,
            minHeight: 38,
            padding: '0.4rem 0.9rem',
            borderRadius: '999px',
            border: '1px solid rgba(198, 167, 105, 0.48)',
            background: 'var(--surface-pill)',
            color: 'var(--brown-muted)',
            fontFamily: 'var(--font-sans)',
            fontSize: '0.62rem',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            cursor: 'pointer',
          }}
        >
          {strings.skip}
        </button>
      )}

      <div
        style={{
          position: 'absolute',
          top: 'clamp(1.6rem, 6vh, 4rem)',
          left: 0,
          right: 0,
          paddingInline: '1.5rem',
          textAlign: 'center',
          pointerEvents: 'none',
          opacity: isIdle ? 1 : 0,
          transform: isIdle ? 'translateY(0)' : 'translateY(-14px)',
          transition: 'opacity 0.6s ease, transform 0.6s ease',
        }}
      >
        <p
          className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
          style={{
            margin: 0,
            fontSize: lang === 'ar' ? '1.05rem' : 'clamp(0.62rem, 1.8vw, 0.74rem)',
            color: 'var(--brown-muted)',
          }}
        >
          {strings.envelopeTop}
        </p>

        <h1
          className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
          style={{
            margin: '0.5rem 0 0.35rem',
            fontSize: 'clamp(1.85rem, 5.5vw, 3.1rem)',
            fontWeight: 400,
            letterSpacing: lang === 'ar' ? '0' : '0.1em',
            color: 'var(--brown)',
            lineHeight: 1.15,
          }}
        >
          {coupleDisplay}
        </h1>

        <p
          className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
          style={{
            margin: 0,
            fontSize: 'clamp(0.95rem, 2.5vw, 1.18rem)',
            fontStyle: lang === 'ar' ? 'normal' : 'italic',
            color: 'var(--brown-soft)',
            letterSpacing: lang === 'ar' ? '0' : '0.02em',
          }}
        >
          {strings.envelopeSubtitle}
        </p>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 'clamp(1.8rem, 6.5vh, 4.2rem)',
          left: 0,
          right: 0,
          paddingInline: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.5rem',
          opacity: isIdle ? 1 : 0,
          transform: isIdle ? 'translateY(0)' : 'translateY(14px)',
          transition: 'opacity 0.5s ease, transform 0.5s ease',
          pointerEvents: isIdle ? 'auto' : 'none',
        }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleTapToOpen();
          }}
          className="animate-soft-pulse"
          style={{
            background: 'var(--surface-pill)',
            border: '1px solid rgba(198, 167, 105, 0.65)',
            borderRadius: '999px',
            padding: '0.78rem 1.85rem',
            minHeight: 46,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.75rem',
            boxShadow: '0 10px 26px -10px rgba(44, 34, 30, 0.18)',
          }}
        >
          <span
            className="font-micro"
            style={{
              fontSize: '0.68rem',
              fontWeight: 500,
              color: 'var(--brown)',
            }}
          >
            Tap to open
          </span>
          <span style={{ color: 'var(--gold)', fontSize: '0.75rem' }}>•</span>
          <span
            className="font-arabic"
            style={{
              fontSize: '1.05rem',
              color: 'var(--brown-soft)',
              lineHeight: 1,
            }}
          >
            اضغط لفتح الدعوة
          </span>
        </button>
      </div>

      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          backgroundColor: 'var(--ivory)',
          opacity: veilOpacity,
        }}
      />
    </section>
  );
}
