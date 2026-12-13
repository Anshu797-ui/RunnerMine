
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

/* =========================================
   SHADOW RUN 3D — LOST MOUNTAINS
   Mobile optimized suspension bridge runner
========================================= */

const $ = id => document.getElementById(id);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc9df);
scene.fog = new THREE.Fog(0x9bc9df, 35, 125);

const camera = new THREE.PerspectiveCamera(
  58, innerWidth / innerHeight, .1, 180
);
camera.position.set(0, 4.2, 9.5);

const renderer = new THREE.WebGLRenderer({
  antialias: false,
  powerPreference: "high-performance"
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = false;

$("game").appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdaf3ff, 0x425044, 2));

const sun = new THREE.DirectionalLight(0xffe9cb, 1.7);
sun.position.set(-10, 20, 10);
scene.add(sun);

const material = (color, roughness = .9, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

const M = {
  wood: material(0x79553b),
  wood2: material(0x98704b),
  darkWood: material(0x3d2c20),
  rope: material(0x654a31),
  iron: material(0x536a76, .55, .3),
  snow: material(0xf4f8fa),
  rock: material(0x647681),
  grass: material(0x526d54),
  pine: material(0x24503d),
  bark: material(0x553b29),
  gold: material(0xffd34e, .35, .3),
  red: material(0xc84a3b),
  white: material(0xffffff)
};

const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const sphereGeo = new THREE.SphereGeometry(1, 8, 6);
const coneGeo = new THREE.ConeGeometry(1, 1, 6);
const cylinderGeo = new THREE.CylinderGeometry(.12, .16, 1, 6);

function addBox(parent, mat, x, y, z, sx, sy, sz) {
  const mesh = new THREE.Mesh(boxGeo, mat);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  parent.add(mesh);
  return mesh;
}

function addMesh(parent, geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  parent.add(mesh);
  return mesh;
}

/* ---------- MOUNTAINS ---------- */

const mountains = [];

for (let i = 0; i < 22; i++) {
  const side = i % 2 === 0 ? -1 : 1;
  const h = 17 + Math.random() * 18;

  const mountain = addMesh(
    scene,
    coneGeo,
    material(i % 3 === 0 ? 0x526b7c : 0x718795),
    side * (18 + Math.random() * 28),
    h / 2 - 1,
    -15 - Math.random() * 115,
    9 + Math.random() * 7,
    h,
    9 + Math.random() * 7
  );

  mountains.push(mountain);

  addMesh(
    mountain,
    coneGeo,
    M.snow,
    0,
    .65,
    0,
    .35,
    .3,
    .35
  );
}

/* ---------- CLOUDS ---------- */

const clouds = [];

for (let i = 0; i < 9; i++) {
  const group = new THREE.Group();

  for (let j = 0; j < 3; j++) {
    const puff = addMesh(
      group, sphereGeo, M.white,
      j * 1.2, Math.random() * .3, 0,
      1.4, .55, .8
    );

    puff.material.transparent = true;
    puff.material.opacity = .8;
  }

  group.position.set(
    (Math.random() - .5) * 50,
    12 + Math.random() * 9,
    -Math.random() * 120
  );

  scene.add(group);
  clouds.push(group);
}

/* ---------- TERRAIN ---------- */

for (const x of [-12, 12]) {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 180),
    M.grass
  );

  ground.rotation.x = -Math.PI / 2;
  ground.position.set(x, -1.25, -65);
  scene.add(ground);
}

/* ---------- INSTANCED FOREST ---------- */

const treeCount = 42;

const trunkInstances = new THREE.InstancedMesh(
  cylinderGeo, M.bark, treeCount
);

const leafInstances = new THREE.InstancedMesh(
  coneGeo, M.pine, treeCount
);

const treeData = [];
const dummy = new THREE.Object3D();

for (let i = 0; i < treeCount; i++) {
  const side = i % 2 === 0 ? -1 : 1;
  const x = side * (5.2 + Math.random() * 5.5);
  const z = -i * 3.8 - 5;
  const s = .7 + Math.random() * .55;

  treeData.push({ x, z, s });

  dummy.position.set(x, -.4 * s, z);
  dummy.scale.set(s, s, s);
  dummy.updateMatrix();
  trunkInstances.setMatrixAt(i, dummy.matrix);

  dummy.position.set(x, .65 * s, z);
  dummy.scale.set(s * 1.1, s * 1.8, s * 1.1);
  dummy.updateMatrix();
  leafInstances.setMatrixAt(i, dummy.matrix);
}

