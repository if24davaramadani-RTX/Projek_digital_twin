import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

// ==========================================
// 1. SCENE, ENVIRONMENT & CAMERA
// ==========================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1622);
scene.fog = new THREE.FogExp2(0x0b1622, 0.00105);

const CAMERA_PRESETS = {
  overview: { pos: new THREE.Vector3(72, 46, 86), target: new THREE.Vector3(0, 3, 2) },
  alpha: { pos: new THREE.Vector3(-44, 18, -4), target: new THREE.Vector3(0, 3, -28) },
  beta: { pos: new THREE.Vector3(44, 18, 4), target: new THREE.Vector3(0, 3, 28) },
  dock: { pos: new THREE.Vector3(86, 22, 32), target: new THREE.Vector3(54, 3, 0) },
  control: { pos: new THREE.Vector3(0, 11.5, -24), target: new THREE.Vector3(0, 8.5, -36) },
  yard: { pos: new THREE.Vector3(-94, 34, 60), target: new THREE.Vector3(-42, 3, 16) },
  hall1: { pos: new THREE.Vector3(-44, 18, -4), target: new THREE.Vector3(0, 3, -28) },
  hall2: { pos: new THREE.Vector3(44, 18, 4), target: new THREE.Vector3(0, 3, 28) },
  hall3: { pos: new THREE.Vector3(16, 16, -4), target: new THREE.Vector3(0, 6, -36) },
  skyway: { pos: new THREE.Vector3(0, 13.8, 18), target: new THREE.Vector3(0, 9.8, 0) },
  port: { pos: new THREE.Vector3(92, 24, 22), target: new THREE.Vector3(68, 3, 0) },
  energy: { pos: new THREE.Vector3(-98, 28, 56), target: new THREE.Vector3(-64, 3, 20) },
  plaza: { pos: new THREE.Vector3(0, 18, 96), target: new THREE.Vector3(0, 2, 52) }
};

const CINEMATIC_PRESETS = [
  'overview',
  'hall1',
  'hall2',
  'hall3',
  'skyway',
  'dock',
  'port',
  'energy',
  'control',
  'plaza'
];

const camera = new THREE.PerspectiveCamera(
  48,
  window.innerWidth / window.innerHeight,
  0.2,
  1500
);
camera.fov = window.innerWidth / window.innerHeight < 1.25 ? 58 : 48;
camera.updateProjectionMatrix();
camera.position.copy(CAMERA_PRESETS.overview.pos);

// ==========================================
// 2. RENDERER & IBL
// ==========================================

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

document.body.appendChild(renderer.domElement);

const pmremGenerator = new THREE.PMREMGenerator(renderer);
const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTexture;
scene.environmentIntensity = 0.52;
pmremGenerator.dispose();

// ==========================================
// 3. CAMERA CONTROL
// ==========================================

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(CAMERA_PRESETS.overview.target);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.rotateSpeed = 0.65;
controls.zoomSpeed = 0.8;
controls.panSpeed = 0.7;
controls.maxPolarAngle = Math.PI / 2.03;
controls.minDistance = 6;
controls.maxDistance = 185;

let cameraTween = null;

function flyCameraTo(pos, target) {
  cameraTween = {
    startPos: camera.position.clone(),
    startTarget: controls.target.clone(),
    endPos: pos.clone(),
    endTarget: target.clone(),
    progress: 0
  };
}

// ==========================================
// 4. MATERIALS
// ==========================================

const concrete = new THREE.MeshStandardMaterial({
  color: 0x525c67,
  roughness: 0.92,
  metalness: 0.05
});

const outerYardMat = new THREE.MeshStandardMaterial({
  color: 0x264b2a,
  roughness: 0.94,
  metalness: 0.02
});

const gardenPathMat = new THREE.MeshStandardMaterial({
  color: 0x64748b,
  roughness: 0.85,
  metalness: 0.05
});

const pondWaterMat = new THREE.MeshStandardMaterial({
  color: 0x0e7490,
  emissive: 0x083344,
  emissiveIntensity: 0.45,
  roughness: 0.12,
  metalness: 0.35
});

const warmLampGlowMat = new THREE.MeshStandardMaterial({
  color: 0xfef08a,
  emissive: 0xfbbf24,
  emissiveIntensity: 2.2,
  roughness: 0.2
});

const roadMat = new THREE.MeshStandardMaterial({
  color: 0x0f1722,
  roughness: 0.9
});

const steel = new THREE.MeshStandardMaterial({
  color: 0x33475b,
  metalness: 0.78,
  roughness: 0.36
});

const darkSteel = new THREE.MeshStandardMaterial({
  color: 0x1e293b,
  metalness: 0.72,
  roughness: 0.42
});

const blueSteel = new THREE.MeshStandardMaterial({
  color: 0x165e99,
  metalness: 0.65,
  roughness: 0.38
});

const chilledPipeMat = new THREE.MeshStandardMaterial({
  color: 0x0284c7,
  metalness: 0.55,
  roughness: 0.35
});

const pneumaticPipeMat = new THREE.MeshStandardMaterial({
  color: 0x94a3b8,
  metalness: 0.78,
  roughness: 0.28
});

const powerBusMat = new THREE.MeshStandardMaterial({
  color: 0xf59e0b,
  emissive: 0xf59e0b,
  emissiveIntensity: 0.35,
  metalness: 0.6,
  roughness: 0.35
});

const craneYellow = new THREE.MeshStandardMaterial({
  color: 0xeab308,
  metalness: 0.45,
  roughness: 0.4
});

const glass = new THREE.MeshStandardMaterial({
  color: 0x7dd3fc,
  transparent: true,
  opacity: 0.28,
  metalness: 0.25,
  roughness: 0.12
});

const white = new THREE.MeshStandardMaterial({
  color: 0xdce4eb,
  roughness: 0.4
});

const ledStripMat = new THREE.MeshStandardMaterial({
  color: 0xeef6ff,
  emissive: 0xbae6fd,
  emissiveIntensity: 0.95,
  roughness: 0.2
});

const cyanGlowMat = new THREE.MeshStandardMaterial({
  color: 0x38bdf8,
  emissive: 0x38bdf8,
  emissiveIntensity: 1.4,
  roughness: 0.2
});

const amberBeaconMat = new THREE.MeshStandardMaterial({
  color: 0xf59e0b,
  emissive: 0xf59e0b,
  emissiveIntensity: 1.8,
  roughness: 0.2
});

const floorMark = new THREE.MeshStandardMaterial({
  color: 0xe7b832,
  roughness: 0.6
});

const machinePadMat = new THREE.MeshStandardMaterial({
  color: 0x1c2636,
  roughness: 0.78,
  metalness: 0.2
});

const siloSteel = new THREE.MeshStandardMaterial({
  color: 0x94a3b8,
  metalness: 0.75,
  roughness: 0.3
});

// ==========================================
// 5. HELPER FUNCTIONS
// ==========================================

