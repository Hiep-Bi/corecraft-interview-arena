import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Compass, Eye, Orbit, RotateCcw } from 'lucide-react';
import type {
  LabEdge,
  LabNode,
  LabNodeType,
  SimulationSummary,
} from '../utils/trafficSimulator';
import { useLang } from '../i18n/LanguageContext';

const CANVAS_W = 860;
const CANVAS_H = 440;
const WORLD_W = 28;
const WORLD_D = 14.5;

type CameraPreset = 'isometric' | 'hero' | 'top';

interface TrafficLab3DProps {
  nodes: LabNode[];
  edges: LabEdge[];
  sim: SimulationSummary;
  selectedNodeId: string | null;
  connectMode: boolean;
  connectFromId: string | null;
  isAnimating: boolean;
  onSelectNode: (id: string | null) => void;
  onConnectClick: (nodeId: string) => void;
  onMoveNode: (nodeId: string, x: number, y: number) => void;
  onDeleteEdge: (edgeId: string) => void;
  onDropCatalogItem: (type: LabNodeType, x: number, y: number) => void;
  onWebGLUnavailable?: () => void;
}

const TYPE_HEX: Record<LabNodeType, number> = {
  users: 0x38bdf8,
  cdn: 0x34d399,
  waf: 0xfb7185,
  lb: 0xfbbf24,
  app: 0x22d3ee,
  cache: 0x10b981,
  queue: 0xa78bfa,
  db: 0xf59e0b,
  'shard-db': 0xc084fc,
  gpu: 0xf43f5e,
};

const STATUS_HEX: Record<'idle' | 'healthy' | 'warning' | 'overloaded', number> = {
  idle: 0x64748b,
  healthy: 0x10b981,
  warning: 0xf59e0b,
  overloaded: 0xf43f5e,
};

function canvasToWorld(x: number, y: number): { wx: number; wz: number } {
  return {
    wx: (x / CANVAS_W - 0.5) * WORLD_W,
    wz: (y / CANVAS_H - 0.5) * WORLD_D,
  };
}

function worldToCanvas(wx: number, wz: number): { x: number; y: number } {
  const rawX = (wx / WORLD_W + 0.5) * CANVAS_W;
  const rawY = (wz / WORLD_D + 0.5) * CANVAS_H;
  return {
    x: Math.max(68, Math.min(CANVAS_W - 68, Math.round(rawX / 10) * 10)),
    y: Math.max(52, Math.min(CANVAS_H - 52, Math.round(rawY / 10) * 10)),
  };
}