scene.add(trunkInstances, leafInstances);

/* ---------- MOVING SUSPENSION BRIDGE ---------- */

const bridgeSegments = [];
const SEGMENT_LENGTH = 8;
const SEGMENT_COUNT = 20;
const BRIDGE_LENGTH = SEGMENT_LENGTH * SEGMENT_COUNT;

function makeRope(parent, x, y, startZ, endZ) {
  const points = [];

  for (let i = 0; i <= 8; i++) {
    const t = i / 8;

    points.push(new THREE.Vector3(
      x,
      y - Math.sin(t * Math.PI) * .25,
      startZ + (endZ - startZ) * t
    ));
  }

  const curve = new THREE.CatmullRomCurve3(points);

  const rope = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 12, .055, 5, false),
    M.rope
  );

  parent.add(rope);
}

function createBridgeSegment(z) {
  const segment = new THREE.Group();

  // Continuous solid wooden deck
  addBox(
    segment, M.darkWood,
    0, -.48, 0,
    4.35, .3, SEGMENT_LENGTH
  );

  // Wooden planks
  for (let i = 0; i < 4; i++) {
    addBox(
      segment,
      i % 2 ? M.wood : M.wood2,
      0, -.28, 3 - i * 2,
      4.15, .13, 1.92
    );
  }

  // Side beams and moving ropes
  for (const side of [-1, 1]) {
    addBox(
      segment, M.darkWood,
      side * 2.1, -.02, 0,
      .18, .55, SEGMENT_LENGTH
    );

    makeRope(segment, side * 2.05, 2.1, 4, -4);

    // Vertical posts
    for (const zPos of [-4, 0, 4]) {
      addBox(
        segment, M.wood,
        side * 2.05, .85, zPos,
        .18, 2.1, .2
      );
    }

    // Hanging rope supports
    for (const zPos of [-3, -1, 1, 3]) {
      addBox(
        segment, M.rope,
        side * 2.05, 1.1, zPos,
        .055, 1.9, .055
      );
    }
  }

  segment.position.z = z;
  scene.add(segment);
  bridgeSegments.push(segment);
}

for (let i = 0; i < SEGMENT_COUNT; i++) {
  createBridgeSegment(8 - i * SEGMENT_LENGTH);
}

/* ---------- PLAYER ---------- */

const player = new THREE.Group();
scene.add(player);
player.position.set(0, 0, 4);

const rig = new THREE.Group();
rig.scale.set(1.28, 1.28, 1.28);
player.add(rig);

const skin = material(0xf0b989);
const shirt = material(0x168bb4);
const pants = material(0x202c46);
const hair = material(0x302019);
const eye = material(0x101820);

const head = new THREE.Group();
head.position.y = 2.15;
rig.add(head);

addBox(head, skin, 0, 0, 0, .72, .72, .65);
addBox(head, hair, 0, .35, 0, .76, .2, .69);
addBox(head, hair, -.28, .18, 0, .16, .3, .68);
addBox(head, hair, .28, .18, 0, .16, .3, .68);

// Face looks toward the running direction (-Z)
addBox(head, M.white, -.15, .05, -.335, .13, .13, .04);
addBox(head, M.white, .15, .05, -.335, .13, .13, .04);
addBox(head, eye, -.15, .05, -.36, .06, .08, .03);
addBox(head, eye, .15, .05, -.36, .06, .08, .03);

addBox(rig, shirt, 0, 1.35, 0, .82, .95, .48);

function makeLimb(x, y, mat, length, width) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, 0);
  rig.add(pivot);

  addBox(
    pivot, mat,
    0, -length / 2, 0,
    width, length, width
  );

  return pivot;
}

const leftArm = makeLimb(-.52, 1.68, shirt, .72, .23);
const rightArm = makeLimb(.52, 1.68, shirt, .72, .23);
const leftLeg = makeLimb(-.22, .9, pants, .78, .3);
const rightLeg = makeLimb(.22, .9, pants, .78, .3);

addBox(rig, M.darkWood, 0, 1.45, .32, .55, .58, .22);

/* ---------- FREE CHARACTER MARKET ---------- */

const characters = [
  { name: "Mountain Runner", shirt: 0x168bb4, pants: 0x202c46, hair: 0x302019 },
  { name: "Ice Warrior", shirt: 0x65cfff, pants: 0xe4f3ff, hair: 0x263c59 },
  { name: "Shadow Hunter", shirt: 0x333344, pants: 0x101018, hair: 0x090909 },
  { name: "Forest Explorer", shirt: 0x34734d, pants: 0x55432c, hair: 0x302019 },
  { name: "Fire Runner", shirt: 0xc43d30, pants: 0x29232a, hair: 0x492315 },
  { name: "Golden Explorer", shirt: 0xd6a72c, pants: 0x443b29, hair: 0x38251b }
];