function box(parent, name, position, size, material, castShadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, name, position, rTop, rBot, height, material, segs = 20) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, height, segs), material);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function createPipeSegment(parent, start, end, radius, material) {
  const a = new THREE.Vector3(...start);
  const b = new THREE.Vector3(...end);
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  if (len < 0.001) return null;

  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 12), material);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function createWallSign(text, subtitle, width, height, position, rotationY = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0b1523';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

  ctx.fillStyle = '#22d3a6';
  ctx.fillRect(42, 48, 22, canvas.height - 96);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 154px "Segoe UI", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(56, 189, 248, 0.7)';
  ctx.shadowBlur = 24;
  ctx.fillText(text, canvas.width / 2 + 12, canvas.height * 0.44);

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 44px "Segoe UI", Arial, sans-serif';
  ctx.fillText(subtitle, canvas.width / 2 + 12, canvas.height * 0.78);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const signGroup = new THREE.Group();
  signGroup.position.set(...position);
  signGroup.rotation.y = rotationY;

  box(signGroup, 'Sign Frame', [0, 0, -0.1], [width + 0.4, height + 0.4, 0.2], darkSteel);

  const faceMat = new THREE.MeshStandardMaterial({
    map: texture,
    emissiveMap: texture,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.55,
    roughness: 0.3,
    metalness: 0.2
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
  face.position.z = 0.02;
  signGroup.add(face);

  scene.add(signGroup);
  return signGroup;
}

// ==========================================
// 6. MEGA-PLANT FLOOR & INDUSTRIAL YARD (110m x 80m)
// ==========================================

const FACTORY_W = 110;
const FACTORY_D = 80;
const FACTORY_H = 16;

// Lush Eco-Park Green Grounds surrounding PT. Ronal Kentung (top at y = -0.23)
box(scene, 'Eco Lawn Grounds', [0, -0.38, 0], [250, 0.3, 200], outerYardMat, false);
box(scene, 'East Logistics Apron', [67, -0.22, 0], [24, 0.05, 58], roadMat, false);
box(scene, 'East Perimeter Road', [82, -0.22, 0], [9, 0.05, 146], roadMat, false);
box(scene, 'South Perimeter Road', [0, -0.22, 69], [174, 0.05, 9], roadMat, false);
box(scene, 'West Utility Apron', [-66, -0.22, 0], [22, 0.05, 76], roadMat, false);

// Front Eco-Plaza & Ornamental Pond (South Side, z = 40..64)
box(scene, 'South Perimeter Walkway', [0, -0.215, 41.8], [116, 0.04, 3.6], gardenPathMat, false);
box(scene, 'Central Eco Promenade', [0, -0.215, 54.0], [7.2, 0.04, 24.5], gardenPathMat, false);
box(scene, 'Pond Stone Rim', [0, -0.21, 53.0], [26.4, 0.08, 8.8], gardenPathMat, false);
box(scene, 'Eco Garden Pond', [0, -0.195, 53.0], [24.8, 0.09, 7.2], pondWaterMat, false);
// Timber footbridge over pond connecting factory entrance to front boulevard
box(scene, 'Pond Bridge Deck', [0, -0.12, 53.0], [4.2, 0.1, 8.2], craneYellow, true);

// Main factory concrete slab (top at y = 0)
box(scene, 'Factory Concrete Floor', [0, -0.2, 0], [FACTORY_W, 0.4, FACTORY_D], concrete, false);

// Central AGV super-aisle & transfer spurs to Line Alpha & Line Beta
box(scene, 'Central AGV Highway', [0, 0.008, 0], [96, 0.015, 6.2], darkSteel, false);
for (const tx of [-41, 0, 41]) {
  box(scene, 'AGV Transfer Dock', [tx, 0.009, 0], [3.4, 0.015, 11.5], darkSteel, false);
}
for (const z of [-3.2, 3.2, -14.5, -23.5, 14.5, 23.5, -33.2, 33.2]) {
  box(scene, 'Aisle Safety Line', [0, 0.014, z], [96, 0.02, 0.12], floorMark, false);
}
for (const x of [-48, -45, -18, 0, 18, 45, 48]) {
  box(scene, 'Cross Corridor Line', [x, 0.014, 0], [0.12, 0.02, 74], floorMark, false);
}

// ==========================================
// 7. 22-MACHINE FLEET CONFIGURATION (5 CONNECTED ZONES)
// ==========================================

const MACHINE_CONFIGS = [
  // Zone A: North CNC Machining Line (z = -28) -> feeds Line Alpha (z = -19)
  { path: '/models/cnc-milling-machine.glb', id: 'MCH-001', name: 'CNC Milling Alpha-1', zone: 'Zone A · North CNC', line: 'alpha', upstream: 'West Silos & HV Bus', downstream: 'Spur A1 → Line Alpha → MCH-020 QC', position: [-36, 0, -28], rotationY: 0, scaleMode: 'footprint', targetSize: 3.4, operatingTemp: 65, powerKw: 18.5, initialStatus: 'RUNNING', padSize: [5.0, 4.8] },
  { path: '/models/cnc-milling-machine.glb', id: 'MCH-002', name: 'CNC Milling Alpha-2', zone: 'Zone A · North CNC', line: 'alpha', upstream: 'West Silos & HV Bus', downstream: 'Spur A2 → Line Alpha → MCH-020 QC', position: [-18, 0, -28], rotationY: 0, scaleMode: 'footprint', targetSize: 3.4, operatingTemp: 67, powerKw: 19.2, initialStatus: 'RUNNING', padSize: [5.0, 4.8] },
  { path: '/models/cnc-milling-machine.glb', id: 'MCH-003', name: 'CNC Milling Alpha-3', zone: 'Zone A · North CNC', line: 'alpha', upstream: 'West Silos & HV Bus', downstream: 'Spur A3 → Line Alpha → MCH-020 QC', position: [0, 0, -28], rotationY: 0, scaleMode: 'footprint', targetSize: 3.4, operatingTemp: 66, powerKw: 18.8, initialStatus: 'RUNNING', padSize: [5.0, 4.8] },
  { path: '/models/cnc-milling-machine.glb', id: 'MCH-004', name: 'CNC Milling Alpha-4', zone: 'Zone A · North CNC', line: 'alpha', upstream: 'West Silos & HV Bus', downstream: 'Spur A4 → Line Alpha → MCH-020 QC', position: [18, 0, -28], rotationY: 0, scaleMode: 'footprint', targetSize: 3.4, operatingTemp: 69, powerKw: 19.0, initialStatus: 'MAINTENANCE', padSize: [5.0, 4.8] },
  { path: '/models/cnc-milling-machine.glb', id: 'MCH-005', name: 'CNC Milling Alpha-5', zone: 'Zone A · North CNC', line: 'alpha', upstream: 'West Silos & HV Bus', downstream: 'Spur A5 → Line Alpha → MCH-020 QC', position: [36, 0, -28], rotationY: 0, scaleMode: 'footprint', targetSize: 3.4, operatingTemp: 64, powerKw: 18.2, initialStatus: 'RUNNING', padSize: [5.0, 4.8] },

  // Zone B: Inner-North Hydraulic Press Line (z = -10) -> feeds Line Alpha (z = -19) via Robot Arms
  { path: '/models/hydraulic-press.glb', id: 'MCH-006', name: 'Hydraulic Press N-1', zone: 'Zone B · North Press', line: 'alpha', upstream: 'Pneumatic Duct & Chiller Loop', downstream: 'Robot Arm B1 → Line Alpha → MCH-020', position: [-27, 0, -10], rotationY: Math.PI, scaleMode: 'height', targetSize: 4.5, operatingTemp: 73, powerKw: 34.0, initialStatus: 'RUNNING', padSize: [4.4, 4.0] },
  { path: '/models/hydraulic-press.glb', id: 'MCH-007', name: 'Hydraulic Press N-2', zone: 'Zone B · North Press', line: 'alpha', upstream: 'Pneumatic Duct & Chiller Loop', downstream: 'Robot Arm B2 → Line Alpha → MCH-020', position: [-9, 0, -10], rotationY: Math.PI, scaleMode: 'height', targetSize: 4.5, operatingTemp: 71, powerKw: 33.2, initialStatus: 'RUNNING', padSize: [4.4, 4.0] },
  { path: '/models/hydraulic-press.glb', id: 'MCH-008', name: 'Hydraulic Press N-3', zone: 'Zone B · North Press', line: 'alpha', upstream: 'Pneumatic Duct & Chiller Loop', downstream: 'Robot Arm B3 → Line Alpha → MCH-020', position: [9, 0, -10], rotationY: Math.PI, scaleMode: 'height', targetSize: 4.5, operatingTemp: 74, powerKw: 34.5, initialStatus: 'STOPPED', padSize: [4.4, 4.0] },
  { path: '/models/hydraulic-press.glb', id: 'MCH-009', name: 'Hydraulic Press N-4', zone: 'Zone B · North Press', line: 'alpha', upstream: 'Pneumatic Duct & Chiller Loop', downstream: 'Robot Arm B4 → Line Alpha → MCH-020', position: [27, 0, -10], rotationY: Math.PI, scaleMode: 'height', targetSize: 4.5, operatingTemp: 72, powerKw: 33.8, initialStatus: 'RUNNING', padSize: [4.4, 4.0] },

  // Zone C: Inner-South CNC Precision Line (z = +10) -> feeds Line Beta (z = +19) via Robot Arms
  { path: '/models/cnc-milling-machine.glb', id: 'MCH-010', name: 'CNC Precision Beta-1', zone: 'Zone C · South CNC', line: 'beta', upstream: 'West Silos & HV Bus', downstream: 'Robot Arm C1 → Line Beta → MCH-021', position: [-27, 0, 10], rotationY: 0, scaleMode: 'footprint', targetSize: 3.4, operatingTemp: 63, powerKw: 17.9, initialStatus: 'RUNNING', padSize: [5.0, 4.8] },
  { path: '/models/cnc-milling-machine.glb', id: 'MCH-011', name: 'CNC Precision Beta-2', zone: 'Zone C · South CNC', line: 'beta', upstream: 'West Silos & HV Bus', downstream: 'Robot Arm C2 → Line Beta → MCH-021', position: [-9, 0, 10], rotationY: 0, scaleMode: 'footprint', targetSize: 3.4, operatingTemp: 66, powerKw: 18.6, initialStatus: 'RUNNING', padSize: [5.0, 4.8] },
  { path: '/models/cnc-milling-machine.glb', id: 'MCH-012', name: 'CNC Precision Beta-3', zone: 'Zone C · South CNC', line: 'beta', upstream: 'West Silos & HV Bus', downstream: 'Robot Arm C3 → Line Beta → MCH-021', position: [9, 0, 10], rotationY: 0, scaleMode: 'footprint', targetSize: 3.4, operatingTemp: 68, powerKw: 19.1, initialStatus: 'RUNNING', padSize: [5.0, 4.8] },
  { path: '/models/cnc-milling-machine.glb', id: 'MCH-013', name: 'CNC Precision Beta-4', zone: 'Zone C · South CNC', line: 'beta', upstream: 'West Silos & HV Bus', downstream: 'Robot Arm C4 → Line Beta → MCH-021', position: [27, 0, 10], rotationY: 0, scaleMode: 'footprint', targetSize: 3.4, operatingTemp: 65, powerKw: 18.4, initialStatus: 'MAINTENANCE', padSize: [5.0, 4.8] },

  // Zone D: South Heavy Stamping Line (z = +28) -> feeds Line Beta (z = +19)
  { path: '/models/hydraulic-press.glb', id: 'MCH-014', name: 'Heavy Press S-1', zone: 'Zone D · South Press', line: 'beta', upstream: 'Pneumatic Duct & Chiller Loop', downstream: 'Spur D1 → Line Beta → MCH-021 QC', position: [-36, 0, 28], rotationY: Math.PI, scaleMode: 'height', targetSize: 4.6, operatingTemp: 75, powerKw: 36.2, initialStatus: 'RUNNING', padSize: [4.4, 4.0] },
  { path: '/models/hydraulic-press.glb', id: 'MCH-015', name: 'Heavy Press S-2', zone: 'Zone D · South Press', line: 'beta', upstream: 'Pneumatic Duct & Chiller Loop', downstream: 'Spur D2 → Line Beta → MCH-021 QC', position: [-18, 0, 28], rotationY: Math.PI, scaleMode: 'height', targetSize: 4.6, operatingTemp: 74, powerKw: 35.8, initialStatus: 'RUNNING', padSize: [4.4, 4.0] },
  { path: '/models/hydraulic-press.glb', id: 'MCH-016', name: 'Heavy Press S-3', zone: 'Zone D · South Press', line: 'beta', upstream: 'Pneumatic Duct & Chiller Loop', downstream: 'Spur D3 → Line Beta → MCH-021 QC', position: [0, 0, 28], rotationY: Math.PI, scaleMode: 'height', targetSize: 4.6, operatingTemp: 76, powerKw: 36.5, initialStatus: 'STOPPED', padSize: [4.4, 4.0] },
  { path: '/models/hydraulic-press.glb', id: 'MCH-017', name: 'Heavy Press S-4', zone: 'Zone D · South Press', line: 'beta', upstream: 'Pneumatic Duct & Chiller Loop', downstream: 'Spur D4 → Line Beta → MCH-021 QC', position: [18, 0, 28], rotationY: Math.PI, scaleMode: 'height', targetSize: 4.6, operatingTemp: 72, powerKw: 35.0, initialStatus: 'RUNNING', padSize: [4.4, 4.0] },
  { path: '/models/hydraulic-press.glb', id: 'MCH-018', name: 'Heavy Press S-5', zone: 'Zone D · South Press', line: 'beta', upstream: 'Pneumatic Duct & Chiller Loop', downstream: 'Spur D5 → Line Beta → MCH-021 QC', position: [36, 0, 28], rotationY: Math.PI, scaleMode: 'height', targetSize: 4.6, operatingTemp: 73, powerKw: 35.4, initialStatus: 'RUNNING', padSize: [4.4, 4.0] },

  // Zone E: Automated QC & Laser Inspection Cells (inline on both conveyor bridges)
  { path: '/models/industrial-machine.glb', id: 'MCH-019', name: 'QC Laser Cell Alpha-In', zone: 'Zone E · QC & Finishing', line: 'alpha', upstream: 'West Racks & AGV Shuttle', downstream: 'Line Alpha Belt → MCH-020 QC', position: [-40.5, 0, -19], rotationY: Math.PI / 2, scaleMode: 'height', targetSize: 3.1, operatingTemp: 58, powerKw: 12.5, initialStatus: 'RUNNING', padSize: [4.2, 4.0] },
  { path: '/models/industrial-machine.glb', id: 'MCH-020', name: 'QC Laser Cell Alpha-Out', zone: 'Zone E · QC & Finishing', line: 'alpha', upstream: 'Line Alpha (Zone A + Zone B)', downstream: 'Packing N & East Truck Dock N', position: [40.5, 0, -19], rotationY: -Math.PI / 2, scaleMode: 'height', targetSize: 3.1, operatingTemp: 59, powerKw: 12.8, initialStatus: 'RUNNING', padSize: [4.2, 4.0] },
  { path: '/models/industrial-machine.glb', id: 'MCH-021', name: 'QC Laser Cell Beta-Out', zone: 'Zone E · QC & Finishing', line: 'beta', upstream: 'Line Beta (Zone C + Zone D)', downstream: 'West Packing & Forklift → Dock S', position: [-40.5, 0, 19], rotationY: Math.PI / 2, scaleMode: 'height', targetSize: 3.1, operatingTemp: 57, powerKw: 12.4, initialStatus: 'RUNNING', padSize: [4.2, 4.0] },
  { path: '/models/industrial-machine.glb', id: 'MCH-022', name: 'QC Laser Cell Beta-In', zone: 'Zone E · QC & Finishing', line: 'beta', upstream: 'East Staging & AGV Shuttle', downstream: 'Line Beta Belt → MCH-021 QC', position: [40.5, 0, 19], rotationY: -Math.PI / 2, scaleMode: 'height', targetSize: 3.1, operatingTemp: 60, powerKw: 12.6, initialStatus: 'RUNNING', padSize: [4.2, 4.0] }
];

for (const cfg of MACHINE_CONFIGS) {
  const [bx, , bz] = cfg.position;
  const [bw, bd] = cfg.padSize;
  box(scene, 'Machine Pad', [bx, 0.01, bz], [bw, 0.02, bd], machinePadMat, false);
  box(scene, 'Pad Border N', [bx, 0.018, bz - bd / 2], [bw + 0.08, 0.02, 0.08], floorMark, false);
  box(scene, 'Pad Border S', [bx, 0.018, bz + bd / 2], [bw + 0.08, 0.02, 0.08], floorMark, false);
  box(scene, 'Pad Border W', [bx - bw / 2, 0.018, bz], [0.08, 0.02, bd], floorMark, false);
  box(scene, 'Pad Border E', [bx + bw / 2, 0.018, bz], [0.08, 0.02, bd], floorMark, false);
}

// ==========================================
// 8. MEGA-BUILDING, WINDOWS, MEZZANINE & DUAL CRANES
// ==========================================

box(scene, 'Back Wall', [0, FACTORY_H / 2, -FACTORY_D / 2], [FACTORY_W, FACTORY_H, 0.5], steel);
box(scene, 'West Wall', [-FACTORY_W / 2, FACTORY_H / 2, 0], [0.5, FACTORY_H, FACTORY_D], steel);
box(scene, 'East Wall North', [FACTORY_W / 2, FACTORY_H / 2, -31.5], [0.5, FACTORY_H, 17], steel);
box(scene, 'East Wall Center', [FACTORY_W / 2, FACTORY_H / 2, 0], [0.5, FACTORY_H, 26], steel);
box(scene, 'East Wall South', [FACTORY_W / 2, FACTORY_H / 2, 31.5], [0.5, FACTORY_H, 17], steel);
box(scene, 'Dock Lintel N', [FACTORY_W / 2, 11.5, -19], [0.55, 9, 10], steel);
box(scene, 'Dock Lintel S', [FACTORY_W / 2, 11.5, 19], [0.55, 9, 10], steel);

for (let x = -45; x <= 45; x += 10) {
  box(scene, 'North Clerestory Window', [x, 12.2, -FACTORY_D / 2 + 0.28], [7.5, 3.2, 0.1], glass, false);
  box(scene, 'North Window Frame', [x, 12.2, -FACTORY_D / 2 + 0.35], [7.7, 0.12, 0.16], white);
}
for (let z = -32; z <= 32; z += 16) {
  box(scene, 'West Window', [-FACTORY_W / 2 + 0.28, 12.2, z], [0.1, 3.2, 9], glass, false);
}

for (let x = -54; x <= 54; x += 13.5) {
  for (const z of [-39.4, 39.4]) {
    box(scene, 'Main Steel Column', [x, FACTORY_H / 2, z], [0.7, FACTORY_H, 0.7], blueSteel);
  }
}
for (let z = -30; z <= 30; z += 15) {
  for (const x of [-54.4, 54.4]) {
    box(scene, 'Side Steel Column', [x, FACTORY_H / 2, z], [0.7, FACTORY_H, 0.7], blueSteel);
  }
}

for (let z = -39.4; z <= 39.4; z += 13.13) {
  box(scene, 'Roof Steel Beam', [0, FACTORY_H, z], [FACTORY_W, 0.65, 0.6], steel);
}
for (let x = -54; x <= 54; x += 13.5) {
  box(scene, 'Roof Cross Beam', [x, FACTORY_H, 0], [0.55, 0.6, FACTORY_D - 0.5], steel);
}

const roofMaterial = new THREE.MeshStandardMaterial({
  color: 0x536579,
  transparent: true,
  opacity: 0.14,
  roughness: 0.6,
  depthWrite: false,
  side: THREE.DoubleSide
});
for (let x = -40.5; x <= 40.5; x += 27) {
  box(scene, 'Transparent Roof Panel', [x, FACTORY_H + 0.4, 0], [26.2, 0.18, FACTORY_D - 1.5], roofMaterial, false);
}

// Elevated Mezzanine Control Room
const mezzanine = new THREE.Group();
mezzanine.position.set(0, 7.6, -36.5);
box(mezzanine, 'Mezzanine Deck', [0, 0, 0], [24, 0.35, 6.2], darkSteel);
box(mezzanine, 'Control Room Glass', [0, 1.8, 2.95], [22, 3.2, 0.12], glass, false);
box(mezzanine, 'Control Room Roof', [0, 3.55, 0], [24, 0.25, 6.4], steel);
box(mezzanine, 'Mezzanine Rail', [0, 0.9, 3.0], [24, 0.1, 0.1], craneYellow);
for (const sx of [-6, 0, 6]) {
  box(mezzanine, 'SCADA Display', [sx, 2.0, -2.5], [4.4, 1.8, 0.15], cyanGlowMat, false);
}
for (const mx of [-11, 0, 11]) {
  box(scene, 'Mezzanine Column', [mx, 3.8, -33.8], [0.45, 7.6, 0.45], blueSteel);
}
scene.add(mezzanine);

createWallSign('PT. RONAL KENTUNG', 'INTEGRATED DIGITAL TWIN PLANT', 20, 3.6, [0, 11.4, -33.15], 0);
createWallSign('PT. RONAL KENTUNG', 'END-TO-END AUTOMATED LOGISTICS', 22, 4.0, [FACTORY_W / 2 + 0.35, 9.2, 0], Math.PI / 2);
createWallSign('PT. RONAL KENTUNG', 'UTILITY & ENERGY GRID', 22, 4.0, [-FACTORY_W / 2 - 0.35, 9.2, 0], -Math.PI / 2);

// Dual Overhead Bridge Cranes
box(scene, 'Crane Rail North-1', [0, 12.6, -38.5], [106, 0.35, 0.4], steel);
box(scene, 'Crane Rail North-2', [0, 12.6, -2.2], [106, 0.35, 0.4], steel);
box(scene, 'Crane Rail South-1', [0, 12.6, 2.2], [106, 0.35, 0.4], steel);
box(scene, 'Crane Rail South-2', [0, 12.6, 38.5], [106, 0.35, 0.4], steel);

function createBridgeCrane(spanZCenter, spanLength) {
  const cg = new THREE.Group();
  cg.position.z = spanZCenter;
  box(cg, 'Crane Girder A', [-0.7, 13.15, 0], [0.65, 0.85, spanLength], craneYellow);
  box(cg, 'Crane Girder B', [0.7, 13.15, 0], [0.65, 0.85, spanLength], craneYellow);
  box(cg, 'Crane Trolley', [0, 13.75, 0], [2.2, 0.55, 2.8], darkSteel);
  box(cg, 'Hoist Cable', [0, 11.9, 0], [0.1, 3.2, 0.1], white);
  box(cg, 'Hook Block', [0, 10.2, 0], [0.65, 0.65, 0.65], craneYellow);
  scene.add(cg);
  return cg;
}

const northCrane = createBridgeCrane(-20.35, 36.8);
const southCrane = createBridgeCrane(20.35, 36.8);

// ==========================================
// 9. CONNECTED OVERHEAD UTILITY, POWER & SILO NETWORK
// ==========================================

const utilityGroup = new THREE.Group();
utilityGroup.name = 'ConnectedUtilityNetwork';

// West Exterior Silos & Substation Transformers
for (let i = 0; i < 3; i++) {
  const sz = -22 + i * 11;
  cylinder(scene, `Industrial Silo ${i + 1}`, [-64, 7.5, sz], 3.2, 3.2, 15, siloSteel, 24);
  cylinder(scene, `Silo Cone ${i + 1}`, [-64, 16.5, sz], 0.4, 3.2, 3.0, blueSteel, 24);
  // Silo overhead feeder pipe entering West Wall into main manifold
  createPipeSegment(utilityGroup, [-61, 6.8, sz], [-52, 6.8, sz], 0.22, pneumaticPipeMat);
}

for (const tz of [15, 27]) {
  box(scene, 'Transformer Unit', [-64, 2.4, tz], [5.5, 4.8, 4.5], darkSteel);
  box(scene, 'Transformer Core', [-64, 5.2, tz], [3.5, 0.8, 3.0], craneYellow);
  // High-voltage busway entering West Wall
  createPipeSegment(utilityGroup, [-61.5, 5.5, tz], [-52, 6.4, tz], 0.2, powerBusMat);
}

// Main West Collector Spine inside West Wall (x = -52)
createPipeSegment(utilityGroup, [-52, 6.8, -28], [-52, 6.8, 28], 0.24, pneumaticPipeMat);
createPipeSegment(utilityGroup, [-52, 6.4, -33], [-52, 6.4, 36], 0.22, powerBusMat);
createPipeSegment(utilityGroup, [-52, 6.0, -33], [-52, 6.0, 36], 0.22, chilledPipeMat);

// Overhead East-West Pipe & Busbar Bridges linking West Utilities across ALL 4 Machine Rows + QC Cells
for (const rz of [-28, -10, 10, 28]) {
  // Pneumatic/Material line + Chilled Water + Power Busway
  createPipeSegment(utilityGroup, [-52, 6.8, rz], [38, 6.8, rz], 0.16, pneumaticPipeMat);
  createPipeSegment(utilityGroup, [-52, 6.0, rz + 0.55], [38, 6.0, rz + 0.55], 0.15, chilledPipeMat);
  createPipeSegment(utilityGroup, [-52, 6.4, rz - 0.55], [41, 6.4, rz - 0.55], 0.14, powerBusMat);

  // Overhead gantry support columns at x = -43, 0, +38 (clear of aisles)
  for (const sx of [-42, -13.5, 13.5, 38]) {
    box(utilityGroup, 'Utility Rack Post', [sx, 3.3, rz - 1.2], [0.16, 6.6, 0.16], steel, false);
  }
}

// Vertical drop conduits down into every single machine!
for (const cfg of MACHINE_CONFIGS) {
  const [mx, , mz] = cfg.position;
  if (Math.abs(mz) === 19) {
    // Zone E QC Cells connect to overhead bridge at z = ±19
    createPipeSegment(utilityGroup, [mx, 6.4, mz < 0 ? -10 : 10], [mx, 6.4, mz], 0.12, powerBusMat);
    createPipeSegment(utilityGroup, [mx, 6.4, mz], [mx, 2.8, mz], 0.09, powerBusMat);
  } else {
    createPipeSegment(utilityGroup, [mx, 6.8, mz], [mx, 3.4, mz], 0.09, pneumaticPipeMat);
    createPipeSegment(utilityGroup, [mx, 6.4, mz - 0.55], [mx, 3.0, mz - 0.55], 0.08, powerBusMat);
    createPipeSegment(utilityGroup, [mx, 6.0, mz + 0.55], [mx, 2.8, mz + 0.55], 0.08, chilledPipeMat);
  }
}

// Overhead SCADA Fiber / Power Trunk into Mezzanine Control Room
createPipeSegment(utilityGroup, [-52, 6.4, -36.5], [0, 8.2, -36.5], 0.15, powerBusMat);
createPipeSegment(utilityGroup, [0, 7.8, -33.5], [0, 6.4, -28], 0.12, cyanGlowMat);

scene.add(utilityGroup);

// ==========================================
// 10. HIGH-BAY INDUSTRIAL LIGHTING
// ==========================================

scene.add(new THREE.HemisphereLight(0xdbeafe, 0x264b2a, 0.95));
scene.add(new THREE.AmbientLight(0xffffff, 0.52));

const mainLight = new THREE.DirectionalLight(0xfefce8, 2.25);
mainLight.position.set(42, 68, 48);
mainLight.castShadow = true;
mainLight.shadow.mapSize.set(2048, 2048);
mainLight.shadow.camera.left = -98;
mainLight.shadow.camera.right = 98;
mainLight.shadow.camera.top = 82;
mainLight.shadow.camera.bottom = -82;
mainLight.shadow.camera.near = 2;
mainLight.shadow.camera.far = 210;
mainLight.shadow.bias = -0.0005;
mainLight.shadow.normalBias = 0.03;
scene.add(mainLight);

const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.8);
fillLight.position.set(-40, 35, -30);
scene.add(fillLight);

for (let x = -40; x <= 40; x += 20) {
  for (let z = -28; z <= 28; z += 14) {
    box(scene, 'High-Bay LED Lamp', [x, FACTORY_H - 0.55, z], [3.6, 0.18, 0.9], ledStripMat, false);
  }
}

// ==========================================
// 11. SIMULATION, PIPELINE & DASHBOARD STATE
// ==========================================

const STATUS_COLORS = {
  RUNNING: 0x22d3a6,
  STOPPED: 0xf87171,
  MAINTENANCE: 0xffb547
};

const thermalGradientCanvas = document.createElement('canvas');
thermalGradientCanvas.width = 128;
thermalGradientCanvas.height = 128;
const thermalGradientContext = thermalGradientCanvas.getContext('2d');
if (!thermalGradientContext) throw new Error('Unable to create thermal map texture.');
const thermalGradient = thermalGradientContext.createRadialGradient(64, 64, 4, 64, 64, 64);
thermalGradient.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
thermalGradient.addColorStop(0.42, 'rgba(255, 255, 255, 0.52)');
thermalGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
thermalGradientContext.fillStyle = thermalGradient;
thermalGradientContext.fillRect(0, 0, 128, 128);

const thermalGradientTexture = new THREE.CanvasTexture(thermalGradientCanvas);
thermalGradientTexture.colorSpace = THREE.SRGBColorSpace;
let thermalViewEnabled = false;

function updateThermalOverlay(machine) {
  const { thermalMesh, temperature } = machine.userData;
  if (!thermalMesh) return;

  const intensity = THREE.MathUtils.clamp((temperature - 25) / 55, 0, 1);
  thermalMesh.material.color.setHSL(0.58 * (1 - intensity), 0.96, 0.54);
  thermalMesh.material.opacity = 0.24 + intensity * 0.42;
  thermalMesh.visible = thermalViewEnabled;
}

const machines = [];
const machineById = new Map();
const products = [];
const feederSpurs = []; // Physical conveyor spurs linking machines <-> main belts
const robotArmRigs = [];
const agvShuttles = [];
const aerialCouriers = [];
const forklifts = [];
const actors = [];
const hvacMixers = [];
const flowLinks = []; // Interactive 3D pipeline curves + traveling pulses
const swayingFoliage = []; // Gentle outdoor wind sway for trees & palms

const flowLinksGroup = new THREE.Group();
flowLinksGroup.name = 'ProcessFlowLinks';
scene.add(flowLinksGroup);

const conveyorState = {
  running: true,
  speed: 3.5,
  length: 72,
  topY: 1.1,
  lines: [
    {
      name: 'alpha',
      z: -19,
      dir: 1,
      sensorX: 33.5,
      qcOutId: 'MCH-020',
      blocked: false,
      ledMat: null,
      flashTimer: 0,
      treadMesh: null,
      treadOffset: 0,
      treadSpacing: 0,
      treadCount: 0,
      treadY: 0
    },
    {
      name: 'beta',
      z: 19,
      dir: -1,
      sensorX: -33.5,
      qcOutId: 'MCH-021',
      blocked: false,
      ledMat: null,
      flashTimer: 0,
      treadMesh: null,
      treadOffset: 0,
      treadSpacing: 0,
      treadCount: 0,
      treadY: 0
    }
  ]
};

let fleetRunning = true;
let crewRunning = true;
let showFlowLinks = true;

let productionCount = 0;
let machinedCount = 0;
let qcPassedCount = 0;
let dockedCount = 0;

let selectedMachine = null;
let statusFilter = 'ALL';

// DOM References
const dashboardEl = document.getElementById('dashboard');
const toggleDashboardBtn = document.getElementById('toggle-dashboard');
const totalMachinesEl = document.getElementById('total-machines');
const activeMachinesEl = document.getElementById('active-machines');
const inactiveMachinesEl = document.getElementById('inactive-machines');
const plantOeeEl = document.getElementById('plant-oee');
const plantPowerEl = document.getElementById('plant-power');
const plantHvacEl = document.getElementById('plant-hvac');
const productionCounterEl = document.getElementById('production-counter');
const pipeMachinedEl = document.getElementById('pipe-machined');
const pipeQcEl = document.getElementById('pipe-qc');
const pipeDockEl = document.getElementById('pipe-dock');
const lineAlphaStateEl = document.getElementById('line-alpha-state');
const lineBetaStateEl = document.getElementById('line-beta-state');
const avgPlantTempEl = document.getElementById('avg-plant-temp');
const conveyorStatusBadgeEl = document.getElementById('conveyor-status-badge');
const conveyorStatusTextEl = document.getElementById('conveyor-status-text');
const conveyorSpeedInput = document.getElementById('conveyor-speed');
const conveyorSpeedValueEl = document.getElementById('conveyor-speed-value');
const toggleConveyorBtn = document.getElementById('toggle-conveyor');
const resetCameraBtn = document.getElementById('reset-camera');
const toggleFleetBtn = document.getElementById('toggle-fleet');
const toggleCrewBtn = document.getElementById('toggle-crew');
const toggleLinksBtn = document.getElementById('toggle-links');
const runAllBtn = document.getElementById('run-all-machines');
const stopAllBtn = document.getElementById('stop-all-machines');
const machineListEl = document.getElementById('machine-list');
const presetButtons = Array.from(document.querySelectorAll('.btn-preset'));
const filterPills = Array.from(document.querySelectorAll('.filter-pill'));

const machineInfoEl = document.getElementById('machine-info');
const closeMachineInfoBtn = document.getElementById('close-machine-info');
const infoIdEl = document.getElementById('info-id');
const infoNameEl = document.getElementById('info-name');
const infoStatusBadgeEl = document.getElementById('info-status-badge');
const infoStatusTextEl = document.getElementById('info-status-text');
const infoTempEl = document.getElementById('info-temperature');
const infoTempBarEl = document.getElementById('info-temp-bar');
const infoPowerEl = document.getElementById('info-power');
const infoUtilEl = document.getElementById('info-utilization');
const infoZoneEl = document.getElementById('info-zone');
const infoUpstreamEl = document.getElementById('info-upstream');
const infoDownstreamEl = document.getElementById('info-downstream');
const infoPosEl = document.getElementById('info-position');
const stateButtons = Array.from(document.querySelectorAll('.btn-state'));

const loadingBannerEl = document.getElementById('loading-banner');
const loadingTextEl = document.getElementById('loading-text');
const commandClockEl = document.getElementById('command-clock');
const commandHealthEl = document.getElementById('command-health');
const cinematicToggleBtn = document.getElementById('cinematic-toggle');
const cinematicLabelEl = document.getElementById('cinematic-label');
const eventListEl = document.getElementById('event-list');
const thermalToggleBtn = document.getElementById('toggle-thermal-view');
const thermalToggleLabelEl = document.getElementById('thermal-toggle-label');

let cinematicMode = false;
let cinematicIndex = 0;
let cinematicTimer = 0;
let commandSecond = -1;
let eventTimer = 0;

const plantEventTemplates = [
  { tone: 'success', text: '<b>Line Alpha</b> synchronized with QC cell.' },
  { tone: 'success', text: '<b>AGV-04</b> completed autonomous transfer.' },
  { tone: 'success', text: '<b>Air Courier AC-03</b> delivered a priority payload.' },
  { tone: '', text: '<b>SCADA mesh</b> latency normalized at 18 ms.' },
  { tone: 'warn', text: '<b>Thermal watch</b> active on press cluster.' },
  { tone: 'success', text: '<b>Dock Bay 2</b> confirmed outbound cargo.' },
  { tone: '', text: '<b>Solar array</b> output mapped to plant bus.' },
  { tone: 'success', text: '<b>QC laser</b> completed zero-defect scan.' }
];

function pushPlantEvent(template = plantEventTemplates[Math.floor(Math.random() * plantEventTemplates.length)]) {
  if (!eventListEl) return;
  const item = document.createElement('div');
  item.className = `event-item ${template.tone}`;
  item.innerHTML = `
    <i></i>
    <span class="event-copy">${template.text}</span>
    <span class="event-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
  `;
  eventListEl.prepend(item);
  while (eventListEl.children.length > 3) {
    eventListEl.lastElementChild.remove();
  }
}

function setCinematicMode(enabled) {
  cinematicMode = enabled;
  cinematicTimer = 0;
  cinematicToggleBtn?.classList.toggle('active', enabled);
  cinematicToggleBtn?.setAttribute('aria-pressed', String(enabled));
  if (cinematicLabelEl) {
    cinematicLabelEl.textContent = enabled ? 'Stop cinematic tour' : 'Start cinematic tour';
  }
  if (enabled) {
    cinematicIndex = 0;
    flyCameraTo(CAMERA_PRESETS.overview.pos, CAMERA_PRESETS.overview.target);
    pushPlantEvent({ tone: 'success', text: '<b>Cinematic command</b> tour initialized.' });
  }
}

function advanceCinematicTour() {
  cinematicIndex = (cinematicIndex + 1) % CINEMATIC_PRESETS.length;
  const presetName = CINEMATIC_PRESETS[cinematicIndex];
  const preset = CAMERA_PRESETS[presetName];
  if (!preset) return;
  flyCameraTo(preset.pos, preset.target);
  const button = presetButtons.find((btn) => btn.dataset.preset === presetName);
  for (const b of presetButtons) b.classList.toggle('active', b === button);
}

cinematicToggleBtn?.addEventListener('click', () => setCinematicMode(!cinematicMode));

thermalToggleBtn?.addEventListener('click', () => {
  thermalViewEnabled = !thermalViewEnabled;
  thermalToggleBtn.classList.toggle('active', thermalViewEnabled);
  thermalToggleBtn.setAttribute('aria-pressed', String(thermalViewEnabled));
  if (thermalToggleLabelEl) {
    thermalToggleLabelEl.textContent = thermalViewEnabled ? 'ON' : 'OFF';
  }
  for (const machine of machines) updateThermalOverlay(machine);
});

pushPlantEvent({ tone: 'success', text: '<b>Plant mesh</b> synchronized across all zones.' });
pushPlantEvent({ tone: '', text: '<b>Digital twin</b> telemetry stream is nominal.' });

function getStatusClass(status) {
  if (status === 'RUNNING') return 'status-running';
  if (status === 'STOPPED') return 'status-stopped';
  return 'status-maintenance';
}

function getMachineLivePower(data) {
  if (data.status === 'RUNNING') {
    const speedFactor = conveyorState.running ? 0.85 + (conveyorState.speed / 8.0) * 0.25 : 0.72;
    return data.powerKw * speedFactor;
  }
  return data.status === 'MAINTENANCE' ? 2.4 : 0.8;
}

function getMachineUtilization(data) {
  if (data.status !== 'RUNNING') return 0;
  const line = conveyorState.lines.find((l) => l.name === data.line);
  if (!conveyorState.running || (line && line.blocked)) return 32;
  return Math.min(99, Math.round(74 + (conveyorState.speed / 8.0) * 24));
}

function evaluateLineCoupling() {
  for (const line of conveyorState.lines) {
    const qcMachine = machineById.get(line.qcOutId);
    line.blocked = qcMachine ? qcMachine.userData.status !== 'RUNNING' : false;
  }
}

function updateMachineBeacon(machine) {
  const data = machine.userData;
  const hex = STATUS_COLORS[data.status] ?? STATUS_COLORS.RUNNING;
  if (data.beaconMat) {
    data.beaconMat.color.setHex(hex);
    data.beaconMat.emissive.setHex(hex);
  }
}

function updateFlowLinkHighlights() {
  const selectedId = selectedMachine ? selectedMachine.userData.id : null;
  const selectedLine = selectedMachine ? selectedMachine.userData.line : null;

  for (const link of flowLinks) {
    const isDirect =
      selectedId &&
      (link.machineIds.includes(selectedId) || (link.line && link.line === selectedLine));

    if (!selectedId) {
      link.tubeMat.opacity = 0.42;
      link.tubeMat.color.setHex(link.baseColor);
      link.pulseMesh.visible = showFlowLinks;
    } else if (isDirect) {
      link.tubeMat.opacity = 0.92;
      link.tubeMat.color.setHex(0x22d3a6);
      link.pulseMesh.visible = showFlowLinks;
    } else {
      link.tubeMat.opacity = 0.14;
      link.tubeMat.color.setHex(link.baseColor);
      link.pulseMesh.visible = false;
    }
  }
}

function updateDashboardUI() {
  evaluateLineCoupling();

  const total = machines.length;
  const active = machines.filter((m) => m.userData.status === 'RUNNING').length;
  const inactive = total - active;

  totalMachinesEl.textContent = String(total);
  activeMachinesEl.textContent = String(active);
  inactiveMachinesEl.textContent = String(inactive);

  let avgTemp = 27.0;
  let totalPower = 0;

  if (total > 0) {
    avgTemp = machines.reduce((sum, m) => sum + m.userData.temperature, 0) / total;
    totalPower = machines.reduce((sum, m) => sum + getMachineLivePower(m.userData), 0);
    avgPlantTempEl.textContent = `${avgTemp.toFixed(1)} °C`;
  }

  const linePenalty =
    (conveyorState.lines[0].blocked ? 0.8 : 1.0) *
    (conveyorState.lines[1].blocked ? 0.8 : 1.0);
  const availability = total > 0 ? active / total : 0;
  const performance = conveyorState.running ? (0.78 + (conveyorState.speed / 8.0) * 0.2) * linePenalty : 0.35;
  const oee = availability * performance * 0.96 * 100;
  const hvacLoad = Math.min(100, Math.max(25, Math.round(((avgTemp - 24) / 48) * 100)));

  plantOeeEl.textContent = `${oee.toFixed(1)}%`;
  plantPowerEl.innerHTML = `${Math.round(totalPower)} <span class="unit">kW</span>`;
  plantHvacEl.textContent = `${hvacLoad}%`;

  for (const hvac of hvacMixers) {
    hvac.mixer.timeScale = 0.5 + (hvacLoad / 100) * 2.2;
  }

  productionCounterEl.innerHTML = `${productionCount} <span class="unit">units</span>`;
  pipeMachinedEl.textContent = String(machinedCount);
  pipeQcEl.textContent = String(qcPassedCount);
  pipeDockEl.textContent = String(dockedCount);

  const alphaLine = conveyorState.lines[0];
  const betaLine = conveyorState.lines[1];
  lineAlphaStateEl.textContent = !conveyorState.running ? 'PAUSED' : alphaLine.blocked ? 'QC HOLD' : 'FLOWING';
  lineAlphaStateEl.className = !conveyorState.running || alphaLine.blocked ? 'accent-amber' : 'accent-green';
  lineBetaStateEl.textContent = !conveyorState.running ? 'PAUSED' : betaLine.blocked ? 'QC HOLD' : 'FLOWING';
  lineBetaStateEl.className = !conveyorState.running || betaLine.blocked ? 'accent-amber' : 'accent-green';

  const anyBlocked = alphaLine.blocked || betaLine.blocked;
  conveyorStatusBadgeEl.className = `status-badge ${
    !conveyorState.running ? 'status-stopped' : anyBlocked ? 'status-maintenance' : 'status-running'
  }`;
  conveyorStatusTextEl.textContent = !conveyorState.running
    ? 'PAUSED'
    : anyBlocked
      ? 'PARTIAL HOLD'
      : 'RUNNING';

  toggleConveyorBtn.textContent = conveyorState.running ? 'Pause Lines' : 'Start Lines';
  toggleFleetBtn.textContent = fleetRunning ? 'Pause Logistics Fleet' : 'Resume Logistics Fleet';
  toggleCrewBtn.textContent = crewRunning ? 'Pause Crew/Bots' : 'Resume Crew/Bots';
  toggleLinksBtn.textContent = showFlowLinks ? 'Flow Links: ON' : 'Flow Links: OFF';

  const filtered =
    statusFilter === 'ALL'
      ? machines
      : machines.filter((m) => m.userData.status === statusFilter);

  if (machines.length === 0) {
    machineListEl.innerHTML = '<div class="empty-note">Loading machine fleet...</div>';
  } else if (filtered.length === 0) {
    machineListEl.innerHTML = `<div class="empty-note">No machines in ${statusFilter} state.</div>`;
  } else {
    machineListEl.innerHTML = '';
    for (const machine of filtered) {
      const data = machine.userData;
      const item = document.createElement('div');
      item.className = `machine-item${selectedMachine === machine ? ' selected' : ''}`;
      item.innerHTML = `
        <div class="machine-item-top">
          <span class="machine-item-name">${data.name}</span>
          <span class="machine-item-id">${data.id}</span>
        </div>
        <div class="machine-item-bottom">
          <span class="status-badge ${getStatusClass(data.status)}">
            <span class="status-indicator"></span>
            <span>${data.status}</span>
          </span>
          <span class="temperature">${data.temperature.toFixed(1)} °C</span>
        </div>
      `;
      item.addEventListener('click', () => {
        selectMachine(machine, true);
      });
      machineListEl.appendChild(item);
    }
  }

  if (selectedMachine) {
    updateMachineInfoPanel(selectedMachine);
  }
}

function updateMachineInfoPanel(machine) {
  const data = machine.userData;
  infoIdEl.textContent = data.id;
  infoNameEl.textContent = data.name;
  infoStatusBadgeEl.className = `status-badge ${getStatusClass(data.status)}`;
  infoStatusTextEl.textContent = data.status;
  infoTempEl.textContent = `${data.temperature.toFixed(1)} °C`;

  const tempPercent = Math.min(100, Math.max(5, ((data.temperature - 20) / 80) * 100));
  infoTempBarEl.style.width = `${tempPercent.toFixed(0)}%`;

  infoPowerEl.textContent = `${getMachineLivePower(data).toFixed(1)} kW`;
  infoUtilEl.textContent = `${getMachineUtilization(data)}%`;

  infoZoneEl.textContent = data.zone;
  infoUpstreamEl.textContent = data.upstream || '-';
  infoDownstreamEl.textContent = data.downstream || '-';
  const [px, py, pz] = data.basePosition;
  infoPosEl.textContent = `${px.toFixed(1)}, ${py.toFixed(1)}, ${pz.toFixed(1)}`;

  for (const btn of stateButtons) {
    btn.classList.toggle('active', btn.dataset.state === data.status);
  }
}

// ==========================================
// 12. SELECTION HIGHLIGHT & MACHINE PANEL
// ==========================================

function setMachineHighlight(machine, enabled) {
  const data = machine.userData;

  if (data.selectionRing) {
    data.selectionRing.visible = enabled;
  }

  machine.traverse((child) => {
    if (!child.isMesh || child.userData.isHelperOverlay) return;
    const mat = child.material;
    if (!mat || !mat.emissive) return;

    if (enabled) {
      if (!child.userData._origEmissive) {
        child.userData._origEmissive = mat.emissive.clone();
        child.userData._origEmissiveIntensity = mat.emissiveIntensity ?? 1;
      }
      mat.emissive.setHex(0x0ea5e9);
      mat.emissiveIntensity = 0.28;
    } else if (child.userData._origEmissive) {
      mat.emissive.copy(child.userData._origEmissive);
      mat.emissiveIntensity = child.userData._origEmissiveIntensity;
    }
  });
}

function selectMachine(machine, focusCamera = false) {
  if (selectedMachine && selectedMachine !== machine) {
    setMachineHighlight(selectedMachine, false);
  }

  selectedMachine = machine;
  setMachineHighlight(machine, true);
  updateFlowLinkHighlights();

  machineInfoEl.classList.add('visible');
  machineInfoEl.setAttribute('aria-hidden', 'false');

  if (focusCamera) {
    if (cinematicMode) setCinematicMode(false);
    const [mx, , mz] = machine.userData.basePosition;
    const target = new THREE.Vector3(mx, 2.0, mz);
    const camOffset = mz < 0 ? new THREE.Vector3(8, 10, 14) : new THREE.Vector3(8, 10, -14);
    flyCameraTo(target.clone().add(camOffset), target);
  }

  updateDashboardUI();
}

function deselectMachine() {
  if (!selectedMachine) return;
  setMachineHighlight(selectedMachine, false);
  selectedMachine = null;
  updateFlowLinkHighlights();

  machineInfoEl.classList.remove('visible');
  machineInfoEl.setAttribute('aria-hidden', 'true');
  updateDashboardUI();
}

// ==========================================
// 13. GLB LOADER, CACHE & MODEL NORMALIZATION
// ==========================================

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);