function formatQps(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`;
  return String(n);
}

interface NodeVisual {
  group: THREE.Group;
  ringMat: THREE.MeshBasicMaterial;
  selectRing: THREE.Mesh;
  pulseRing: THREE.Mesh;
  pulseMat: THREE.MeshBasicMaterial;
  spinners: THREE.Object3D[];
  bobbers: THREE.Object3D[];
  labelHeight: number;
  status: 'idle' | 'healthy' | 'warning' | 'overloaded';
  replicas: number;
  type: LabNodeType;
  hitMesh: THREE.Mesh;
}

interface EdgeVisual {
  group: THREE.Group;
  curve: THREE.QuadraticBezierCurve3;
  midPoint: THREE.Vector3;
  packets: { mesh: THREE.Mesh; t: number; speed: number }[];
  isHot: boolean;
  flow: number;
}

interface DropSpark {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  origin: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
}

function disposeObject(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
  });
}

function buildNodeVisual(
  node: LabNode,
  status: 'idle' | 'healthy' | 'warning' | 'overloaded',
  isSelected: boolean,
  isConnectSrc: boolean
): NodeVisual {
  const group = new THREE.Group();
  group.userData.nodeId = node.id;

  const accentColor = TYPE_HEX[node.type];
  const statusColor = node.type === 'users' ? 0x38bdf8 : STATUS_HEX[status];
  const spinners: THREE.Object3D[] = [];
  const bobbers: THREE.Object3D[] = [];

  // Dark metallic beveled pedestal
  const baseGeo = new THREE.CylinderGeometry(1.18, 1.32, 0.24, 6);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.72,
    roughness: 0.28,
  });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = 0.12;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // Glowing status halo on pedestal
  const ringGeo = new THREE.RingGeometry(1.18, 1.36, 32);
  const ringMat = new THREE.MeshBasicMaterial({
    color: statusColor,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: status === 'overloaded' ? 0.95 : 0.78,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.y = 0.255;
  group.add(ringMesh);

  // Selection / Connect-source outer ring
  const selGeo = new THREE.RingGeometry(1.44, 1.58, 36);
  const selMat = new THREE.MeshBasicMaterial({
    color: isConnectSrc ? 0xfbbf24 : 0x38bdf8,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: isSelected || isConnectSrc ? 0.95 : 0,
  });
  const selectRing = new THREE.Mesh(selGeo, selMat);
  selectRing.rotation.x = -Math.PI / 2;
  selectRing.position.y = 0.04;
  group.add(selectRing);

  // Overload expanding alert shockwave ring
  const pulseGeo = new THREE.RingGeometry(1.25, 1.42, 32);
  const pulseMat = new THREE.MeshBasicMaterial({
    color: 0xf43f5e,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0,
  });
  const pulseRing = new THREE.Mesh(pulseGeo, pulseMat);
  pulseRing.rotation.x = -Math.PI / 2;
  pulseRing.position.y = 0.06;
  group.add(pulseRing);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x162238,
    metalness: 0.65,
    roughness: 0.28,
    emissive: new THREE.Color(status === 'overloaded' ? 0xf43f5e : accentColor),
    emissiveIntensity: status === 'overloaded' ? 0.28 : 0.1,
  });

  const glowMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: new THREE.Color(status === 'overloaded' ? 0xf43f5e : accentColor),
    emissiveIntensity: status === 'overloaded' ? 1.1 : 0.65,
    metalness: 0.3,
    roughness: 0.2,
  });

  let labelHeight = 2.45;

  if (node.type === 'users') {
    // Holographic traffic globe + orbiting rings
    const globe = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 1), glowMat);
    globe.position.y = 1.25;
    globe.castShadow = true;
    const wire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.86, 1),
      new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        wireframe: true,
        transparent: true,
        opacity: 0.45,
      })
    );
    wire.position.y = 1.25;
    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(1.06, 0.035, 10, 36),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
    );
    orbit.position.y = 1.25;
    orbit.rotation.x = Math.PI / 3;
    group.add(globe, wire, orbit);
    spinners.push(globe, wire, orbit);
    bobbers.push(globe, wire);
    labelHeight = 2.65;
  } else if (node.type === 'cdn') {
    // Edge PoP Hex Tower + Glowing Dish + Edge Halo
    const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.62, 1.55, 6), bodyMat);
    pylon.position.y = 1.02;
    pylon.castShadow = true;
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.06, 10, 28), glowMat);
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 1.82;
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), glowMat);
    beacon.position.y = 2.1;
    group.add(pylon, crown, beacon);
    spinners.push(crown, beacon);
    bobbers.push(beacon);
    labelHeight = 2.75;
  } else if (node.type === 'waf') {
    // Translucent Energy Shield Dome + Defense Core
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 0.72, 8), bodyMat);
    turret.position.y = 0.6;
    turret.castShadow = true;
    const shieldMat = new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      emissive: new THREE.Color(0xf43f5e),
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.32,
      wireframe: false,
      roughness: 0.15,
      metalness: 0.2,
    });
    const dome = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), shieldMat);
    dome.position.y = 1.1;
    const shieldWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.98, 1),
      new THREE.MeshBasicMaterial({
        color: 0xfda4af,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      })
    );
    shieldWire.position.y = 1.1;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.06, 0.04, 10, 32),
      glowMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.9;
    group.add(turret, dome, shieldWire, ring);
    spinners.push(shieldWire, ring);
    labelHeight = 2.65;
  } else if (node.type === 'lb') {
    // Octahedral Router Core + Dual Gyroscope Rings
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), glowMat);
    core.position.y = 1.25;
    core.castShadow = true;
    const gyro1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.045, 10, 36),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85 })
    );
    gyro1.position.y = 1.25;
    gyro1.rotation.x = Math.PI / 2.6;
    const gyro2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.76, 0.035, 10, 32),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 })
    );
    gyro2.position.y = 1.25;
    gyro2.rotation.y = Math.PI / 3;
    group.add(core, gyro1, gyro2);
    spinners.push(core, gyro1, gyro2);
    bobbers.push(core);
    labelHeight = 2.65;
  } else if (node.type === 'app') {
    // Dynamic 3D Blade Server Rack(s) scaling visually with Replicas (1..16)!
    const count = Math.max(1, Math.min(16, node.replicas));
    const twin = count > 6;
    const leftCount = twin ? Math.ceil(count / 2) : count;
    const rightCount = twin ? Math.floor(count / 2) : 0;

    const buildRack = (blades: number, offsetX: number, scaleW: number) => {
      const rackH = 0.35 + blades * 0.25;
      const chassis = new THREE.Mesh(
        new THREE.BoxGeometry(1.15 * scaleW, rackH, 0.95 * scaleW),
        bodyMat
      );
      chassis.position.set(offsetX, 0.24 + rackH / 2, 0);
      chassis.castShadow = true;
      chassis.receiveShadow = true;
      group.add(chassis);

      for (let i = 0; i < blades; i++) {
        const led = new THREE.Mesh(
          new THREE.BoxGeometry(0.88 * scaleW, 0.07, 0.06),
          glowMat
        );
        led.position.set(offsetX, 0.42 + i * 0.25, 0.49 * scaleW);
        group.add(led);
      }
      return 0.24 + rackH;
    };

    if (twin) {
      const h1 = buildRack(leftCount, -0.52, 0.78);
      const h2 = buildRack(rightCount, 0.52, 0.78);
      labelHeight = Math.max(h1, h2) + 0.85;
    } else {
      const h = buildRack(leftCount, 0, 1.0);
      labelHeight = h + 0.85;
    }
  } else if (node.type === 'cache') {
    // Floating Crystalline Redis / Semantic Cache Memory Stack
    const rings = Math.min(4, Math.max(2, Math.ceil(node.replicas / 2) + 1));
    for (let i = 0; i < rings; i++) {
      const slab = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68 - i * 0.05, 0.68 - i * 0.05, 0.24, 6),
        i % 2 === 0 ? bodyMat : glowMat
      );
      slab.position.y = 0.52 + i * 0.36;
      slab.castShadow = true;
      group.add(slab);
      bobbers.push(slab);
    }
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.04, 10, 32),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.85 })
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 1.05;
    group.add(halo);
    spinners.push(halo);
    labelHeight = 0.52 + rings * 0.36 + 0.75;
  } else if (node.type === 'queue') {
    // Horizontal Partitioned Kafka Pipe + Moving Message Blocks
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 1.75, 16),
      new THREE.MeshStandardMaterial({
        color: 0x4c1d95,
        emissive: new THREE.Color(0x7c3aed),
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.48,
        roughness: 0.2,
      })
    );
    tube.rotation.z = Math.PI / 2;
    tube.position.y = 0.95;
    group.add(tube);

    const capL = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.05, 10, 24), glowMat);
    capL.rotation.y = Math.PI / 2;
    capL.position.set(-0.88, 0.95, 0);
    const capR = capL.clone();
    capR.position.set(0.88, 0.95, 0);
    group.add(capL, capR);

    for (let i = 0; i < 3; i++) {
      const msg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), glowMat);
      msg.position.set(-0.5 + i * 0.5, 0.95, 0);
      group.add(msg);
      spinners.push(msg);
    }
    labelHeight = 2.2;
  } else if (node.type === 'db') {
    // Classic 3-Tier Metallic SQL Database Cylinders with Glowing Platter Seams
    const tiers = 3;
    for (let i = 0; i < tiers; i++) {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.36, 24), bodyMat);
      disc.position.y = 0.48 + i * 0.48;
      disc.castShadow = true;
      group.add(disc);

      const seam = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.045, 8, 28), glowMat);
      seam.rotation.x = Math.PI / 2;
      seam.position.y = 0.68 + i * 0.48;
      group.add(seam);
    }
    labelHeight = 2.45;
  } else if (node.type === 'shard-db') {
    // Synchronized Cluster of Sharded Cylinders scaling with Replicas!
    const shardCount = Math.max(2, Math.min(7, node.replicas));
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.35, 16), glowMat);
    core.position.y = 0.92;
    group.add(core);
    const radius = 0.76;
    for (let i = 0; i < shardCount; i++) {
      const a = (i / shardCount) * Math.PI * 2;
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.95, 14), bodyMat);
      cyl.position.set(Math.cos(a) * radius, 0.72, Math.sin(a) * radius);
      cyl.castShadow = true;
      const cap = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.03, 8, 18), glowMat);
      cap.rotation.x = Math.PI / 2;
      cap.position.set(Math.cos(a) * radius, 1.18, Math.sin(a) * radius);
      group.add(cyl, cap);
    }
    labelHeight = 2.35;
  } else if (node.type === 'gpu') {
    // Liquid-Cooled H100 Tensor GPU Rack with Glowing Heatsink Bars & Fan Rings
    const units = Math.max(1, Math.min(8, node.replicas));
    const rackH = 0.9 + Math.min(4, Math.ceil(units / 2)) * 0.35;
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.42, rackH, 1.08), bodyMat);
    box.position.y = 0.24 + rackH / 2;
    box.castShadow = true;
    group.add(box);

    // Dual spinning cooling fan rings on front face
    for (const fx of [-0.36, 0.36]) {
      const fan = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 16), glowMat);
      fan.position.set(fx, 0.24 + rackH * 0.5, 0.56);
      group.add(fan);
      spinners.push(fan);
    }
    // Glowing top tensor bars
    for (let i = 0; i < Math.min(6, units); i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.88), glowMat);
      bar.position.set(-0.5 + i * 0.2, 0.24 + rackH + 0.12, 0);
      group.add(bar);
    }
    labelHeight = 0.24 + rackH + 0.95;
  }

  // Invisible generous hit-cylinder for effortless 3D click & drag raycasting
  const hitMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.38, 1.38, Math.max(2.1, labelHeight - 0.15), 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = Math.max(1.05, (labelHeight - 0.15) / 2);
  hitMesh.userData.nodeId = node.id;
  group.add(hitMesh);

  const { wx, wz } = canvasToWorld(node.x, node.y);
  group.position.set(wx, 0, wz);

  return {
    group,
    ringMat,
    selectRing,
    pulseRing,
    pulseMat,
    spinners,
    bobbers,
    labelHeight,
    status,
    replicas: node.replicas,
    type: node.type,
    hitMesh,
  };
}

export const TrafficLab3D: React.FC<TrafficLab3DProps> = ({
  nodes,
  edges,
  sim,
  selectedNodeId,
  connectMode,
  connectFromId,
  isAnimating,
  onSelectNode,
  onConnectClick,
  onMoveNode,
  onDeleteEdge,
  onDropCatalogItem,
  onWebGLUnavailable,
}) => {
  const { pick } = useLang();
  const mountRef = useRef<HTMLDivElement>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('isometric');
  const [autoOrbit, setAutoOrbit] = useState<boolean>(false);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  // Refs for latest props inside Three.js event handlers & rAF loop
  const propsRef = useRef({
    nodes,
    edges,
    sim,
    selectedNodeId,
    connectMode,
    connectFromId,
    isAnimating,
    autoOrbit,
    onSelectNode,
    onConnectClick,
    onMoveNode,
    onDropCatalogItem,
  });
  propsRef.current = {
    nodes,
    edges,
    sim,
    selectedNodeId,
    connectMode,
    connectFromId,
    isAnimating,
    autoOrbit,
    onSelectNode,
    onConnectClick,
    onMoveNode,
    onDropCatalogItem,
  };

  // DOM refs for projected 60fps HUD pills (zero React re-renders per frame!)
  const nodeLabelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const edgeLabelRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Three.js scene state ref
  const threeRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    nodeMap: Map<string, NodeVisual>;
    edgeGroup: THREE.Group;
    edgeVisuals: Map<string, EdgeVisual>;
    sparkGroup: THREE.Group;
    sparks: DropSpark[];
    floorPlane: THREE.Plane;
    raycaster: THREE.Raycaster;
    camSpherical: { theta: number; phi: number; radius: number };
    camTargetSpherical: { theta: number; phi: number; radius: number };
    lookAt: THREE.Vector3;
    targetLookAt: THREE.Vector3;
  } | null>(null);

  // Apply camera preset
  const applyPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    const st = threeRef.current;
    if (!st) return;
    st.targetLookAt.set(0, 0.5, 0);
    if (preset === 'isometric') {
      st.camTargetSpherical = { theta: 0.42, phi: 0.92, radius: 24.5 };
    } else if (preset === 'hero') {
      st.camTargetSpherical = { theta: -0.42, phi: 1.12, radius: 24.5 };
    } else if (preset === 'top') {
      st.camTargetSpherical = { theta: 0.0, phi: 0.22, radius: 26.5 };
    }
  };

  // Initialize Three.js WebGL scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebGLUnavailable?.();
      return;
    }

    const width = container.clientWidth || 860;
    const height = container.clientHeight || 500;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050b16);
    scene.fog = new THREE.FogExp2(0x050b16, 0.0155);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 140);

    // 3-Point Datacenter Lighting
    const hemi = new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 0.85);
    scene.add(hemi);

    const dirLight = new THREE.DirectionalLight(0xe0f2fe, 1.35);
    dirLight.position.set(14, 24, 16);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 65;
    dirLight.shadow.camera.left = -20;
    dirLight.shadow.camera.right = 20;
    dirLight.shadow.camera.top = 16;
    dirLight.shadow.camera.bottom = -16;
    scene.add(dirLight);

    const rimCyan = new THREE.PointLight(0x22d3ee, 18, 45);
    rimCyan.position.set(-16, 8, -10);
    scene.add(rimCyan);

    const rimViolet = new THREE.PointLight(0x8b5cf6, 15, 45);
    rimViolet.position.set(16, 7, -11);
    scene.add(rimViolet);

    // Cyber-Datacenter Floor Slab
    const floorGeo = new THREE.BoxGeometry(WORLD_W + 5, 0.4, WORLD_D + 5);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x081020,
      metalness: 0.65,
      roughness: 0.38,
    });
    const floorSlab = new THREE.Mesh(floorGeo, floorMat);
    floorSlab.position.y = -0.22;
    floorSlab.receiveShadow = true;
    scene.add(floorSlab);

    // Glowing floor border
    const borderEdges = new THREE.EdgesGeometry(
      new THREE.BoxGeometry(WORLD_W + 5.05, 0.42, WORLD_D + 5.05)
    );
    const borderLine = new THREE.LineSegments(
      borderEdges,
      new THREE.LineBasicMaterial({
        color: 0x1e3a5f,
        transparent: true,
        opacity: 0.85,
      })
    );
    borderLine.position.y = -0.22;
    scene.add(borderLine);

    // Dual-layer Architectural Grid
    const grid = new THREE.GridHelper(36, 36, 0x1e3a5f, 0x0f1d35);
    grid.position.y = 0.005;
    scene.add(grid);

    // Subtle ambient floating data motes
    const starCount = 120;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 42;
      starPositions[i * 3 + 1] = 1.5 + Math.random() * 14;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 28;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.12,
      transparent: true,
      opacity: 0.38,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    const edgeGroup = new THREE.Group();
    scene.add(edgeGroup);
    const sparkGroup = new THREE.Group();
    scene.add(sparkGroup);

    const state = {
      scene,
      camera,
      renderer,
      nodeMap: new Map<string, NodeVisual>(),
      edgeGroup,
      edgeVisuals: new Map<string, EdgeVisual>(),
      sparkGroup,
      sparks: [] as DropSpark[],
      floorPlane: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
      raycaster: new THREE.Raycaster(),
      camSpherical: { theta: 0.42, phi: 0.92, radius: 24.5 },
      camTargetSpherical: { theta: 0.42, phi: 0.92, radius: 24.5 },
      lookAt: new THREE.Vector3(0, 0.5, 0),
      targetLookAt: new THREE.Vector3(0, 0.5, 0),
    };
    threeRef.current = state;

    // Pointer Interaction State (Orbit / Pan / Node Drag / Click)
    let mode: 'none' | 'orbit' | 'pan' | 'drag-node' = 'none';
    let dragNodeId: string | null = null;
    let dragOffset = new THREE.Vector3();
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let didMove = false;
    const hitPoint = new THREE.Vector3();

    const getNDC = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      return new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
    };

    const pickNodeId = (clientX: number, clientY: number): string | null => {
      const ndc = getNDC(clientX, clientY);
      state.raycaster.setFromCamera(ndc, camera);
      const hitMeshes = Array.from(state.nodeMap.values()).map((nv) => nv.hitMesh);
      const hits = state.raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        return (hits[0].object.userData.nodeId as string) ?? null;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.button !== 2) return;
      downX = lastX = e.clientX;
      downY = lastY = e.clientY;
      didMove = false;

      if (e.button === 2 || e.shiftKey) {
        mode = 'pan';
        renderer.domElement.setPointerCapture(e.pointerId);
        return;
      }

      const hitId = pickNodeId(e.clientX, e.clientY);
      if (hitId) {
        if (propsRef.current.connectMode) {
          propsRef.current.onConnectClick(hitId);
          return;
        }
        propsRef.current.onSelectNode(hitId);
        mode = 'drag-node';
        dragNodeId = hitId;
        const ndc = getNDC(e.clientX, e.clientY);
        state.raycaster.setFromCamera(ndc, camera);
        if (state.raycaster.ray.intersectPlane(state.floorPlane, hitPoint)) {
          const nv = state.nodeMap.get(hitId);
          if (nv) {
            dragOffset.set(nv.group.position.x - hitPoint.x, 0, nv.group.position.z - hitPoint.z);
          }
        }
        renderer.domElement.setPointerCapture(e.pointerId);
      } else {
        mode = 'orbit';
        renderer.domElement.setPointerCapture(e.pointerId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 4) {
        didMove = true;
      }
      lastX = e.clientX;
      lastY = e.clientY;

      if (mode === 'orbit') {
        state.camTargetSpherical.theta -= dx * 0.0075;
        state.camTargetSpherical.phi = Math.max(
          0.18,
          Math.min(1.44, state.camTargetSpherical.phi - dy * 0.0065)
        );
      } else if (mode === 'pan') {
        const panSpeed = state.camTargetSpherical.radius * 0.0014;
        const sinT = Math.sin(state.camSpherical.theta);
        const cosT = Math.cos(state.camSpherical.theta);
        state.targetLookAt.x -= (dx * cosT + dy * sinT) * panSpeed;
        state.targetLookAt.z -= (-dx * sinT + dy * cosT) * panSpeed;
        state.targetLookAt.x = Math.max(-14, Math.min(14, state.targetLookAt.x));
        state.targetLookAt.z = Math.max(-9, Math.min(9, state.targetLookAt.z));
      } else if (mode === 'drag-node' && dragNodeId) {
        const ndc = getNDC(e.clientX, e.clientY);
        state.raycaster.setFromCamera(ndc, camera);
        if (state.raycaster.ray.intersectPlane(state.floorPlane, hitPoint)) {
          const { x, y } = worldToCanvas(hitPoint.x + dragOffset.x, hitPoint.z + dragOffset.z);
          propsRef.current.onMoveNode(dragNodeId, x, y);
        }
      } else {
        const hoverId = pickNodeId(e.clientX, e.clientY);
        setHoveredNodeId((prev) => (prev === hoverId ? prev : hoverId));
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (mode === 'orbit' && !didMove && !propsRef.current.connectMode) {
        propsRef.current.onSelectNode(null);
      }
      mode = 'none';
      dragNodeId = null;
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      state.camTargetSpherical.radius = Math.max(
        11,
        Math.min(44, state.camTargetSpherical.radius + e.deltaY * 0.015)
      );
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
    renderer.domElement.addEventListener('contextmenu', onContextMenu);

    // ResizeObserver for crisp responsive viewport
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(320, entry.contentRect.width);
      const h = Math.max(360, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    // 60fps Animation Loop
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    const projVec = new THREE.Vector3();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const cur = propsRef.current;
      if (cur.isAnimating) {
        elapsed += dt;
      }

      if (cur.autoOrbit && mode === 'none') {
        state.camTargetSpherical.theta += dt * 0.24;
      }

      // Damped spherical camera interpolation
      const damp = 1 - Math.exp(-9 * dt);
      state.camSpherical.theta +=
        (state.camTargetSpherical.theta - state.camSpherical.theta) * damp;
      state.camSpherical.phi +=
        (state.camTargetSpherical.phi - state.camSpherical.phi) * damp;
      state.camSpherical.radius +=
        (state.camTargetSpherical.radius - state.camSpherical.radius) * damp;
      state.lookAt.lerp(state.targetLookAt, damp);

      const { theta, phi, radius } = state.camSpherical;
      camera.position.set(
        state.lookAt.x + radius * Math.sin(phi) * Math.sin(theta),
        state.lookAt.y + radius * Math.cos(phi),
        state.lookAt.z + radius * Math.sin(phi) * Math.cos(theta)
      );
      camera.lookAt(state.lookAt);

      // Gentle ambient stars rotation
      stars.rotation.y = elapsed * 0.03;

      // Animate nodes (spinners, bobbers, thermal overload pulse & sparks)
      state.nodeMap.forEach((nv, nodeId) => {
        if (cur.isAnimating) {
          for (const sp of nv.spinners) {
            sp.rotation.y += dt * (nv.status === 'overloaded' ? 2.4 : 1.1);
            sp.rotation.z += dt * 0.45;
          }
          for (let bi = 0; bi < nv.bobbers.length; bi++) {
            const b = nv.bobbers[bi];
            b.position.y += Math.sin(elapsed * 2.6 + bi * 0.7) * dt * 0.08;
          }
        }

        if (nv.status === 'overloaded') {
          const cycle = (elapsed * 1.4) % 1;
          nv.pulseRing.scale.setScalar(1 + cycle * 1.1);
          nv.pulseMat.opacity = (1 - cycle) * 0.75;
          // Emit occasional red dropped-packet sparks
          if (cur.isAnimating && state.sparks.length < 40 && Math.random() < dt * 7) {
            const spMat = new THREE.MeshBasicMaterial({
              color: 0xfb7185,
              transparent: true,
              opacity: 0.95,
            });
            const spMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), spMat);
            const origin = new THREE.Vector3(
              nv.group.position.x + (Math.random() - 0.5) * 0.8,
              nv.labelHeight - 0.5,
              nv.group.position.z + (Math.random() - 0.5) * 0.8
            );
            spMesh.position.copy(origin);
            state.sparkGroup.add(spMesh);
            state.sparks.push({
              mesh: spMesh,
              mat: spMat,
              origin,
              vel: new THREE.Vector3(
                (Math.random() - 0.5) * 1.6,
                1.6 + Math.random() * 1.2,
                (Math.random() - 0.5) * 1.6
              ),
              life: 1.0,
            });
          }
        } else {
          nv.pulseMat.opacity = 0;
        }

        // Project 3D floating HUD label position
        const labelEl = nodeLabelRefs.current[nodeId];
        if (labelEl) {
          projVec.set(nv.group.position.x, nv.labelHeight, nv.group.position.z);
          projVec.project(camera);
          const cw = renderer.domElement.clientWidth;
          const ch = renderer.domElement.clientHeight;
          if (projVec.z < 1) {
            const sx = (projVec.x * 0.5 + 0.5) * cw;
            const sy = (-projVec.y * 0.5 + 0.5) * ch;
            labelEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
            labelEl.style.opacity = '1';
          } else {
            labelEl.style.opacity = '0';
          }
        }
      });

      // Animate glowing 3D traffic packets along curved fiber-optic arches
      state.edgeVisuals.forEach((ev, edgeId) => {
        if (cur.isAnimating && ev.flow > 0) {
          for (const pkt of ev.packets) {
            pkt.t = (pkt.t + dt * pkt.speed) % 1;
            ev.curve.getPoint(pkt.t, pkt.mesh.position);
          }
        }
        const edgeEl = edgeLabelRefs.current[edgeId];
        if (edgeEl) {
          projVec.copy(ev.midPoint);
          projVec.project(camera);
          const cw = renderer.domElement.clientWidth;
          const ch = renderer.domElement.clientHeight;
          if (projVec.z < 1) {
            const sx = (projVec.x * 0.5 + 0.5) * cw;
            const sy = (-projVec.y * 0.5 + 0.5) * ch;
            edgeEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
            edgeEl.style.opacity = '1';
          } else {
            edgeEl.style.opacity = '0';
          }
        }
      });

      // Animate overload sparks
      for (let i = state.sparks.length - 1; i >= 0; i--) {
        const sp = state.sparks[i];
        sp.life -= dt * 1.15;
        if (sp.life <= 0) {
          state.sparkGroup.remove(sp.mesh);
          sp.mesh.geometry.dispose();
          sp.mat.dispose();
          state.sparks.splice(i, 1);
        } else {
          sp.mesh.position.addScaledVector(sp.vel, dt);
          sp.vel.y -= dt * 2.2;
          sp.mat.opacity = sp.life;
          sp.mesh.scale.setScalar(0.5 + sp.life * 0.6);
        }
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('contextmenu', onContextMenu);

      state.nodeMap.forEach((nv) => disposeObject(nv.group));
      state.nodeMap.clear();
      disposeObject(state.edgeGroup);
      disposeObject(state.sparkGroup);
      disposeObject(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      threeRef.current = null;
    };
  }, []);

  // Sync 3D Node Models whenever nodes / sim / selection / connectFromId change
  useEffect(() => {
    const st = threeRef.current;
    if (!st) return;

    const currentIds = new Set(nodes.map((n) => n.id));
    // Remove deleted nodes
    for (const [id, nv] of st.nodeMap.entries()) {
      if (!currentIds.has(id)) {
        st.scene.remove(nv.group);
        disposeObject(nv.group);
        st.nodeMap.delete(id);
      }
    }

    // Add or update nodes
    for (const node of nodes) {
      const status = sim.nodeMetrics[node.id]?.status ?? 'idle';
      const isSelected = node.id === selectedNodeId;
      const isConnectSrc = node.id === connectFromId;
      const existing = st.nodeMap.get(node.id);

      const needsRebuild =
        !existing ||
        existing.type !== node.type ||
        existing.replicas !== node.replicas ||
        existing.status !== status;

      if (needsRebuild) {
        if (existing) {
          st.scene.remove(existing.group);
          disposeObject(existing.group);
        }
        const nv = buildNodeVisual(node, status, isSelected, isConnectSrc);
        st.scene.add(nv.group);
        st.nodeMap.set(node.id, nv);
      } else {
        const { wx, wz } = canvasToWorld(node.x, node.y);
        existing.group.position.set(wx, 0, wz);
        const selMat = existing.selectRing.material as THREE.MeshBasicMaterial;
        selMat.color.setHex(isConnectSrc ? 0xfbbf24 : 0x38bdf8);
        selMat.opacity = isSelected || isConnectSrc ? 0.95 : 0;
      }
    }
  }, [nodes, sim, selectedNodeId, connectFromId]);

  // Sync 3D Curved Fiber-Optic Pipes & Traffic Packet Streams
  useEffect(() => {
    const st = threeRef.current;
    if (!st) return;

    // Clear previous edges cleanly
    while (st.edgeGroup.children.length > 0) {
      const child = st.edgeGroup.children[0];
      st.edgeGroup.remove(child);
      disposeObject(child);
    }
    st.edgeVisuals.clear();

    const nodeById = new Map(nodes.map((n) => [n.id, n]));

    for (const edge of edges) {
      const fromNode = nodeById.get(edge.from);
      const toNode = nodeById.get(edge.to);
      if (!fromNode || !toNode) continue;

      const p1 = canvasToWorld(fromNode.x, fromNode.y);
      const p2 = canvasToWorld(toNode.x, toNode.y);
      const start = new THREE.Vector3(p1.wx, 0.52, p1.wz);
      const end = new THREE.Vector3(p2.wx, 0.52, p2.wz);
      const dist = start.distanceTo(end);
      const archH = Math.min(3.4, Math.max(1.1, dist * 0.24));
      const control = new THREE.Vector3(
        (start.x + end.x) / 2,
        archH,
        (start.z + end.z) / 2
      );
      const curve = new THREE.QuadraticBezierCurve3(start, control, end);
      const midPoint = curve.getPoint(0.5);

      const flow = sim.edgeFlows[edge.id] ?? 0;
      const toStatus = sim.nodeMetrics[toNode.id]?.status;
      const isHot = toStatus === 'overloaded';
      const pipeColor = isHot ? 0xf43f5e : flow > 0 ? 0x38bdf8 : 0x334155;
      const radius = flow > 25000 ? 0.11 : flow > 5000 ? 0.08 : 0.055;

      const group = new THREE.Group();
      const tubeGeo = new THREE.TubeGeometry(curve, 28, radius, 8, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: pipeColor,
        emissive: new THREE.Color(pipeColor),
        emissiveIntensity: flow > 0 ? (isHot ? 0.75 : 0.45) : 0.08,
        transparent: true,
        opacity: flow > 0 ? 0.72 : 0.4,
        roughness: 0.25,
      });
      group.add(new THREE.Mesh(tubeGeo, tubeMat));

      // Glowing 3D data packets racing along the fiber arch
      const packets: { mesh: THREE.Mesh; t: number; speed: number }[] = [];
      if (flow > 0) {
        const pktCount = Math.min(10, Math.max(3, Math.round(Math.log10(flow + 10) * 2.2)));
        const pktSpeed = Math.min(0.85, 0.28 + Math.log10(flow + 10) * 0.11);
        const pktColor = isHot ? 0xfda4af : 0x7dd3fc;
        for (let i = 0; i < pktCount; i++) {
          const pktMesh = new THREE.Mesh(
            new THREE.SphereGeometry(isHot ? 0.16 : 0.14, 10, 10),
            new THREE.MeshBasicMaterial({ color: pktColor })
          );
          const t0 = i / pktCount;
          curve.getPoint(t0, pktMesh.position);
          group.add(pktMesh);
          packets.push({ mesh: pktMesh, t: t0, speed: pktSpeed });
        }
      }

      st.edgeGroup.add(group);
      st.edgeVisuals.set(edge.id, { group, curve, midPoint, packets, isHot, flow });
    }
  }, [nodes, edges, sim]);

  // Drag-and-drop from left palette directly onto the 3D datacenter floor!
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/x-corecraft-node') as LabNodeType;
    const st = threeRef.current;
    if (!type || !st) return;

    const rect = st.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    st.raycaster.setFromCamera(ndc, st.camera);
    const pt = new THREE.Vector3();
    if (st.raycaster.ray.intersectPlane(st.floorPlane, pt)) {
      const { x, y } = worldToCanvas(pt.x, pt.z);
      onDropCatalogItem(type, x, y);
    } else {
      onDropCatalogItem(type, 430, 220);
    }
  };

  return (
    <div
      className={`lab-3d-stage ${connectMode ? 'is-connect-mode' : ''} ${
        hoveredNodeId ? 'is-hover-node' : ''
      }`}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* WebGL Canvas Mount */}
      <div ref={mountRef} className="lab-3d-canvas-mount" />

      {/* Top Guide Pill */}
      <div className="canvas-guide-pill lab-3d-guide">
        {connectMode
          ? connectFromId
            ? pick(
                '🔗 3D Nối dây: Bấm cụm Server ĐÍCH để nối cáp quang (bấm lại nguồn để hủy)',
                '🔗 3D Connect: Click TARGET 3D rack to connect fiber (click source to cancel)'
              )
            : pick(
                '🔗 3D Nối dây: Bấm cụm NGUỒN → ĐÍCH • Bấm nhãn QPS trên ống để cắt cáp',
                '🔗 3D Connect: Click SOURCE → TARGET rack • Click a pipe badge to cut'
              )
          : pick(
              '🧊 Kéo nền để xoay 360° • Cuộn để Zoom • Kéo trực tiếp cụm Server 3D để di chuyển • Thả linh kiện từ cột trái vào sàn 3D!',
              '🧊 Drag floor to orbit 360° • Scroll to zoom • Drag 3D racks directly • Drop components from the left palette onto the 3D floor!'
            )}
      </div>

      {/* Camera Presets Bar (Bottom-Left) */}
      <div className="lab-3d-cam-bar">
        <button
          type="button"
          className={cameraPreset === 'isometric' ? 'is-active' : ''}
          onClick={() => applyPreset('isometric')}
        >
          <Compass size={12} /> {pick('Isometric', 'Isometric')}
        </button>
        <button
          type="button"
          className={cameraPreset === 'hero' ? 'is-active' : ''}
          onClick={() => applyPreset('hero')}
        >
          <Eye size={12} /> {pick('Góc thấp 3D', 'Low Hero')}
        </button>
        <button
          type="button"
          className={cameraPreset === 'top' ? 'is-active' : ''}
          onClick={() => applyPreset('top')}
        >
          {pick('Nhìn từ trên', 'Top-Down')}
        </button>
        <button
          type="button"
          className={autoOrbit ? 'is-active' : ''}
          onClick={() => setAutoOrbit((v) => !v)}
        >
          <Orbit size={12} /> {pick('Xoay tự động', 'Auto-Orbit')}
        </button>
        <button
          type="button"
          onClick={() => {
            setAutoOrbit(false);
            applyPreset('isometric');
          }}
          title={pick('Đưa góc nhìn về mặc định', 'Reset 3D camera')}
        >
          <RotateCcw size={12} />
        </button>
      </div>

      {/* Projected 3D HUD Layer (Floating Node Telemetry Pills + Clickable Edge Cut Badges) */}
      <div className="lab-3d-hud-layer">
        {nodes.map((node) => {
          const metric = sim.nodeMetrics[node.id];
          const util = metric?.utilizationPct ?? 0;
          const status = metric?.status ?? 'idle';
          const isSelected = node.id === selectedNodeId;
          const isConnectSrc = node.id === connectFromId;

          return (
            <div
              key={`lbl-${node.id}`}
              ref={(el) => {
                nodeLabelRefs.current[node.id] = el;
              }}
              className={`lab-3d-node-pill status-${status} ${isSelected ? 'is-selected' : ''} ${
                isConnectSrc ? 'is-connect-src' : ''
              }`}
              onClick={(e) => {
                e.stopPropagation();
                if (connectMode) {
                  onConnectClick(node.id);
                } else {
                  onSelectNode(node.id);
                }
              }}
            >
              <div className="l3d-pill-top">
                <span className="l3d-pill-name">{node.label}</span>
                {node.type !== 'users' && (
                  <span className="l3d-pill-rep">×{node.replicas}</span>
                )}
              </div>
              {node.type !== 'users' ? (
                <div className="l3d-pill-bot">
                  <div className="l3d-mini-bar">
                    <div
                      className={`fill-${status}`}
                      style={{ width: `${Math.min(100, util)}%` }}
                    />
                  </div>
                  <strong className={`stat-${status}`}>{util}%</strong>
                </div>
              ) : (
                <div className="l3d-pill-bot">
                  <span className="text-cyan">
                    {formatQps(metric?.incomingQps ?? 0)} QPS
                  </span>
                </div>
              )}
            </div>
          );
        })}

        {edges.map((edge) => {
          const flow = sim.edgeFlows[edge.id] ?? 0;
          const toStatus = sim.nodeMetrics[edge.to]?.status;
          const isHot = toStatus === 'overloaded';
          return (
            <button
              key={`el3d-${edge.id}`}
              ref={(el) => {
                edgeLabelRefs.current[edge.id] = el;
              }}
              type="button"
              className={`lab-edge-pill lab-3d-edge-pill ${isHot ? 'is-hot' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                onDeleteEdge(edge.id);
              }}
              title={pick(
                'Bấm để cắt đường cáp 3D này',
                'Click to cut this 3D fiber link'
              )}
            >
              <span>{formatQps(flow)}/s</span>
              <span className="edge-del-x">×</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