let selectedCharacter = 0;

function applyCharacter(i) {
  selectedCharacter = i;
  shirt.color.setHex(characters[i].shirt);
  pants.color.setHex(characters[i].pants);
  hair.color.setHex(characters[i].hair);
}

function renderMarket() {
  const root = $("characters");
  root.innerHTML = "";

  characters.forEach((c, i) => {
    const row = document.createElement("div");
    row.className = "character";

    const label = document.createElement("span");
    label.textContent = c.name;

    const btn = document.createElement("button");
    btn.textContent = selectedCharacter === i
      ? "SELECTED"
      : "CHOOSE FREE";

    btn.onclick = () => {
      applyCharacter(i);
      renderMarket();
    };

    row.append(label, btn);
    root.append(row);
  });
}

/* ---------- WEATHER PARTICLES ---------- */

const particleCount = 100;
const particlePositions = new Float32Array(particleCount * 3);

for (let i = 0; i < particleCount; i++) {
  particlePositions[i * 3] = (Math.random() - .5) * 25;
  particlePositions[i * 3 + 1] = Math.random() * 14;
  particlePositions[i * 3 + 2] = -Math.random() * 90;
}

const particleGeo = new THREE.BufferGeometry();

particleGeo.setAttribute(
  "position",
  new THREE.BufferAttribute(particlePositions, 3)
);

const particleMat = new THREE.PointsMaterial({
  color: 0xffffff,
  size: .055,
  transparent: true,
  opacity: .7
});

const weatherParticles = new THREE.Points(
  particleGeo, particleMat
);

scene.add(weatherParticles);

let weatherMode = "AUTO";
let weatherType = "SNOW";
let weatherClock = 0;

function setWeather(type) {
  weatherType = type;
  $("weatherLabel").textContent = type;
  weatherParticles.visible = type !== "CLEAR";

  if (type === "RAIN") {
    particleMat.color.set(0x9bb8cc);
    particleMat.size = .035;
    scene.fog.color.set(0x536b7c);
  } else {
    particleMat.color.set(0xffffff);
    particleMat.size = .055;
    scene.fog.color.set(0x9bc9df);
  }
}

setWeather("SNOW");

/* ---------- SOUND ---------- */

let audio = null;
let soundEnabled = true;

function initAudio() {
  if (!audio) {
    audio = new (window.AudioContext || window.webkitAudioContext)();
  }

  if (audio.state === "suspended") audio.resume();
}

function tone(freq, end, duration, wave = "sine", volume = .08) {
  if (!audio || !soundEnabled) return;

  const osc = audio.createOscillator();
  const gain = audio.createGain();

  osc.type = wave;
  osc.frequency.setValueAtTime(freq, audio.currentTime);
  osc.frequency.exponentialRampToValueAtTime(
    Math.max(25, end),
    audio.currentTime + duration
  );

  gain.gain.setValueAtTime(volume, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    .001,
    audio.currentTime + duration
  );

  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + duration);
}

function sound(name) {
  if (name === "lane") tone(420, 300, .07);
  if (name === "jump") tone(250, 720, .2, "triangle");
  if (name === "slide") tone(200, 70, .18, "sawtooth", .04);

  if (name === "coin") {
    tone(650, 1050, .1);
    setTimeout(() => tone(900, 1300, .1), 60);
  }

  if (name === "crash") tone(120, 35, .3, "sawtooth", .12);
  if (name === "start") tone(300, 650, .25, "triangle");
}

/* ---------- OBSTACLES AND COINS ---------- */

const obstacles = [];
const coinItems = [];