const gltfCache = new Map();
let totalModelsQueued = 0;
let totalModelsDone = 0;

function trackAssetProgress() {
  totalModelsDone += 1;
  if (loadingTextEl) {
    loadingTextEl.textContent = `Loading 3D Digital Twin models (${totalModelsDone}/${totalModelsQueued})...`;
  }
  if (totalModelsDone >= totalModelsQueued && loadingBannerEl) {
    setTimeout(() => {
      loadingBannerEl.classList.add('hidden');
    }, 500);
  }
}

function loadGLBCached(path) {
  if (!gltfCache.has(path)) {
    totalModelsQueued += 1;
    gltfCache.set(
      path,
      new Promise((resolve, reject) => {
        loader.load(
          path,
          (gltf) => {
            trackAssetProgress();
            resolve(gltf);
          },
          undefined,
          (err) => {
            trackAssetProgress();
            reject(err);
          }
        );
      })
    );
  }
  return gltfCache.get(path);
}

function buildNormalizedModel(gltfScene, options = {}) {
  const {
    targetHeight = null,
    targetMaxSpan = null,
    targetFootprint = null,
    preRotationY = 0,
    centerXZ = true,
    cloneMaterials = false,
    envMapIntensity = 0.9
  } = options;

  const inner = SkeletonUtils.clone(gltfScene);
  inner.rotation.y = preRotationY;

  inner.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.material) {
        if (cloneMaterials) {
          child.material = child.material.clone();
        }
        child.material.envMapIntensity = envMapIntensity;
      }
    }
  });

  inner.updateMatrixWorld(true);
  const rawBounds = new THREE.Box3().setFromObject(inner);
  const rawSize = rawBounds.getSize(new THREE.Vector3());

  let scale = 1;
  if (targetHeight && rawSize.y > 0) {
    scale = targetHeight / rawSize.y;
  } else if (targetFootprint && Math.max(rawSize.x, rawSize.z) > 0) {
    scale = targetFootprint / Math.max(rawSize.x, rawSize.z);
  } else if (targetMaxSpan && Math.max(rawSize.x, rawSize.y, rawSize.z) > 0) {
    scale = targetMaxSpan / Math.max(rawSize.x, rawSize.y, rawSize.z);
  }

  inner.scale.multiplyScalar(scale);
  inner.updateMatrixWorld(true);

  const scaledBounds = new THREE.Box3().setFromObject(inner);
  const scaledCenter = scaledBounds.getCenter(new THREE.Vector3());
  const scaledSize = scaledBounds.getSize(new THREE.Vector3());

  inner.position.y -= scaledBounds.min.y;
  if (centerXZ) {
    inner.position.x -= scaledCenter.x;
    inner.position.z -= scaledCenter.z;
  }

  const pivot = new THREE.Group();
  pivot.add(inner);

  return { pivot, inner, size: scaledSize };
}