function makeObstacle(type, lane, z) {
  const group = new THREE.Group();

  if (type === "rock") {
    addMesh(group, sphereGeo, M.rock, 0, .5, 0, .7, .65, .7);
  }

  if (type === "gate") {
    addBox(group, M.darkWood, 0, 1.1, 0, 1, .2, .45);
    addBox(group, M.darkWood, -.43, .55, 0, .16, 1.1, .45);
    addBox(group, M.darkWood, .43, .55, 0, .16, 1.1, .45);
    addBox(group, M.red, 0, 1.1, -.25, .5, .12, .04);
  }

  if (type === "log") {
    const log = addMesh(
      group,
      new THREE.CylinderGeometry(.24, .24, 1.6, 8),
      M.wood,
      0, .4, 0
    );
    log.rotation.z = Math.PI / 2;
  }

  if (type === "barrier") {
    addBox(group, M.red, 0, .45, 0, 1, .9, .3);
    addBox(group, M.white, 0, .5, -.17, 1, .13, .04);
  }

  if (type === "cart") {
    addBox(group, M.iron, 0, .5, 0, .9, .6, .7);
    addBox(group, M.red, 0, .85, 0, .7, .12, .5);
  }

  group.position.set(lane * 1.12, 0, z);
  scene.add(group);

  obstacles.push({ group, lane, type, hit: false });
}

function makeCoin(lane, z) {
  const coin = addMesh(
    scene,
    new THREE.TorusGeometry(.23, .07, 6, 12),
    M.gold,
    lane * 1.12, 1.25, z
  );

  coin.rotation.y = Math.PI / 2;
  coinItems.push(coin);
}

function spawn() {
  const lane = Math.floor(Math.random() * 3) - 1;
  const types = ["rock", "gate", "log", "barrier", "cart"];

  makeObstacle(
    types[Math.floor(Math.random() * types.length)],
    lane,
    -90
  );

  if (Math.random() > .3) {
    const coinLane = Math.floor(Math.random() * 3) - 1;

    for (let i = 0; i < 4; i++) {
      makeCoin(coinLane, -48 - i * 2.3);
    }
  }
}

/* ---------- GAME STATE ---------- */

let running = false;
let paused = false;
let score = 0;
let coinCount = 0;
let speed = 17;
let spawnTimer = 0;
let jumpTime = 0;
let slideTime = 0;
let lane = 0;
let targetX = 0;
let runClock = 0;
let hitCooldown = 0;
let crashPending = false;

function changeLane(dir) {
  const next = THREE.MathUtils.clamp(lane + dir, -1, 1);
  if (next === lane) return;

  lane = next;
  targetX = lane * 1.12;
  sound("lane");
}

function jump() {
  if (!running || paused || jumpTime > 0 || slideTime > 0) return;

  jumpTime = .85;
  sound("jump");
}

function slide() {
  if (!running || paused || slideTime > 0 || jumpTime > 0) return;

  slideTime = .7;
  sound("slide");
}

/* ---------- PLAYER ANIMATION ---------- */

let playerY = 0;

function animatePlayer(dt) {
  runClock += dt;

  const jumping = jumpTime > 0;
  const sliding = slideTime > 0;

  if (jumping) {
    jumpTime -= dt;
    const t = 1 - Math.max(0, jumpTime) / .85;
    playerY = Math.sin(t * Math.PI) * 2;
  } else {
    playerY = THREE.MathUtils.damp(playerY, 0, 10, dt);
  }

  if (sliding) {
    slideTime -= dt;

    rig.scale.y = THREE.MathUtils.damp(rig.scale.y, .62, 14, dt);
    rig.rotation.x = THREE.MathUtils.damp(rig.rotation.x, .22, 12, dt);

    leftLeg.rotation.x = -1;
    rightLeg.rotation.x = -1;
    leftArm.rotation.x = -1.1;
    rightArm.rotation.x = -1.1;
  } else if (jumping) {
    rig.scale.y = THREE.MathUtils.damp(rig.scale.y, 1, 12, dt);
    rig.rotation.x = -.08;

    leftLeg.rotation.x = -.75;
    rightLeg.rotation.x = .75;
    leftArm.rotation.x = -1.8;
    rightArm.rotation.x = -1.8;
  } else {
    rig.scale.y = THREE.MathUtils.damp(rig.scale.y, 1, 12, dt);
    rig.rotation.x = THREE.MathUtils.damp(rig.rotation.x, 0, 12, dt);

    const swing = Math.sin(runClock * 12);

    leftLeg.rotation.x = swing * .65;
    rightLeg.rotation.x = -swing * .65;
    leftArm.rotation.x = -swing * .55;
    rightArm.rotation.x = swing * .55;
  }

  player.position.y = playerY;

  player.position.x = THREE.MathUtils.damp(
    player.position.x, targetX, 13, dt
  );

  player.rotation.z = THREE.MathUtils.damp(
    player.rotation.z,
    (targetX - player.position.x) * -.13,
    9, dt
  );
}

/* ---------- COLLISION ---------- */

function collision() {
  if (hitCooldown > 0 || crashPending) return;

  for (const o of obstacles) {
    if (o.hit) continue;

    const near = Math.abs(
      o.group.position.z - player.position.z
    ) < 1;

    const sameLane = Math.abs(
      o.group.position.x - player.position.x
    ) < .58;

    if (!near || !sameLane) continue;

    const avoided = o.type === "gate"
      ? slideTime > 0
      : jumpTime > .15;

    if (!avoided) {
      o.hit = true;
      hitCooldown = 1;
      crashPending = true;
      sound("crash");

      setTimeout(() => {
        if (running) endGame();
      }, 350);

      break;
    }
  }
}

/* ---------- WORLD UPDATE ---------- */

function updateWorld(dt) {
  speed = Math.min(25, speed + dt * .08);

  score += dt * 12;
  $("score").textContent = Math.floor(score);

  spawnTimer += dt;

  if (spawnTimer > 1.5) {
    spawnTimer = 0;
    spawn();
  }

  // Entire bridge segment moves together:
  // deck, ropes, posts and hanging supports.
  for (const segment of bridgeSegments) {
    segment.position.z += speed * dt;

    if (segment.position.z > 12) {
      segment.position.z -= BRIDGE_LENGTH;
    }
  }

  // Forest movement
  for (let i = 0; i < treeCount; i++) {
    treeData[i].z += speed * dt * .8;

    if (treeData[i].z > 15) {
      treeData[i].z -= 160;
    }

    const t = treeData[i];

    dummy.position.set(t.x, -.4 * t.s, t.z);
    dummy.scale.set(t.s, t.s, t.s);
    dummy.updateMatrix();
    trunkInstances.setMatrixAt(i, dummy.matrix);

    dummy.position.set(t.x, .65 * t.s, t.z);
    dummy.scale.set(t.s * 1.1, t.s * 1.8, t.s * 1.1);
    dummy.updateMatrix();
    leafInstances.setMatrixAt(i, dummy.matrix);
  }

  trunkInstances.instanceMatrix.needsUpdate = true;
  leafInstances.instanceMatrix.needsUpdate = true;

  // Mountains
  for (const m of mountains) {
    m.position.z += speed * dt * .035;
    if (m.position.z > 35) m.position.z = -140;
  }

  // Clouds
  for (const c of clouds) {
    c.position.z += speed * dt * .12;
    if (c.position.z > 20) c.position.z = -135;
  }

  // Obstacles
  for (const o of obstacles) {
    o.group.position.z += speed * dt;
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    if (obstacles[i].group.position.z > 14) {
      scene.remove(obstacles[i].group);
      obstacles.splice(i, 1);
    }
  }

  // Coins
  for (const c of coinItems) {
    c.position.z += speed * dt;
    c.rotation.z += dt * 2.5;

    if (
      Math.abs(c.position.z - player.position.z) < .9 &&
      Math.abs(c.position.x - player.position.x) < .65 &&
      c.visible
    ) {
      coinCount++;
      $("coins").textContent = coinCount;
      sound("coin");
      c.visible = false;
    }
  }

  for (let i = coinItems.length - 1; i >= 0; i--) {
    if (coinItems[i].position.z > 14) {
      scene.remove(coinItems[i]);
      coinItems.splice(i, 1);
    }
  }

  // Weather movement
  if (weatherParticles.visible) {
    const p = particleGeo.attributes.position;

    for (let i = 0; i < particleCount; i++) {
      let z = p.getZ(i) + speed * dt * .7;
      let y = p.getY(i) - dt * (weatherType === "RAIN" ? 8 : 2);

      if (z > 10 || y < 0) {
        z = -80 - Math.random() * 20;
        y = 4 + Math.random() * 12;
      }

      p.setZ(i, z);
      p.setY(i, y);
    }

    p.needsUpdate = true;
  }

  if (weatherMode === "AUTO") {
    weatherClock += dt;

    if (weatherClock > 32) {
      weatherClock = 0;

      const next = weatherType === "SNOW"
        ? "CLEAR"
        : weatherType === "CLEAR"
          ? "RAIN"
          : "SNOW";

      setWeather(next);
    }
  }

  if (hitCooldown > 0) hitCooldown -= dt;
}

/* ---------- CAMERA ---------- */

function updateCamera(dt) {
  const targetCameraX = player.position.x * .22;

  camera.position.x = THREE.MathUtils.damp(
    camera.position.x, targetCameraX, 5, dt
  );

  camera.position.y = THREE.MathUtils.damp(
    camera.position.y, 4.2 + playerY * .12, 5, dt
  );

  camera.lookAt(
    player.position.x * .15,
    1.15 + playerY * .25,
    -5
  );
}