// ==========================================
// 14. PHYSICAL FEEDER SPURS, DOCK CONVEYORS & FLOW LINKS
// ==========================================

function createSpurBridge(x, zStart, zEnd, surfaceY, machineId, lineName, euroboxScene = null, useEurobox = true) {
  const length = Math.abs(zEnd - zStart);
  const centerZ = (zStart + zEnd) / 2;
  const dirZ = zEnd > zStart ? 1 : -1;
  const deckTopY = surfaceY - 0.02;

  const spur = new THREE.Group();
  spur.position.set(x, 0, centerZ);

  // Roller deck + side rails + legs aligned to main conveyor height
  box(spur, 'Spur Frame', [0, deckTopY - 0.08, 0], [0.92, 0.16, length], darkSteel);
  box(spur, 'Spur Rail L', [-0.46, deckTopY + 0.05, 0], [0.06, 0.12, length], craneYellow);
  box(spur, 'Spur Rail R', [0.46, deckTopY + 0.05, 0], [0.06, 0.12, length], craneYellow);

  for (const lz of [-length * 0.35, length * 0.35]) {
    box(spur, 'Spur Leg L', [-0.38, (deckTopY - 0.16) / 2, lz], [0.09, deckTopY - 0.16, 0.09], steel);
    box(spur, 'Spur Leg R', [0.38, (deckTopY - 0.16) / 2, lz], [0.09, deckTopY - 0.16, 0.09], steel);
  }

  // Sleek flow indicator strip embedded flush in roller deck
  const stripMat = new THREE.MeshStandardMaterial({
    color: 0x22d3a6,
    emissive: 0x22d3a6,
    emissiveIntensity: 0.9,
    roughness: 0.25
  });
  box(spur, 'Spur Flow Strip', [0, deckTopY + 0.005, 0], [0.1, 0.015, length - 0.2], stripMat, false);

  // 2 matching workpieces / Euroboxes riding flush on the spur track
  const pucks = [];
  for (let i = 0; i < 2; i++) {
    let puck;
    if (useEurobox && euroboxScene) {
      const { pivot } = buildNormalizedModel(euroboxScene, {
        targetFootprint: 0.56,
        preRotationY: Math.PI / 2,
        centerXZ: true
      });
      puck = pivot;
    } else {
      puck = createMachinedProductMesh(i, lineName === 'alpha' ? 0 : 1);
      puck.scale.setScalar(0.82);
    }

    const progress = i * 0.5;
    puck.position.set(0, deckTopY + 0.01, -dirZ * (length / 2 - 0.45) + dirZ * (length - 0.9) * progress);
    spur.add(puck);
    pucks.push({ mesh: puck, progress });
  }

  scene.add(spur);
  feederSpurs.push({
    machineId,
    lineName,
    dirZ,
    length,
    surfaceY: deckTopY,
    stripMat,
    pucks
  });
}

function buildAllConnectedSpurs(surfaceY, euroboxScene) {
  // Zone A (z=-28) & Zone B (z=-10) -> Line Alpha (z=-19)
  // Zone C (z=+10) & Zone D (z=+28) -> Line Beta (z=+19)
  MACHINE_CONFIGS.forEach((cfg, idx) => {
    const [mx, , mz] = cfg.position;
    const useEurobox = idx % 2 === 0;
    if (mz === -28) {
      createSpurBridge(mx, -26.4, -19.65, surfaceY, cfg.id, 'alpha', euroboxScene, useEurobox);
    } else if (mz === -10) {
      createSpurBridge(mx, -11.4, -18.35, surfaceY, cfg.id, 'alpha', euroboxScene, useEurobox);
    } else if (mz === 10) {
      createSpurBridge(mx, 11.6, 18.35, surfaceY, cfg.id, 'beta', euroboxScene, useEurobox);
    } else if (mz === 28) {
      createSpurBridge(mx, 26.6, 19.65, surfaceY, cfg.id, 'beta', euroboxScene, useEurobox);
    }
  });

  // Seamless Intake & East Dock Outfeed Bridges matching main conveyor width (1.38m)
  const buildXBridge = (xStart, xEnd, z, width = 1.38) => {
    const len = Math.abs(xEnd - xStart);
    const cx = (xStart + xEnd) / 2;
    const deckTopY = surfaceY - 0.015;
    const grp = new THREE.Group();
    grp.position.set(cx, 0, z);
    box(grp, 'Bridge Deck', [0, deckTopY - 0.08, 0], [len, 0.16, width], darkSteel);
    box(grp, 'Bridge Rail N', [0, deckTopY + 0.045, -width / 2 + 0.03], [len, 0.11, 0.06], steel);
    box(grp, 'Bridge Rail S', [0, deckTopY + 0.045, width / 2 - 0.03], [len, 0.11, 0.06], steel);
    box(grp, 'Bridge Flow', [0, deckTopY + 0.005, 0], [len - 0.2, 0.012, 0.14], cyanGlowMat, false);
    for (const lx of [-len * 0.35, len * 0.35]) {
      box(grp, 'Bridge Leg', [lx, (deckTopY - 0.16) / 2, 0], [0.14, deckTopY - 0.16, width * 0.72], steel);
    }
    scene.add(grp);
  };

  // Line Alpha West Intake & East Dock Outfeed
  buildXBridge(-48.5, -35.8, -19);
  buildXBridge(35.8, 54.0, -19);

  // Line Beta East Intake & West Discharge
  buildXBridge(35.8, 54.0, 19);
  buildXBridge(-48.5, -35.8, 19);

  // Packing Station Diverter Spurs
  createSpurBridge(43.5, -19.5, -12.4, surfaceY, 'MCH-020', 'alpha', euroboxScene, true);
  createSpurBridge(43.5, -18.5, -25.6, surfaceY, 'MCH-020', 'alpha', euroboxScene, false);
  createSpurBridge(-43.5, 19.5, 12.4, surfaceY, 'MCH-021', 'beta', euroboxScene, true);
  createSpurBridge(-43.5, 18.5, 25.6, surfaceY, 'MCH-021', 'beta', euroboxScene, false);
}

function addFlowLinkCurve(points, baseColor, machineIds = [], line = null) {
  const path = new THREE.CurvePath();
  for (let i = 0; i < points.length - 1; i++) {
    path.add(new THREE.LineCurve3(new THREE.Vector3(...points[i]), new THREE.Vector3(...points[i + 1])));
  }
  const tubeGeo = new THREE.TubeGeometry(path, Math.max(16, points.length * 10), 0.032, 8, false);
  const tubeMat = new THREE.MeshBasicMaterial({
    color: baseColor,
    transparent: true,
    opacity: 0.3
  });
  const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
  flowLinksGroup.add(tubeMesh);

  const pulseMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.068, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
  );
  flowLinksGroup.add(pulseMesh);

  flowLinks.push({
    curve: path,
    tubeMat,
    baseColor,
    pulseMesh,
    t: Math.random(),
    speed: 0.14 + Math.random() * 0.06,
    machineIds,
    line
  });
}

function buildEndToEndFlowLinks() {
  // 1. West Silos -> Overhead Pneumatic Collector -> Zone A & Zone C
  addFlowLinkCurve(
    [[-64, 6.8, -22], [-52, 6.8, -22], [-52, 6.8, -28], [36, 6.8, -28]],
    0x38bdf8,
    ['MCH-001', 'MCH-002', 'MCH-003', 'MCH-004', 'MCH-005'],
    'alpha'
  );
  addFlowLinkCurve(
    [[-64, 6.8, 0], [-52, 6.8, 0], [-52, 6.8, 10], [27, 6.8, 10]],
    0x38bdf8,
    ['MCH-010', 'MCH-011', 'MCH-012', 'MCH-013'],
    'beta'
  );

  // 2. HVAC Chillers -> Overhead Chilled Loop -> Zone B & Zone D
  addFlowLinkCurve(
    [[-64, 2.0, 7.5], [-52, 6.0, 7.5], [-52, 6.0, -9.45], [27, 6.0, -9.45]],
    0x0ea5e9,
    ['MCH-006', 'MCH-007', 'MCH-008', 'MCH-009'],
    'alpha'
  );
  addFlowLinkCurve(
    [[-64, 2.0, 36], [-52, 6.0, 36], [-52, 6.0, 28.55], [36, 6.0, 28.55]],
    0x0ea5e9,
    ['MCH-014', 'MCH-015', 'MCH-016', 'MCH-017', 'MCH-018'],
    'beta'
  );

  // 3. Line Alpha Exact Centerline Flow (West Intake -> QC -> East Dock Truck N)
  addFlowLinkCurve(
    [[-48, 1.24, -19], [54, 1.24, -19]],
    0x22d3a6,
    ['MCH-019', 'MCH-020'],
    'alpha'
  );
  addFlowLinkCurve(
    [[43.5, 1.24, -19], [43.5, 1.24, -12.4]],
    0x22d3a6,
    ['MCH-020'],
    'alpha'
  );

  // 4. Line Beta Exact Centerline Flow (East Intake -> QC -> West Staging)
  addFlowLinkCurve(
    [[54, 1.24, 19], [-48, 1.24, 19]],
    0x22d3a6,
    ['MCH-021', 'MCH-022'],
    'beta'
  );

  // 5. AGV Highway & Mezzanine SCADA Power Trunk (along actual overhead conduits)
  addFlowLinkCurve(
    [[-41, 0.25, 19], [-41, 0.25, 0], [41, 0.25, 0], [41, 0.25, 19]],
    0xf59e0b,
    ['MCH-021', 'MCH-022'],
    'beta'
  );
  addFlowLinkCurve(
    [[-52, 6.4, -36.5], [0, 8.2, -36.5], [0, 7.8, -33.5], [0, 6.4, -28]],
    0xa855f7,
    [],
    null
  );
}

// ==========================================
// 15. LOAD 22-MACHINE FLEET + DUAL CONVEYORS + EUROBOXES
// ==========================================

async function loadMachineModel(config) {
  const {
    path,
    id,
    name,
    zone,
    line,
    upstream,
    downstream,
    position,
    rotationY = 0,
    scaleMode,
    targetSize,
    operatingTemp,
    powerKw,
    initialStatus = 'RUNNING'
  } = config;

  try {
    const gltf = await loadGLBCached(path);
    const { pivot, size } = buildNormalizedModel(gltf.scene, {
      targetHeight: scaleMode === 'height' ? targetSize : null,
      targetFootprint: scaleMode === 'footprint' ? targetSize : null,
      cloneMaterials: true,
      centerXZ: true
    });

    pivot.name = name;
    pivot.rotation.y = rotationY;
    pivot.position.set(position[0], 0, position[2]);

    const beaconGroup = new THREE.Group();
    beaconGroup.userData.isHelperOverlay = true;

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.28, 10), steel);
    pole.position.set(0, size.y + 0.14, 0);
    pole.userData.isHelperOverlay = true;
    beaconGroup.add(pole);

    const beaconMat = new THREE.MeshStandardMaterial({
      color: STATUS_COLORS[initialStatus] ?? STATUS_COLORS.RUNNING,
      emissive: STATUS_COLORS[initialStatus] ?? STATUS_COLORS.RUNNING,
      emissiveIntensity: 1.6,
      roughness: 0.2
    });
    const beaconOrb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 14), beaconMat);
    beaconOrb.position.set(0, size.y + 0.32, 0);
    beaconOrb.userData.isHelperOverlay = true;
    beaconGroup.add(beaconOrb);
    pivot.add(beaconGroup);

    const thermalMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: thermalGradientTexture,
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        toneMapped: false
      })
    );
    thermalMesh.rotation.x = -Math.PI / 2;
    thermalMesh.position.set(position[0], 0.08, position[2]);
    thermalMesh.scale.set(Math.max(size.x, size.z) * 2.8, Math.max(size.x, size.z) * 2.8, 1);
    thermalMesh.renderOrder = 1;
    thermalMesh.userData.isHelperOverlay = true;
    thermalMesh.visible = thermalViewEnabled;
    scene.add(thermalMesh);

    const ringRadius = Math.max(size.x, size.z) * 0.65;
    const ringGeo = new THREE.RingGeometry(ringRadius - 0.16, ringRadius, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9
    });
    const selectionRing = new THREE.Mesh(ringGeo, ringMat);
    selectionRing.rotation.x = -Math.PI / 2;
    selectionRing.position.set(position[0], 0.04, position[2]);
    selectionRing.visible = false;
    scene.add(selectionRing);

    const startTemp =
      initialStatus === 'RUNNING'
        ? operatingTemp
        : initialStatus === 'MAINTENANCE'
          ? 35.0
          : 28.0;

    pivot.userData = {
      id,
      name,
      zone,
      line,
      upstream,
      downstream,
      status: initialStatus,
      temperature: startTemp,
      operatingTemp,
      powerKw,
      ambientTemp: 27.0,
      maintenanceTemp: 34.5,
      basePosition: [...position],
      beaconMat,
      selectionRing,
      thermalMesh
    };

    machines.push(pivot);
    machineById.set(id, pivot);
    machines.sort((a, b) => a.userData.id.localeCompare(b.userData.id));
    scene.add(pivot);

    updateMachineBeacon(pivot);
    updateThermalOverlay(pivot);
    updateDashboardUI();
  } catch (error) {
    console.error('Failed to load machine model:', path, error);
  }
}

async function loadDualInstancedConveyors() {
  try {
    const [convGltf, euroboxGltf] = await Promise.all([
      loadGLBCached('/models/conveyor-belt.glb'),
      loadGLBCached('/models/eurobox.glb')
    ]);

    let sourceMesh = null;
    convGltf.scene.traverse((child) => {
      if (child.isMesh && !sourceMesh) sourceMesh = child;
    });
    if (!sourceMesh) return;

    const mat = sourceMesh.material.clone();
    mat.envMapIntensity = 0.85;

    sourceMesh.geometry.computeBoundingBox();
    const bb = sourceMesh.geometry.boundingBox;
    const rawSize = new THREE.Vector3();
    bb.getSize(rawSize);

    const segsPerLine = 22;
    const segScale = new THREE.Vector3(1.72, 1.48, 2.2);
    const segW = rawSize.x * segScale.x;
    const segH = rawSize.y * segScale.y;
    const baseY = -bb.min.y * segScale.y;

    const totalLength = segW * segsPerLine;
    conveyorState.length = totalLength;
    conveyorState.topY = segH;

    const totalInstances = segsPerLine * conveyorState.lines.length;
    const instanced = new THREE.InstancedMesh(sourceMesh.geometry, mat, totalInstances);
    instanced.castShadow = true;
    instanced.receiveShadow = true;

    const dummy = new THREE.Object3D();
    let idx = 0;

    for (const line of conveyorState.lines) {
      for (let i = 0; i < segsPerLine; i++) {
        const offsetX = -totalLength / 2 + segW * (i + 0.5);
        dummy.position.set(offsetX, baseY, line.z);
        dummy.scale.copy(segScale);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        instanced.setMatrixAt(idx++, dummy.matrix);
      }

      const sensorX = line.dir > 0 ? totalLength / 2 - 2.0 : -(totalLength / 2 - 2.0);
      line.sensorX = sensorX;

      const gate = new THREE.Group();
      gate.position.set(sensorX, 0, line.z);
      box(gate, 'Gate Post L', [0, segH / 2 + 0.3, -0.82], [0.12, segH + 0.6, 0.12], steel);
      box(gate, 'Gate Post R', [0, segH / 2 + 0.3, 0.82], [0.12, segH + 0.6, 0.12], steel);
      box(gate, 'Gate Arch', [0, segH + 0.62, 0], [0.16, 0.14, 1.76], blueSteel);

      const ledMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.75
      });
      line.ledMat = ledMat;

      const led = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.32), ledMat);
      led.position.set(0, segH + 0.74, 0);
      gate.add(led);
      scene.add(gate);
    }

    instanced.instanceMatrix.needsUpdate = true;
    scene.add(instanced);

    const treadCount = Math.ceil(totalLength / 0.8);
    const treadSpacing = totalLength / treadCount;
    const treadGeometry = new THREE.BoxGeometry(0.08, 0.024, 1.12);
    const treadMaterial = new THREE.MeshStandardMaterial({
      color: 0x718096,
      metalness: 0.28,
      roughness: 0.68
    });

    for (const line of conveyorState.lines) {
      line.treadCount = treadCount;
      line.treadSpacing = treadSpacing;
      line.treadY = segH + 0.012;
      line.treadMesh = new THREE.InstancedMesh(treadGeometry, treadMaterial, treadCount);
      line.treadMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      line.treadMesh.receiveShadow = true;

      for (let i = 0; i < treadCount; i++) {
        const x = -totalLength / 2 + i * treadSpacing;
        dummy.position.set(x, line.treadY, line.z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        line.treadMesh.setMatrixAt(i, dummy.matrix);
      }

      line.treadMesh.instanceMatrix.needsUpdate = true;
      scene.add(line.treadMesh);
    }

    buildAllConnectedSpurs(segH, euroboxGltf.scene);
    spawnMovingProducts(segH, euroboxGltf.scene);
  } catch (error) {
    console.error('Failed to load dual conveyors:', error);
  }
}