/* ---------- SCREENS AND GAME FLOW ---------- */

const screens = [
  "menu", "pause", "over", "market",
  "settings", "errorScreen"
];

function show(name) {
  for (const id of screens) {
    $(id).classList.toggle("hidden", id !== name);
  }

  $("hud").classList.toggle("hidden", name !== "playing");
  $("weatherLabel").classList.toggle("hidden", name !== "playing");
}

function clearObjects() {
  for (const o of obstacles) scene.remove(o.group);
  for (const c of coinItems) scene.remove(c);

  obstacles.length = 0;
  coinItems.length = 0;
}

function startGame() {
  initAudio();
  sound("start");

  clearObjects();

  score = 0;
  coinCount = 0;
  speed = 17;
  spawnTimer = 0;
  jumpTime = 0;
  slideTime = 0;
  lane = 0;
  targetX = 0;
  player.position.set(0, 0, 4);
  playerY = 0;
  hitCooldown = 0;
  crashPending = false;

  rig.scale.set(1.28, 1.28, 1.28);
  rig.rotation.set(0, 0, 0);

  $("score").textContent = "0";
  $("coins").textContent = "0";

  running = true;
  paused = false;

  show("playing");
}

function endGame() {
  running = false;
  paused = false;

  $("finalScore").textContent = Math.floor(score);
  show("over");
}

function pauseGame() {
  if (!running) return;

  paused = true;
  show("pause");
}

function resumeGame() {
  if (!running) return;

  paused = false;
  show("playing");
}

function goHome() {
  running = false;
  paused = false;
  clearObjects();
  show("menu");
}

/* ---------- BUTTONS ---------- */

$("startBtn").onclick = startGame;
$("retryBtn").onclick = startGame;
$("pauseBtn").onclick = pauseGame;
$("resumeBtn").onclick = resumeGame;
$("homeBtn").onclick = goHome;
$("overHomeBtn").onclick = goHome;

$("marketBtn").onclick = () => {
  renderMarket();
  show("market");
};

$("marketBack").onclick = () => show("menu");

$("settingsBtn").onclick = () => show("settings");
$("settingsBack").onclick = () => show("menu");

$("soundToggle").onchange = e => {
  soundEnabled = e.target.checked;
};

$("weatherToggle").onchange = e => {
  weatherMode = e.target.value;
  weatherClock = 0;

  if (weatherMode !== "AUTO") {
    setWeather(weatherMode);
  }
};

$("qualityToggle").onchange = e => {
  const high = e.target.value === "high";
  renderer.setPixelRatio(
    Math.min(devicePixelRatio || 1, high ? 1.2 : .8)
  );
};

/* ---------- SWIPE CONTROLS ---------- */

let touchStartX = 0;
let touchStartY = 0;

renderer.domElement.addEventListener("touchstart", e => {
  const t = e.changedTouches[0];
  touchStartX = t.clientX;
  touchStartY = t.clientY;
}, { passive: true });

renderer.domElement.addEventListener("touchend", e => {
  if (!running || paused) return;

  const t = e.changedTouches[0];
  const dx = t.clientX - touchStartX;
  const dy = t.clientY - touchStartY;

  if (Math.max(Math.abs(dx), Math.abs(dy)) < 25) return;

  if (Math.abs(dx) > Math.abs(dy)) {
    changeLane(dx > 0 ? 1 : -1);
  } else if (dy < 0) {
    jump();
  } else {
    slide();
  }
}, { passive: true });

/* ---------- KEYBOARD TEST CONTROLS ---------- */

addEventListener("keydown", e => {
  if (!running || paused) return;

  if (e.key === "ArrowLeft") changeLane(-1);
  if (e.key === "ArrowRight") changeLane(1);
  if (e.key === "ArrowUp") jump();
  if (e.key === "ArrowDown") slide();
});

/* ---------- GAME LOOP ---------- */

let previousTime = 0;

function animate(time) {
  requestAnimationFrame(animate);

  const dt = Math.min((time - previousTime) / 1000 || 0, .035);
  previousTime = time;

  if (running && !paused) {
    animatePlayer(dt);
    updateWorld(dt);
    collision();
    updateCamera(dt);
  }

  renderer.render(scene, camera);
}

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(
    Math.min(devicePixelRatio || 1, 1.2)
  );
});

show("menu");
requestAnimationFrame(animate);