function createMachinedProductMesh(index, lineIndex) {
  const group = new THREE.Group();
  group.name = `Product-L${lineIndex + 1}-${index + 1}`;

  const palletMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.5,
    roughness: 0.5
  });
  const partMat = new THREE.MeshStandardMaterial({
    color: lineIndex === 0 ? (index % 2 === 0 ? 0x38bdf8 : 0xe2e8f0) : (index % 2 === 0 ? 0x22d3a6 : 0xfbbf24),
    metalness: 0.65,
    roughness: 0.28
  });

  const pallet = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 0.62), palletMat);
  pallet.position.y = 0.045;
  pallet.castShadow = true;
  pallet.receiveShadow = true;
  group.add(pallet);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.42), partMat);
  body.position.y = 0.23;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.09, 14), steel);
  cap.position.y = 0.41;
  cap.castShadow = true;
  group.add(cap);

  return group;
}

function spawnMovingProducts(surfaceY, euroboxScene) {
  const perLine = 24;
  const minX = -47.8;
  const maxX = 53.2;
  const span = maxX - minX;

  conveyorState.lines.forEach((line, lineIndex) => {
    for (let i = 0; i < perLine; i++) {
      let product;
      if (i % 2 === 0 && euroboxScene) {
        const { pivot } = buildNormalizedModel(euroboxScene, {
          targetFootprint: 0.64,
          centerXZ: true
        });
        product = pivot;
      } else {
        product = createMachinedProductMesh(i, lineIndex);
        product.scale.setScalar(0.88);
      }

      product.position.set(minX + (span / perLine) * i, surfaceY + 0.03, line.z);
      product.userData = { lineIndex, countedThisPass: false };
      products.push(product);
      scene.add(product);
    }
  });
}

// ==========================================
// 16. CONNECTED ROBOT ARMS, RACKS, PACKING, TRUCKS & HVAC
// ==========================================

async function loadRoboticArmCells() {
  try {
    const gltf = await loadGLBCached('/models/robot-arm.glb');
    // 8 Robot Arms positioned right next to every Zone B & Zone C spur junction!
    const coords = [
      { x: -25.4, z: -16.2, rotY: Math.PI, pairedMachineId: 'MCH-006', line: 'alpha' },
      { x: -7.4, z: -16.2, rotY: Math.PI, pairedMachineId: 'MCH-007', line: 'alpha' },
      { x: 10.6, z: -16.2, rotY: Math.PI, pairedMachineId: 'MCH-008', line: 'alpha' },
      { x: 28.6, z: -16.2, rotY: Math.PI, pairedMachineId: 'MCH-009', line: 'alpha' },
      { x: -25.4, z: 16.2, rotY: 0, pairedMachineId: 'MCH-010', line: 'beta' },
      { x: -7.4, z: 16.2, rotY: 0, pairedMachineId: 'MCH-011', line: 'beta' },
      { x: 10.6, z: 16.2, rotY: 0, pairedMachineId: 'MCH-012', line: 'beta' },
      { x: 28.6, z: 16.2, rotY: 0, pairedMachineId: 'MCH-013', line: 'beta' }
    ];

    for (const c of coords) {
      const pedestal = new THREE.Group();
      pedestal.position.set(c.x, 0, c.z);
      cylinder(pedestal, 'Robot Pedestal', [0, 0.25, 0], 0.65, 0.78, 0.5, darkSteel);

      const collarMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.3,
        roughness: 0.2
      });
      cylinder(pedestal, 'Pedestal Collar', [0, 0.52, 0], 0.55, 0.55, 0.06, collarMat, 24);

      const { pivot } = buildNormalizedModel(gltf.scene, {
        targetHeight: 2.8,
        centerXZ: true
      });
      pivot.position.y = 0.55;
      pivot.rotation.y = c.rotY;
      pedestal.add(pivot);

      scene.add(pedestal);
      robotArmRigs.push({
        arm: pivot,
        collarMat,
        pairedMachineId: c.pairedMachineId,
        line: c.line,
        baseRotY: c.rotY,
        phase: c.x * 0.13 + c.z * 0.07
      });
    }
  } catch (error) {
    console.error('Failed to load robot-arm.glb:', error);
  }
}

async function loadWarehouseLogisticsProps() {
  try {
    const [rackGltf, palletLoadGltf, packingGltf, palletJackGltf] = await Promise.all([
      loadGLBCached('/models/pallet-rack.glb'),
      loadGLBCached('/models/pallet-load.glb'),
      loadGLBCached('/models/packing-station.glb'),
      loadGLBCached('/models/pallet-jack.glb')
    ]);

    for (const rx of [-50.5, 50.5]) {
      const rotY = rx < 0 ? Math.PI / 2 : -Math.PI / 2;
      for (const rz of [-30, -10, 10, 30]) {
        const { pivot: rack } = buildNormalizedModel(rackGltf.scene, {
          targetHeight: 4.8,
          centerXZ: true
        });
        rack.position.set(rx, 0, rz);
        rack.rotation.y = rotY;
        scene.add(rack);

        for (const dz of [-0.9, 0.9]) {
          const { pivot: load } = buildNormalizedModel(palletLoadGltf.scene, {
            targetFootprint: 1.25,
            centerXZ: true
          });
          load.position.set(rx, 0.02, rz + dz);
          scene.add(load);
        }
      }
    }

    const packingPositions = [
      { x: 43.5, z: -11.5, rotY: -Math.PI / 2 },
      { x: 43.5, z: -26.5, rotY: -Math.PI / 2 },
      { x: -43.5, z: 11.5, rotY: Math.PI / 2 },
      { x: -43.5, z: 26.5, rotY: Math.PI / 2 }
    ];
    for (const p of packingPositions) {
      const { pivot } = buildNormalizedModel(packingGltf.scene, {
        targetHeight: 1.65,
        centerXZ: true
      });
      pivot.position.set(p.x, 0, p.z);
      pivot.rotation.y = p.rotY;
      scene.add(pivot);
    }

    const jackPositions = [
      { x: 48.2, z: -16.5, rotY: Math.PI * 0.15, loaded: true },
      { x: 48.2, z: 16.5, rotY: -Math.PI * 0.25, loaded: false },
      { x: -48.2, z: -20, rotY: Math.PI * 0.85, loaded: true },
      { x: -48.2, z: 20, rotY: -Math.PI * 0.75, loaded: false }
    ];
    for (const j of jackPositions) {
      const { pivot: jack } = buildNormalizedModel(palletJackGltf.scene, {
        targetFootprint: 1.65,
        centerXZ: true
      });
      jack.position.set(j.x, 0, j.z);
      jack.rotation.y = j.rotY;
      scene.add(jack);

      if (j.loaded) {
        const { pivot: load } = buildNormalizedModel(palletLoadGltf.scene, {
          targetFootprint: 1.15,
          centerXZ: true
        });
        load.position.set(j.x, 0.14, j.z);
        load.rotation.y = j.rotY;
        scene.add(load);
      }
    }
  } catch (error) {
    console.error('Failed to load warehouse logistics props:', error);
  }
}

async function loadExteriorTrucksAndHVAC() {
  try {
    const [truckGltf, hvacGltf] = await Promise.all([
      loadGLBCached('/models/semi-truck.glb'),
      loadGLBCached('/models/hvac-unit.glb')
    ]);

    for (const tz of [-19, 19]) {
      const { pivot: truck } = buildNormalizedModel(truckGltf.scene, {
        targetHeight: 4.0,
        centerXZ: true
      });
      truck.rotation.y = Math.PI;
      truck.position.set(64.2, -0.18, tz);
      scene.add(truck);
    }

    for (const hz of [-33, 7.5, 36]) {
      box(scene, 'HVAC Concrete Plinth', [-64, -0.05, hz], [5.2, 0.35, 3.8], machinePadMat);

      const { pivot: hvac } = buildNormalizedModel(hvacGltf.scene, {
        targetHeight: 3.1,
        centerXZ: true
      });
      hvac.position.set(-64, 0.12, hz);
      hvac.rotation.y = Math.PI / 2;
      scene.add(hvac);

      // Chilled water supply pipe connecting HVAC chiller straight into West Collector Spine
      createPipeSegment(utilityGroup, [-61.8, 1.8, hz], [-52, 6.0, hz], 0.18, chilledPipeMat);

      if (hvacGltf.animations && hvacGltf.animations.length > 0) {
        const mixer = new THREE.AnimationMixer(hvac);
        const action = mixer.clipAction(hvacGltf.animations[0]);
        action.play();
        hvacMixers.push({ mixer });
      }
    }
  } catch (error) {
    console.error('Failed to load exterior trucks / HVAC:', error);
  }
}

// ==========================================
// 17. AUTONOMOUS LOGISTICS FLEET (SHUFFLE AMRs & FORKLIFTS)
// ==========================================

function createAerialCourier(payloadScene, config, index) {
  const mesh = new THREE.Group();
  mesh.name = `Air Courier AC-${String(index + 1).padStart(2, '0')}`;

  const frameMaterial = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.62,
    roughness: 0.34
  });
  const propellerMaterial = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.45,
    roughness: 0.38
  });
  const accentMaterial = new THREE.MeshStandardMaterial({
    color: config.accent,
    emissive: config.accent,
    emissiveIntensity: 0.55,
    metalness: 0.3,
    roughness: 0.3
  });
  const cableMaterial = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.5,
    roughness: 0.42
  });
  const rotorGuardMaterial = new THREE.MeshBasicMaterial({
    color: config.accent,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  box(mesh, 'Courier chassis', [0, 0.12, 0], [1.12, 0.28, 0.78], frameMaterial);
  box(mesh, 'Courier top shell', [0, 0.29, 0], [0.72, 0.08, 0.58], accentMaterial);
  box(mesh, 'Courier nose light', [0.57, 0.15, 0], [0.08, 0.1, 0.22], accentMaterial, false);

  const rotorPositions = [
    [-0.88, -0.64],
    [-0.88, 0.64],
    [0.88, -0.64],
    [0.88, 0.64]
  ];
  const propellers = [];

  rotorPositions.forEach(([x, z], rotorIndex) => {
    const armLength = Math.hypot(x, z);
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(armLength, 0.07, 0.09),
      frameMaterial
    );
    arm.position.set(x / 2, 0.15, z / 2);
    arm.rotation.y = -Math.atan2(z, x);
    arm.castShadow = true;
    mesh.add(arm);

    cylinder(mesh, 'Rotor motor', [x, 0.24, z], 0.1, 0.1, 0.14, frameMaterial, 12);

    const propeller = new THREE.Group();
    propeller.position.set(x, 0.34, z);
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.025, 0.075),
      propellerMaterial
    );
    blade.castShadow = true;
    propeller.add(blade);
    mesh.add(propeller);
    propellers.push({ mesh: propeller, direction: rotorIndex % 2 === 0 ? 1 : -1 });

    const rotorGuard = new THREE.Mesh(
      new THREE.TorusGeometry(0.44, 0.025, 8, 24),
      rotorGuardMaterial
    );
    rotorGuard.position.set(x, 0.34, z);
    rotorGuard.rotation.x = Math.PI / 2;
    mesh.add(rotorGuard);

    const navigationLight = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 10, 10),
      accentMaterial
    );
    navigationLight.position.set(x, 0.27, z);
    mesh.add(navigationLight);
  });

  for (const x of [-0.57, 0.57]) {
    box(mesh, 'Landing strut', [x, -0.13, 0], [0.055, 0.34, 0.055], frameMaterial);
    box(mesh, 'Landing skid', [x, -0.3, 0], [0.055, 0.05, 0.72], frameMaterial);
  }

  for (const x of [-0.25, 0.25]) {
    for (const z of [-0.2, 0.2]) {
      cylinder(mesh, 'Cargo suspension cable', [x, -0.25, z], 0.012, 0.012, 0.5, cableMaterial, 6);
    }
  }

  const { pivot: payload } = buildNormalizedModel(payloadScene, {
    targetFootprint: 0.78,
    centerXZ: true
  });
  const payloadBaseY = -0.82;
  payload.position.y = payloadBaseY;
  mesh.add(payload);

  const strobe = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 10, 10),
    new THREE.MeshBasicMaterial({ color: config.accent })
  );
  strobe.position.set(0, 0.4, 0);
  mesh.add(strobe);

  mesh.position.set(config.x, config.altitude, config.z);
  mesh.scale.setScalar(1.2);
  mesh.rotation.y = config.dir > 0 ? 0 : Math.PI;

  return {
    mesh,
    payload,
    payloadBaseY,
    propellers,
    strobe,
    direction: config.dir,
    speed: config.speed,
    minX: -46,
    maxX: 46,
    baseAltitude: config.altitude,
    phase: index * 1.7
  };
}

async function loadAutonomousVehicles() {
  try {
    const [shuttleGltf, forkliftGltf, euroboxGltf, palletLoadGltf] = await Promise.all([
      loadGLBCached('/models/shuttle.glb'),
      loadGLBCached('/models/forklift.glb'),
      loadGLBCached('/models/eurobox.glb'),
      loadGLBCached('/models/pallet-load.glb')
    ]);

    const shuttleConfigs = [
      { x: -34, z: -1.4, dir: 1, speed: 4.8 },
      { x: 10, z: -1.4, dir: 1, speed: 4.8 },
      { x: 28, z: 1.4, dir: -1, speed: 4.5 },
      { x: -16, z: 1.4, dir: -1, speed: 4.5 }
    ];

    for (const cfg of shuttleConfigs) {
      const rig = new THREE.Group();
      rig.position.set(cfg.x, 0, cfg.z);

      const { pivot: shuttle, size } = buildNormalizedModel(shuttleGltf.scene, {
        targetFootprint: 1.9,
        centerXZ: true
      });
      rig.add(shuttle);

      const { pivot: cargo } = buildNormalizedModel(euroboxGltf.scene, {
        targetFootprint: 0.9,
        centerXZ: true
      });
      cargo.position.y = size.y * 0.92;
      rig.add(cargo);

      box(rig, 'AMR Lidar Strip', [cfg.dir * (size.x * 0.45), size.y * 0.65, 0], [0.12, 0.08, size.z * 0.6], cyanGlowMat, false);

      scene.add(rig);
      agvShuttles.push({ mesh: rig, dir: cfg.dir, speed: cfg.speed, minX: -45, maxX: 45 });
    }

    const forkliftConfigs = [
      // East & West Logistics Bays (stay cleanly between z=-14 and z=+14, never crossing z=±19 conveyor bridges!)
      { axis: 'z', x: 46.5, z: -10, dir: 1, speed: 3.1, min: -14.0, max: 14.0 },
      { axis: 'z', x: -46.5, z: 10, dir: -1, speed: 3.0, min: -14.0, max: 14.0 },
      // Central-North wide aisle between Zone B Presses (z=-10) and AGV Highway (z=0)
      { axis: 'x', x: -20, z: -5.8, dir: 1, speed: 3.6, min: -42.0, max: 42.0 }
    ];

    for (const fc of forkliftConfigs) {
      const rig = new THREE.Group();
      rig.position.set(fc.x, 0, fc.z);

      const { pivot: fl, size } = buildNormalizedModel(forkliftGltf.scene, {
        targetHeight: 2.45,
        centerXZ: true
      });
      fl.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.transparent = false;
          child.material.depthWrite = true;
        }
      });
      rig.add(fl);

      const { pivot: pallet } = buildNormalizedModel(palletLoadGltf.scene, {
        targetFootprint: 1.05,
        centerXZ: true
      });
      pallet.position.set(size.x * 0.42, 0.24, 0);
      rig.add(pallet);

      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.14, 12), amberBeaconMat);
      beacon.position.set(-0.2, size.y + 0.07, 0);
      rig.add(beacon);

      if (fc.axis === 'z') {
        rig.rotation.y = fc.dir > 0 ? -Math.PI / 2 : Math.PI / 2;
      } else {
        rig.rotation.y = fc.dir > 0 ? 0 : Math.PI;
      }

      scene.add(rig);
      forklifts.push({
        mesh: rig,
        beacon,
        axis: fc.axis,
        dir: fc.dir,
        speed: fc.speed,
        min: fc.min,
        max: fc.max
      });
    }

    const { pivot: parkedFl } = buildNormalizedModel(forkliftGltf.scene, {
      targetHeight: 2.45,
      centerXZ: true
    });
    parkedFl.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.transparent = false;
        child.material.depthWrite = true;
      }
    });
    parkedFl.position.set(47.2, 0, -23.0);
    parkedFl.rotation.y = Math.PI;
    scene.add(parkedFl);

    const courierConfigs = [
      { x: -34, z: -2.8, dir: 1, speed: 2.5, altitude: 9.5, accent: 0x38bdf8 },
      { x: 2, z: 0, dir: -1, speed: 1.2, altitude: 9.8, accent: 0x22d3a6 },
      { x: 34, z: 2.8, dir: -1, speed: 2.4, altitude: 9.7, accent: 0xffb547 }
    ];

    courierConfigs.forEach((config, index) => {
      const courier = createAerialCourier(euroboxGltf.scene, config, index);
      scene.add(courier.mesh);
      aerialCouriers.push(courier);
    });
  } catch (error) {
    console.error('Failed to load autonomous vehicles:', error);
  }
}

// ==========================================
// 18. ANIMATED FACTORY CREW & HUMANOID COBOTS
// ==========================================

async function loadAnimatedCrewAndCobots() {
  try {
    const [robotGltf, maleGltf, femaleGltf] = await Promise.all([
      loadGLBCached('/models/robot-worker.glb'),
      loadGLBCached('/models/human-male.glb'),
      loadGLBCached('/models/human-female.glb')
    ]);

    const spawnActor = (gltf, { x, y = 0, z, rotY = 0, animName = 'Idle', patrol = null, phase = 0 }) => {
      const { pivot } = buildNormalizedModel(gltf.scene, {
        targetHeight: 1.78,
        centerXZ: true
      });
      pivot.position.set(x, y, z);
      pivot.rotation.y = rotY;
      scene.add(pivot);

      const mixer = new THREE.AnimationMixer(pivot);
      const clip =
        gltf.animations.find((a) => a.name === animName) || gltf.animations[0];
      if (clip) {
        const action = mixer.clipAction(clip);
        action.time = phase;
        action.play();
      }

      actors.push({
        mesh: pivot,
        mixer,
        patrol,
        dir: 1
      });
    };

    // Cobots at Packing Stations
    spawnActor(robotGltf, { x: 42.3, z: -11.5, rotY: Math.PI / 2, animName: 'Work', phase: 0.2 });
    spawnActor(robotGltf, { x: -42.3, z: 11.5, rotY: -Math.PI / 2, animName: 'Work', phase: 1.1 });

    // Cobot patrolling North CNC Service Walkway
    spawnActor(robotGltf, {
      x: -28,
      z: -32.4,
      rotY: Math.PI / 2,
      animName: 'Walk',
      patrol: { axis: 'x', min: -38, max: 38, speed: 1.65 }
    });

    // Human Operators & Supervisors
    spawnActor(maleGltf, { x: -16, z: -7.0, rotY: Math.PI, animName: 'Work', phase: 0.4 });
    spawnActor(femaleGltf, { x: 42.3, z: -26.5, rotY: Math.PI / 2, animName: 'Work', phase: 0.8 });
    spawnActor(femaleGltf, { x: 0, y: 7.78, z: -36.5, rotY: 0, animName: 'Idle', phase: 0.0 });

    spawnActor(maleGltf, {
      x: 24,
      z: 33.2,
      rotY: -Math.PI / 2,
      animName: 'Walk',
      patrol: { axis: 'x', min: -38, max: 38, speed: 1.5 }
    });
  } catch (error) {
    console.error('Failed to load animated crew/cobots:', error);
  }
}

// ==========================================
// 19. LUSH ECO-PARK LANDSCAPING AROUND PT
// ==========================================

async function loadEcoParkLandscaping() {
  try {
    const [
      oakGltf,
      roundGltf,
      urbanGltf,
      palmGltf,
      bushGltf,
      flowerGltf,
      grassGltf,
      rockGltf,
      benchGltf,
      lampGltf
    ] = await Promise.all([
      loadGLBCached('/models/tree-oak.glb'),
      loadGLBCached('/models/tree-round.glb'),
      loadGLBCached('/models/tree-urban.glb'),
      loadGLBCached('/models/palm-tree.glb'),
      loadGLBCached('/models/bush.glb'),
      loadGLBCached('/models/flowers.glb'),
      loadGLBCached('/models/grass-tuft.glb'),
      loadGLBCached('/models/garden-rock.glb'),
      loadGLBCached('/models/park-bench.glb'),
      loadGLBCached('/models/street-lamp.glb')
    ]);

    const lawnY = -0.23;
    const ecoGroup = new THREE.Group();
    ecoGroup.name = 'EcoParkLandscaping';
    scene.add(ecoGroup);

    const placeProp = (gltf, x, z, targetHeight, rotY = 0, y = lawnY, sway = false) => {
      const { pivot } = buildNormalizedModel(gltf.scene, {
        targetHeight,
        centerXZ: true
      });
      pivot.position.set(x, y, z);
      pivot.rotation.y = rotY;
      ecoGroup.add(pivot);
      if (sway) {
        swayingFoliage.push({ mesh: pivot, phase: x * 0.17 + z * 0.23 });
      }
      return pivot;
    };

    // 1. Tropical Palms along South Eco-Plaza & East Drive
    const palmSpots = [
      [-32, 45.5], [-21, 45.5], [-10, 45.5], [10, 45.5], [21, 45.5], [32, 45.5],
      [-23, 61.0], [-10, 61.0], [10, 61.0], [23, 61.0],
      [75.5, -34], [75.5, -48], [75.5, -62], [75.5, 34], [75.5, 48], [75.5, 60]
    ];
    palmSpots.forEach(([x, z], i) => {
      placeProp(palmGltf, x, z, 6.2 + (i % 3) * 0.7, (i * 1.1) % (Math.PI * 2), lawnY, true);
    });

    // 2. North Forest Grove behind the Factory (z = -46 .. -68)
    const treeModels = [oakGltf, roundGltf, urbanGltf];
    for (let i = 0; i < 18; i++) {
      const x = -84 + i * 10.0 + ((i % 2) * 2.5 - 1.2);
      const z = -47 - (i % 3) * 7.5;
      const model = treeModels[i % treeModels.length];
      placeProp(model, x, z, 7.0 + (i % 4) * 1.1, i * 0.9, lawnY, true);
    }

    // 3. West Eco-Buffer screening Utility Yard (x = -81 .. -98)
    for (let i = 0; i < 12; i++) {
      const x = -81 - (i % 3) * 6.5;
      const z = -54 + i * 9.8;
      const model = treeModels[(i + 1) % treeModels.length];
      placeProp(model, x, z, 6.8 + (i % 3) * 1.2, i * 1.3, lawnY, true);
    }

    // 4. Outer East Green Belt (x = +90 .. +102)
    for (let i = 0; i < 12; i++) {
      const x = 90.5 + (i % 2) * 6.5;
      const z = -58 + i * 10.5;
      const model = i % 3 === 0 ? palmGltf : treeModels[i % treeModels.length];
      placeProp(model, x, z, 6.6 + (i % 3) * 1.0, i * 0.7, lawnY, true);
    }

    // 5. South-West & South-East Corner Groves (leaving center open for factory overview)
    const cornerTrees = [
      [-46, 48], [-58, 52], [-68, 46], [-76, 56], [-48, 58], [-64, 60],
      [46, 48], [58, 52], [68, 46], [70, 58], [48, 59], [60, 41],
      [-38, 78], [-16, 78], [16, 78], [38, 78], [-62, 78], [62, 78]
    ];
    cornerTrees.forEach(([x, z], i) => {
      const model = treeModels[i % treeModels.length];
      placeProp(model, x, z, 6.8 + (i % 3) * 0.9, i * 1.1, lawnY, true);
    });

    // 6. Lush Bushes, Flowers, Grass & Rocks around Pond & Building Facade
    for (let x = -50; x <= 50; x += 6.2) {
      if (Math.abs(x) < 6) continue;
      placeProp(bushGltf, x, 44.1, 1.35 + (Math.abs(x) % 2) * 0.25, x * 0.5);
      placeProp(flowerGltf, x + 2.2, 44.3, 0.55, x * 0.8);
    }

    // Pond perimeter landscaping
    const pondBorderX = [-13.5, -10.5, -6.5, 6.5, 10.5, 13.5];
    for (const px of pondBorderX) {
      placeProp(bushGltf, px, 48.1, 1.25, px);
      placeProp(flowerGltf, px + 1.4, 48.3, 0.5, px * 0.7);
      placeProp(bushGltf, px, 57.9, 1.25, px + 1.2);
      placeProp(flowerGltf, px - 1.4, 57.7, 0.5, px * 0.9);
    }
    for (const [rx, rz, h] of [
      [-14.2, 51.5, 1.1], [-14.0, 54.8, 0.85], [14.2, 51.2, 1.15], [14.0, 54.6, 0.9],
      [-58, -42, 1.4], [-72, 41, 1.3], [58, -36, 1.2], [58, 36, 1.3]
    ]) {
      placeProp(rockGltf, rx, rz, h, rx * 0.6);
      placeProp(grassGltf, rx + 1.1, rz + 0.5, 0.65, rz);
    }

    // Scattered grass tufts across lawns
    for (let x = -72; x <= 72; x += 12) {
      for (const z of [-44, 46, 59]) {
        if (Math.abs(x) < 16 && z > 46) continue;
        placeProp(grassGltf, x + (z % 3), z, 0.65, x * 0.4);
      }
    }

    // 7. Park Benches facing Eco Pond & Garden Promenade
    const benches = [
      { x: -16.5, z: 50.0, rotY: Math.PI / 2 },
      { x: -16.5, z: 56.0, rotY: Math.PI / 2 },
      { x: 16.5, z: 50.0, rotY: -Math.PI / 2 },
      { x: 16.5, z: 56.0, rotY: -Math.PI / 2 },
      { x: -27.5, z: 46.8, rotY: 0 },
      { x: 27.5, z: 46.8, rotY: 0 }
    ];
    for (const b of benches) {
      placeProp(benchGltf, b.x, b.z, 1.05, b.rotY, lawnY);
    }

    // 8. Warm Streetlamps along South Boulevard, East & West Roads
    const lamps = [
      { x: -50, z: 63.6, rotY: 0 },
      { x: -30, z: 63.6, rotY: 0 },
      { x: -8, z: 63.6, rotY: 0 },
      { x: 8, z: 63.6, rotY: 0 },
      { x: 30, z: 63.6, rotY: 0 },
      { x: 50, z: 63.6, rotY: 0 },
      { x: 76.8, z: -42, rotY: Math.PI / 2 },
      { x: 76.8, z: -26, rotY: Math.PI / 2 },
      { x: 76.8, z: 26, rotY: Math.PI / 2 },
      { x: 76.8, z: 42, rotY: Math.PI / 2 },
      { x: -75.5, z: -26, rotY: -Math.PI / 2 },
      { x: -75.5, z: 26, rotY: -Math.PI / 2 }
    ];
    for (const l of lamps) {
      placeProp(lampGltf, l.x, l.z, 4.6, l.rotY, lawnY);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), warmLampGlowMat);
      bulb.position.set(l.x, lawnY + 4.35, l.z);
      ecoGroup.add(bulb);
    }
  } catch (error) {
    console.error('Failed to load eco-park landscaping:', error);
  }
}

// Launch loading of all 22 machines, conveyors, spurs, robots, logistics, trucks, HVAC, crew & eco-park
buildEndToEndFlowLinks();
for (const cfg of MACHINE_CONFIGS) {
  loadMachineModel(cfg);
}
loadDualInstancedConveyors();
loadRoboticArmCells();
loadWarehouseLogisticsProps();
loadExteriorTrucksAndHVAC();
loadAutonomousVehicles();
loadAnimatedCrewAndCobots();
loadEcoParkLandscaping();

// ==========================================
// 19. MACHINE RAYCASTING & POINTER INTERACTION
// ==========================================

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const downPos = { x: 0, y: 0 };

function getMachineFromEvent(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(machines, true);
  if (hits.length === 0) return null;

  let current = hits[0].object;
  while (current && !current.userData.id) {
    current = current.parent;
  }
  return current || null;
}

renderer.domElement.addEventListener('pointerdown', (event) => {
  downPos.x = event.clientX;
  downPos.y = event.clientY;
  cameraTween = null;
});

renderer.domElement.addEventListener('pointerup', (event) => {
  if (event.button !== 0) return;
  const dist = Math.hypot(event.clientX - downPos.x, event.clientY - downPos.y);
  if (dist > 5) return;

  const hitMachine = getMachineFromEvent(event);
  if (hitMachine) {
    selectMachine(hitMachine, false);
  } else {
    deselectMachine();
  }
});

renderer.domElement.addEventListener('pointermove', (event) => {
  if (event.buttons !== 0) return;
  const hitMachine = getMachineFromEvent(event);
  renderer.domElement.style.cursor = hitMachine ? 'pointer' : 'grab';
});

// ==========================================
// 20. UI EVENT BINDINGS
// ==========================================

toggleDashboardBtn.addEventListener('click', () => {
  dashboardEl.classList.toggle('collapsed');
  toggleDashboardBtn.textContent = dashboardEl.classList.contains('collapsed') ? '▸' : '▾';
});

closeMachineInfoBtn.addEventListener('click', () => {
  deselectMachine();
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    deselectMachine();
  }
});

conveyorSpeedInput.addEventListener('input', (event) => {
  conveyorState.speed = parseFloat(event.target.value);
  conveyorSpeedValueEl.textContent = `${conveyorState.speed.toFixed(1)} m/s`;
});

toggleConveyorBtn.addEventListener('click', () => {
  conveyorState.running = !conveyorState.running;
  updateDashboardUI();
});

toggleFleetBtn.addEventListener('click', () => {
  fleetRunning = !fleetRunning;
  updateDashboardUI();
});

toggleCrewBtn.addEventListener('click', () => {
  crewRunning = !crewRunning;
  updateDashboardUI();
});

toggleLinksBtn.addEventListener('click', () => {
  showFlowLinks = !showFlowLinks;
  flowLinksGroup.visible = showFlowLinks;
  updateFlowLinkHighlights();
  updateDashboardUI();
});

runAllBtn.addEventListener('click', () => {
  for (const machine of machines) {
    machine.userData.status = 'RUNNING';
    updateMachineBeacon(machine);
  }
  conveyorState.running = true;
  fleetRunning = true;
  updateDashboardUI();
});

stopAllBtn.addEventListener('click', () => {
  for (const machine of machines) {
    machine.userData.status = 'STOPPED';
    updateMachineBeacon(machine);
  }
  conveyorState.running = false;
  fleetRunning = false;
  updateDashboardUI();
});

resetCameraBtn.addEventListener('click', () => {
  if (cinematicMode) setCinematicMode(false);
  for (const b of presetButtons) {
    b.classList.toggle('active', b.dataset.preset === 'overview');
  }
  flyCameraTo(CAMERA_PRESETS.overview.pos, CAMERA_PRESETS.overview.target);
});

for (const btn of presetButtons) {
  btn.addEventListener('click', () => {
    const preset = CAMERA_PRESETS[btn.dataset.preset];
    if (!preset) return;
    if (cinematicMode) setCinematicMode(false);
    for (const b of presetButtons) {
      b.classList.toggle('active', b === btn);
    }
    flyCameraTo(preset.pos, preset.target);
  });
}

for (const pill of filterPills) {
  pill.addEventListener('click', () => {
    statusFilter = pill.dataset.filter;
    for (const p of filterPills) {
      p.classList.toggle('active', p === pill);
    }
    updateDashboardUI();
  });
}

for (const btn of stateButtons) {
  btn.addEventListener('click', () => {
    if (!selectedMachine) return;
    selectedMachine.userData.status = btn.dataset.state;
    updateMachineBeacon(selectedMachine);
    updateDashboardUI();
  });
}

// ==========================================
// 21. COUPLED SIMULATION & ANIMATION LOOP
// ==========================================

const timer = new THREE.Timer();
const conveyorTreadDummy = new THREE.Object3D();
let simAccumulator = 0;

function stepMachineSimulation(elapsed) {
  if (machines.length === 0) return;

  for (let i = 0; i < machines.length; i++) {
    const data = machines[i].userData;
    let targetTemp = data.operatingTemp;
    if (data.status === 'STOPPED') {
      targetTemp = data.ambientTemp;
    } else if (data.status === 'MAINTENANCE') {
      targetTemp = data.maintenanceTemp;
    }

    const wave =
      data.status === 'RUNNING'
        ? Math.sin(elapsed * 0.7 + i * 0.9) * 1.6
        : 0;

    const desired = targetTemp + wave;
    data.temperature += (desired - data.temperature) * 0.14;
    updateThermalOverlay(machines[i]);
  }

  updateDashboardUI();
}

function animate(time) {
  requestAnimationFrame(animate);

  timer.update(time);
  const rawDelta = timer.getDelta();
  const delta = Number.isFinite(rawDelta) ? Math.min(Math.max(rawDelta, 0), 0.1) : 0;
  const elapsed = Number.isFinite(timer.getElapsed()) ? timer.getElapsed() : 0;

  const currentSecond = Math.floor(elapsed);
  if (currentSecond !== commandSecond) {
    commandSecond = currentSecond;
    if (commandClockEl) {
      commandClockEl.textContent = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
    }
    if (commandHealthEl) {
      const activeCount = machines.filter((machine) => machine.userData.status === 'RUNNING').length;
      const health = machines.length ? 92 + (activeCount / machines.length) * 7.5 : 98.4;
      commandHealthEl.textContent = `HEALTH ${health.toFixed(1)}%`;
    }
  }

  if (cinematicMode) {
    cinematicTimer += delta;
    if (cinematicTimer >= 7.2) {
      cinematicTimer = 0;
      advanceCinematicTour();
    }
  }

  eventTimer += delta;
  if (eventTimer >= 5.8) {
    eventTimer = 0;
    pushPlantEvent();
  }

  // Smooth camera preset / focus tween
  if (cameraTween) {
    cameraTween.progress = Math.min(1, cameraTween.progress + delta * 2.2);
    const t = 1 - Math.pow(1 - cameraTween.progress, 3);
    camera.position.lerpVectors(cameraTween.startPos, cameraTween.endPos, t);
    controls.target.lerpVectors(cameraTween.startTarget, cameraTween.endTarget, t);
    if (cameraTween.progress >= 1) cameraTween = null;
  }

  // Coupled feeder spurs: each machine feeds parts onto its main conveyor ONLY when running
  for (const spur of feederSpurs) {
    const m = machineById.get(spur.machineId);
    const lineObj = conveyorState.lines.find((l) => l.name === spur.lineName);
    const mStatus = m ? m.userData.status : 'RUNNING';
    const canFeed = conveyorState.running && mStatus === 'RUNNING' && (!lineObj || !lineObj.blocked);

    if (mStatus === 'STOPPED') {
      spur.stripMat.color.setHex(0xf87171);
      spur.stripMat.emissive.setHex(0xf87171);
      spur.stripMat.emissiveIntensity = 0.7;
    } else if (mStatus === 'MAINTENANCE' || (lineObj && lineObj.blocked)) {
      spur.stripMat.color.setHex(0xffb547);
      spur.stripMat.emissive.setHex(0xffb547);
      spur.stripMat.emissiveIntensity = 0.85;
    } else {
      spur.stripMat.color.setHex(0x22d3a6);
      spur.stripMat.emissive.setHex(0x22d3a6);
      spur.stripMat.emissiveIntensity = conveyorState.running ? 1.15 : 0.4;
    }

    if (canFeed) {
      const rate = (conveyorState.speed / spur.length) * 0.45 * delta;
      for (const puck of spur.pucks) {
        puck.progress += rate;
        if (puck.progress >= 1) {
          puck.progress -= 1;
          machinedCount += 1;
        }
        puck.mesh.position.z =
          -spur.dirZ * (spur.length / 2 - 0.35) + spur.dirZ * (spur.length - 0.7) * puck.progress;
      }
    }
  }

  // Dual Conveyor Lines (end-to-end Intake -> Main Belt -> QC Cell -> Dock Bridge)
  if (conveyorState.running && products.length > 0) {
    const minX = -47.8;
    const maxX = 53.2;

    for (const product of products) {
      const line = conveyorState.lines[product.userData.lineIndex];
      if (line.blocked) continue; // QC Hold stops line flow!

      product.position.x += line.dir * conveyorState.speed * delta;

      const passedSensor =
        line.dir > 0
          ? product.position.x >= line.sensorX
          : product.position.x <= line.sensorX;

      if (!product.userData.countedThisPass && passedSensor) {
        product.userData.countedThisPass = true;
        productionCount += 1;
        qcPassedCount += 1;
        line.flashTimer = 0.22;
        productionCounterEl.innerHTML = `${productionCount} <span class="unit">units</span>`;
      }

      if (line.dir > 0 && product.position.x > maxX) {
        product.position.x = minX;
        product.userData.countedThisPass = false;
        dockedCount += 1;
      } else if (line.dir < 0 && product.position.x < minX) {
        product.position.x = maxX;
        product.userData.countedThisPass = false;
        dockedCount += 1;
      }
    }
  }

  for (const line of conveyorState.lines) {
    if (!line.treadMesh || !conveyorState.running || line.blocked) continue;

    line.treadOffset = (line.treadOffset + conveyorState.speed * delta) % line.treadSpacing;
    const minX = -conveyorState.length / 2;

    for (let i = 0; i < line.treadCount; i++) {
      const wrappedOffset =
        (i * line.treadSpacing + line.dir * line.treadOffset + conveyorState.length) %
        conveyorState.length;
      conveyorTreadDummy.position.set(minX + wrappedOffset, line.treadY, line.z);
      conveyorTreadDummy.updateMatrix();
      line.treadMesh.setMatrixAt(i, conveyorTreadDummy.matrix);
    }

    line.treadMesh.instanceMatrix.needsUpdate = true;
  }

  // Optical gate LED flashes (turns amber if QC cell holds the line)
  for (const line of conveyorState.lines) {
    if (!line.ledMat) continue;
    if (line.blocked) {
      line.ledMat.color.setHex(0xffb547);
      line.ledMat.emissive.setHex(0xffb547);
      line.ledMat.emissiveIntensity = 1.6;
    } else if (line.flashTimer > 0) {
      line.flashTimer = Math.max(0, line.flashTimer - delta);
      line.ledMat.color.setHex(0x22d3a6);
      line.ledMat.emissive.setHex(0x22d3a6);
      line.ledMat.emissiveIntensity = 2.1;
    } else {
      line.ledMat.color.setHex(0x38bdf8);
      line.ledMat.emissive.setHex(0x38bdf8);
      line.ledMat.emissiveIntensity = 0.75;
    }
  }

  // Dual overhead bridge cranes
  northCrane.position.x = Math.sin(elapsed * 0.1) * 40;
  southCrane.position.x = -Math.sin(elapsed * 0.085) * 40;

  // Connected Robot Arms: each arm follows its paired machine & conveyor interlock
  for (const rig of robotArmRigs) {
    const paired = machineById.get(rig.pairedMachineId);
    const lineObj = conveyorState.lines.find((l) => l.name === rig.line);
    const pairedStatus = paired ? paired.userData.status : 'RUNNING';
    const active = conveyorState.running && pairedStatus === 'RUNNING' && (!lineObj || !lineObj.blocked);

    const collarHex =
      pairedStatus === 'STOPPED'
        ? 0xf87171
        : pairedStatus === 'MAINTENANCE' || (lineObj && lineObj.blocked)
          ? 0xffb547
          : 0x38bdf8;
    rig.collarMat.color.setHex(collarHex);
    rig.collarMat.emissive.setHex(collarHex);

    if (active) {
      rig.arm.rotation.y = rig.baseRotY + Math.sin(elapsed * 1.3 + rig.phase) * 0.65;
    }
  }

  // Autonomous Shuttles (AMRs) & Forklifts
  if (fleetRunning) {
    for (const agv of agvShuttles) {
      agv.mesh.position.x += agv.dir * agv.speed * delta;
      if (agv.dir > 0 && agv.mesh.position.x > agv.maxX) agv.mesh.position.x = agv.minX;
      if (agv.dir < 0 && agv.mesh.position.x < agv.minX) agv.mesh.position.x = agv.maxX;
    }

    for (const fl of forklifts) {
      fl.mesh.position[fl.axis] += fl.dir * fl.speed * delta;
      if (fl.dir > 0 && fl.mesh.position[fl.axis] >= fl.max) {
        fl.mesh.position[fl.axis] = fl.max;
        fl.dir = -1;
        fl.mesh.rotation.y = fl.axis === 'z' ? Math.PI / 2 : Math.PI;
      } else if (fl.dir < 0 && fl.mesh.position[fl.axis] <= fl.min) {
        fl.mesh.position[fl.axis] = fl.min;
        fl.dir = 1;
        fl.mesh.rotation.y = fl.axis === 'z' ? -Math.PI / 2 : 0;
      }
      if (fl.beacon) {
        fl.beacon.visible = Math.sin(elapsed * 10) > -0.3;
      }
    }

    for (const courier of aerialCouriers) {
      courier.mesh.position.x += courier.direction * courier.speed * delta;
      if (courier.mesh.position.x >= courier.maxX) {
        courier.mesh.position.x = courier.maxX;
        courier.direction = -1;
        courier.mesh.rotation.y = Math.PI;
      } else if (courier.mesh.position.x <= courier.minX) {
        courier.mesh.position.x = courier.minX;
        courier.direction = 1;
        courier.mesh.rotation.y = 0;
      }

      const bob = Math.sin(elapsed * 1.8 + courier.phase);
      courier.mesh.position.y = courier.baseAltitude + bob * 0.06;
      courier.payload.position.y = courier.payloadBaseY + bob * 0.025;
      courier.strobe.visible = Math.sin(elapsed * 8 + courier.phase) > 0;

      for (const propeller of courier.propellers) {
        propeller.mesh.rotation.y += delta * 38 * propeller.direction;
      }
    }
  }

  // Animated Flow Link Pulses
  if (showFlowLinks) {
    for (const link of flowLinks) {
      if (!link.pulseMesh.visible) continue;
      const lineObj = link.line ? conveyorState.lines.find((l) => l.name === link.line) : null;
      const factor = conveyorState.running && (!lineObj || !lineObj.blocked) ? 1 : 0.15;
      link.t = (link.t + delta * link.speed * factor) % 1;
      if (!Number.isFinite(link.t) || link.t < 0) link.t = 0;
      link.curve.getPointAt(Math.min(0.999, link.t), link.pulseMesh.position);
    }
  }

  // Animated HVAC chillers
  for (const hvac of hvacMixers) {
    hvac.mixer.update(delta);
  }

  // Gentle outdoor breeze sway for trees & palms
  for (const foliage of swayingFoliage) {
    foliage.mesh.rotation.z = Math.sin(elapsed * 0.9 + foliage.phase) * 0.016;
  }

  // Animated Human Operators & Humanoid Cobots
  if (crewRunning) {
    for (const actor of actors) {
      actor.mixer.update(delta);
      if (actor.patrol) {
        const p = actor.patrol;
        actor.mesh.position[p.axis] += actor.dir * p.speed * delta;
        if (actor.dir > 0 && actor.mesh.position[p.axis] >= p.max) {
          actor.mesh.position[p.axis] = p.max;
          actor.dir = -1;
          actor.mesh.rotation.y = -Math.PI / 2;
        } else if (actor.dir < 0 && actor.mesh.position[p.axis] <= p.min) {
          actor.mesh.position[p.axis] = p.min;
          actor.dir = 1;
          actor.mesh.rotation.y = Math.PI / 2;
        }
      }
    }
  }

  // Machine selection ring pulse + subtle running vibration
  for (let i = 0; i < machines.length; i++) {
    const machine = machines[i];
    const data = machine.userData;
    if (data.selectionRing && data.selectionRing.visible) {
      const pulse = 1 + Math.sin(elapsed * 4) * 0.04;
      data.selectionRing.scale.set(pulse, pulse, 1);
    }

    if (data.status === 'RUNNING') {
      machine.position.x =
        data.basePosition[0] + Math.sin(elapsed * 32 + i * 1.3) * 0.004;
    } else {
      machine.position.x = data.basePosition[0];
    }
  }

  simAccumulator += delta;
  if (simAccumulator >= 0.6) {
    simAccumulator = 0;
    stepMachineSimulation(elapsed);
  }

  controls.update();
  renderer.render(scene, camera);
}

requestAnimationFrame(animate);

// ==========================================
// 22. RESPONSIVE RESIZE
// ==========================================

window.addEventListener('resize', () => {
  const width = window.innerWidth;
  const height = window.innerHeight;

  camera.aspect = width / height;
  camera.fov = width / height < 1.25 ? 58 : 48;
  camera.updateProjectionMatrix();

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
});
