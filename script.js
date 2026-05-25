// ==========================================
// NASA CINEMATIC SOLAR SYSTEM
// Three.js Solar System Simulation
// ==========================================

// ------------------------------------------
// IMPORTS
// ------------------------------------------

import * as THREE from "three";

import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";

import { RenderPass } from "three/addons/postprocessing/RenderPass.js";

import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

// ==========================================
// GLOBAL VARIABLES
// ==========================================

let scene;
let camera;
let renderer;
let composer;
let controls;
let clock;

let simulationSpeed = 1;
let isPaused = false;
let showOrbits = true;
let showLabels = true;
let autoRotate = false;

const planets = [];
const planetLabels = [];

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

const textureLoader = new THREE.TextureLoader();

const ui = {
  selectedPlanet: document.getElementById("selectedPlanet"),
  fpsCounter: document.getElementById("fpsCounter"),
  speedValue: document.getElementById("speedValue"),
  planetInfo: document.getElementById("planetInfo"),
};

const minimapCanvas = document.getElementById("minimap");
const minimapCtx = minimapCanvas.getContext("2d");

// ==========================================
// SCENE SETUP
// ==========================================

// ==========================================
// INIT
// ==========================================

function init() {

  clock = new THREE.Clock();

  // Scene
  scene = new THREE.Scene();

  scene.fog = new THREE.FogExp2(0x000000, 0.00008);

  // Camera
  camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    50000
  );

  camera.position.set(0, 120, 320);

  // Renderer
  renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance"
  });

  renderer.setSize(window.innerWidth, window.innerHeight);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  renderer.shadowMap.enabled = true;

  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  renderer.outputColorSpace = THREE.SRGBColorSpace;

  document.body.appendChild(renderer.domElement);

  // Controls
  controls = new OrbitControls(camera, renderer.domElement);

  controls.enableDamping = true;

  controls.dampingFactor = 0.05;

  controls.minDistance = 20;

  controls.maxDistance = 5000;

  controls.autoRotateSpeed = 0.5;

  // Lighting
  setupLights();

  // Background
  createStarField();

  createNebula();

  createGalaxyDisk();

  createBlackHole();

  // Solar System
  createSun();

  createPlanets();

  createAsteroidBelt();

  createComets();

  createMeteorShower();

  // Post Processing
  setupPostProcessing();

  // UI
  setupUI();

  // Events
  window.addEventListener("resize", onWindowResize);

  window.addEventListener("click", onMouseClick);

  window.addEventListener("dblclick", onDoubleClick);

  // Loader
  setTimeout(() => {
    const loader = document.getElementById("loader");

    loader.style.opacity = "0";

    setTimeout(() => {
      loader.style.display = "none";
    }, 1000);

  }, 2500);
}

// ==========================================
// LIGHTING
// ==========================================

function setupLights() {

  const ambient = new THREE.AmbientLight(0x404040, 1.2);

  scene.add(ambient);

  const sunLight = new THREE.PointLight(0xffffff, 5, 0, 0);

  sunLight.castShadow = true;

  sunLight.shadow.mapSize.width = 4096;
  sunLight.shadow.mapSize.height = 4096;

  scene.add(sunLight);

  const hemi = new THREE.HemisphereLight(0x88aaff, 0x080820, 0.6);

  scene.add(hemi);
}

// ==========================================
// STARFIELD
// ==========================================

function createStarField() {

  const geometry = new THREE.BufferGeometry();

  const vertices = [];

  for (let i = 0; i < 200000; i++) {

    vertices.push(
      THREE.MathUtils.randFloatSpread(40000),
      THREE.MathUtils.randFloatSpread(40000),
      THREE.MathUtils.randFloatSpread(40000)
    );
  }

  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices, 3)
  );

  const material = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 2,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
  });

  const stars = new THREE.Points(geometry, material);

  scene.add(stars);
}

// ==========================================
// NEBULA
// ==========================================

function createNebula() {

  const geometry = new THREE.BufferGeometry();

  const vertices = [];

  const colors = [];

  for (let i = 0; i < 10000; i++) {

    vertices.push(
      THREE.MathUtils.randFloatSpread(10000),
      THREE.MathUtils.randFloatSpread(6000),
      THREE.MathUtils.randFloatSpread(10000)
    );

    colors.push(
      Math.random(),
      Math.random() * 0.5,
      1
    );
  }

  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices, 3)
  );

  geometry.setAttribute(
    "color",
    new THREE.Float32BufferAttribute(colors, 3)
  );

  const material = new THREE.PointsMaterial({
    size: 20,
    vertexColors: true,
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const nebula = new THREE.Points(geometry, material);

  scene.add(nebula);
}

// ==========================================
// GALAXY DISC
// ==========================================

function createGalaxyDisk() {

  const geometry = new THREE.RingGeometry(12000, 15000, 128);

  const material = new THREE.MeshBasicMaterial({
    color: 0x4444ff,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.05
  });

  const galaxy = new THREE.Mesh(geometry, material);

  galaxy.rotation.x = Math.PI / 2;

  scene.add(galaxy);
}

// ==========================================
// BLACK HOLE
// ==========================================

function createBlackHole() {

  const geometry = new THREE.SphereGeometry(100, 32, 32);

  const material = new THREE.MeshBasicMaterial({
    color: 0x000000
  });

  const hole = new THREE.Mesh(geometry, material);

  hole.position.set(-5000, 1000, -8000);

  scene.add(hole);
}

// ==========================================
// SUN
// ==========================================

function createSun() {
  const geometry = new THREE.SphereGeometry(25, 64, 64);

  const material = new THREE.MeshStandardMaterial({
    color: 0xffb13b,
    emissive: 0xffaa00,
    emissiveIntensity: 2.8,
  });

  const sun = new THREE.Mesh(geometry, material);

  sun.name = "Sun";

  scene.add(sun);

  // Corona
  const coronaGeo = new THREE.SphereGeometry(32, 64, 64);

  const coronaMat = new THREE.MeshBasicMaterial({
    color: 0xffcc66,
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
  });

  const corona = new THREE.Mesh(coronaGeo, coronaMat);

  sun.add(corona);

  planets.push({
    mesh: sun,
    pivot: null,
    orbitSpeed: 0,
    rotationSpeed: 0.002,
    name: "Sun",
    info: "The central star of the Solar System.",
  });
}

// ==========================================
// PLANET DATA
// ==========================================

const PLANET_DATA = [

  {
    name: "Mercury",
    size: 3,
    distance: 40,
    orbitSpeed: 0.04,
    rotationSpeed: 0.004,
    texture: "https://threejs.org/examples/textures/planets/mercury.jpg",
    color: 0xaaaaaa,
  },

  {
    name: "Venus",
    size: 5,
    distance: 60,
    orbitSpeed: 0.015,
    rotationSpeed: 0.002,
    texture: "https://threejs.org/examples/textures/planets/venus.jpg",
    color: 0xffaa66,
  },

  {
    name: "Earth",
    size: 5.5,
    distance: 85,
    orbitSpeed: 0.01,
    rotationSpeed: 0.02,
    texture: "https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg",
    color: 0x3399ff,
  },

  {
    name: "Mars",
    size: 4,
    distance: 110,
    orbitSpeed: 0.008,
    rotationSpeed: 0.018,
    texture: "https://threejs.org/examples/textures/planets/mars_1k_color.jpg",
    color: 0xff5533,
  },

  {
    name: "Jupiter",
    size: 13,
    distance: 160,
    orbitSpeed: 0.002,
    rotationSpeed: 0.04,
    texture: "https://threejs.org/examples/textures/planets/jupiter.jpg",
    color: 0xffaa88,
  },

  {
    name: "Saturn",
    size: 11,
    distance: 230,
    orbitSpeed: 0.0009,
    rotationSpeed: 0.03,
    texture: "https://threejs.org/examples/textures/planets/saturn.jpg",
    color: 0xffddaa,
  },

  {
    name: "Uranus",
    size: 9,
    distance: 300,
    orbitSpeed: 0.0004,
    rotationSpeed: 0.02,
    texture: "https://threejs.org/examples/textures/planets/uranus.jpg",
    color: 0x66ffff,
  },

  {
    name: "Neptune",
    size: 8,
    distance: 360,
    orbitSpeed: 0.0001,
    rotationSpeed: 0.018,
    texture: "https://threejs.org/examples/textures/planets/neptune.jpg",
    color: 0x3366ff,
  },
];

init();
animate();

// ==========================================
// CREATE PLANETS
// ==========================================

function createPlanets() {

  PLANET_DATA.forEach(data => {

    const pivot = new THREE.Object3D();

    scene.add(pivot);

    const texture = textureLoader.load(data.texture);

    const geometry = new THREE.SphereGeometry(data.size, 64, 64);

    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 1,
      metalness: 0,
    });

    const planet = new THREE.Mesh(geometry, material);

    planet.castShadow = true;

    planet.receiveShadow = true;

    planet.position.x = data.distance;

    planet.name = data.name;

    pivot.add(planet);

    // Orbit Line
    const orbitGeo = new THREE.BufferGeometry();

    const points = [];

    for (let i = 0; i <= 128; i++) {

      const angle = (i / 128) * Math.PI * 2;

      points.push(
        new THREE.Vector3(
          Math.cos(angle) * data.distance,
          0,
          Math.sin(angle) * data.distance
        )
      );
    }

    orbitGeo.setFromPoints(points);

    const orbitMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.15,
    });

    const orbit = new THREE.LineLoop(orbitGeo, orbitMat);

    scene.add(orbit);

    // Label
    createPlanetLabel(planet, data.name);

    // Earth Effects
    if (data.name === "Earth") {
      createEarthEffects(planet);
      createMoon(planet);
    }

    // Saturn Rings
    if (data.name === "Saturn") {
      createSaturnRings(planet);
    }

    // Jupiter Moons
    if (data.name === "Jupiter") {
      createJupiterMoons(planet);
    }

    planets.push({
      mesh: planet,
      pivot,
      orbit,
      orbitSpeed: data.orbitSpeed,
      rotationSpeed: data.rotationSpeed,
      name: data.name,
      info: `${data.name} is orbiting the Sun.`,
    });
  });
}

// ==========================================
// LABELS
// ==========================================

function createPlanetLabel(planet, name) {

  const div = document.createElement("div");

  div.className = "planet-label";

  div.innerText = name;

  document.body.appendChild(div);

  planetLabels.push({
    element: div,
    object: planet,
  });
}

// ==========================================
// EARTH EFFECTS
// ==========================================

function createEarthEffects(earth) {

  // Atmosphere
  const atmosphereGeo = new THREE.SphereGeometry(6, 64, 64);

  const atmosphereMat = new THREE.MeshBasicMaterial({
    color: 0x44aaff,
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
  });

  const atmosphere = new THREE.Mesh(atmosphereGeo, atmosphereMat);

  earth.add(atmosphere);

  // Clouds
  const cloudTexture = textureLoader.load(
    "https://threejs.org/examples/textures/planets/earth_clouds_1024.png"
  );

  const cloudGeo = new THREE.SphereGeometry(5.7, 64, 64);

  const cloudMat = new THREE.MeshStandardMaterial({
    map: cloudTexture,
    transparent: true,
    opacity: 0.8,
  });

  const clouds = new THREE.Mesh(cloudGeo, cloudMat);

  earth.add(clouds);

  earth.userData.clouds = clouds;
}

// ==========================================
// MOON
// ==========================================

function createMoon(earth) {

  const moonPivot = new THREE.Object3D();

  earth.add(moonPivot);

  const texture = textureLoader.load(
    "https://threejs.org/examples/textures/planets/moon_1024.jpg"
  );

  const geometry = new THREE.SphereGeometry(1.2, 32, 32);

  const material = new THREE.MeshStandardMaterial({
    map: texture,
  });

  const moon = new THREE.Mesh(geometry, material);

  moon.position.x = 12;

  moonPivot.add(moon);

  earth.userData.moonPivot = moonPivot;
}

// ==========================================
// SATURN RINGS
// ==========================================

function createSaturnRings(planet) {

  const ringGeo = new THREE.RingGeometry(16, 26, 128);

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xd8c29d,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.7,
  });

  const ring = new THREE.Mesh(ringGeo, ringMat);

  ring.rotation.x = Math.PI / 2;

  planet.add(ring);
}

// ==========================================
// JUPITER MOONS
// ==========================================

function createJupiterMoons(jupiter) {

  const moonNames = ["Io", "Europa", "Ganymede", "Callisto"];

  moonNames.forEach((name, index) => {

    const pivot = new THREE.Object3D();

    jupiter.add(pivot);

    const geometry = new THREE.SphereGeometry(1, 16, 16);

    const material = new THREE.MeshStandardMaterial({
      color: 0xffffff
    });

    const moon = new THREE.Mesh(geometry, material);

    moon.position.x = 18 + index * 4;

    pivot.add(moon);

    moon.userData.speed = 0.01 + index * 0.005;

    jupiter.userData[name] = pivot;
  });
}

// ==========================================
// ASTEROID BELT
// ==========================================

function createAsteroidBelt() {

  const asteroidGroup = new THREE.Group();

  for (let i = 0; i < 4000; i++) {

    const geometry = new THREE.IcosahedronGeometry(
      Math.random() * 0.5 + 0.1,
      0
    );

    const material = new THREE.MeshStandardMaterial({
      color: 0x888888
    });

    const asteroid = new THREE.Mesh(geometry, material);

    const radius = THREE.MathUtils.randFloat(125, 150);

    const angle = Math.random() * Math.PI * 2;

    asteroid.position.set(
      Math.cos(angle) * radius,
      THREE.MathUtils.randFloatSpread(4),
      Math.sin(angle) * radius
    );

    asteroid.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );

    asteroidGroup.add(asteroid);
  }

  scene.add(asteroidGroup);
}

// ==========================================
// COMETS
// ==========================================

function createComets() {

  for (let i = 0; i < 3; i++) {

    const geometry = new THREE.SphereGeometry(1.5, 16, 16);

    const material = new THREE.MeshBasicMaterial({
      color: 0xaaddff
    });

    const comet = new THREE.Mesh(geometry, material);

    comet.position.set(
      -1000 - i * 500,
      100,
      0
    );

    comet.userData.speed = 1 + i * 0.5;

    scene.add(comet);

    planets.push({
      mesh: comet,
      pivot: null,
      orbitSpeed: 0,
      rotationSpeed: 0,
      comet: true,
    });
  }
}

// ==========================================
// METEOR SHOWER
// ==========================================

function createMeteorShower() {

  const geometry = new THREE.BufferGeometry();

  const vertices = [];

  for (let i = 0; i < 1000; i++) {

    vertices.push(
      THREE.MathUtils.randFloatSpread(4000),
      THREE.MathUtils.randFloatSpread(4000),
      THREE.MathUtils.randFloatSpread(4000)
    );
  }

  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices, 3)
  );

  const material = new THREE.PointsMaterial({
    color: 0xffaa55,
    size: 3,
    transparent: true,
    opacity: 0.8,
  });

  const meteors = new THREE.Points(geometry, material);

  scene.add(meteors);
}

// ==========================================
// POST PROCESSING
// ==========================================

function setupPostProcessing() {

  composer = new EffectComposer(renderer);

  const renderPass = new RenderPass(scene, camera);

  composer.addPass(renderPass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    1.8,
    0.4,
    0.85
  );

  composer.addPass(bloomPass);

  window.bloomPass = bloomPass;
}

// ==========================================
// UI
// ==========================================

function setupUI() {

  document.getElementById("toggleOrbits")
    .addEventListener("click", () => {

      showOrbits = !showOrbits;

      planets.forEach(p => {
        if (p.orbit) {
          p.orbit.visible = showOrbits;
        }
      });
    });

  document.getElementById("toggleLabels")
    .addEventListener("click", () => {

      showLabels = !showLabels;

      planetLabels.forEach(label => {
        label.element.style.display = showLabels ? "block" : "none";
      });
    });

  document.getElementById("togglePause")
    .addEventListener("click", () => {

      isPaused = !isPaused;
    });

  document.getElementById("autoRotateBtn")
    .addEventListener("click", () => {

      autoRotate = !autoRotate;

      controls.autoRotate = autoRotate;
    });

  document.getElementById("speedSlider")
    .addEventListener("input", e => {

      simulationSpeed = parseFloat(e.target.value);

      ui.speedValue.innerText = simulationSpeed.toFixed(1) + "x";
    });

  document.getElementById("bloomSlider")
    .addEventListener("input", e => {

      window.bloomPass.strength = parseFloat(e.target.value);
    });
}

// ==========================================
// ANIMATION LOOP
// ==========================================

let frameCount = 0;
let lastFPSUpdate = performance.now();

function animate() {

  requestAnimationFrame(animate);

  const delta = clock.getDelta();

  if (!isPaused) {

    planets.forEach(obj => {

      if (obj.pivot) {
        obj.pivot.rotation.y += obj.orbitSpeed * simulationSpeed;
      }

      if (obj.mesh) {
        obj.mesh.rotation.y += obj.rotationSpeed;
      }

      // Earth clouds
      if (obj.mesh?.userData?.clouds) {
        obj.mesh.userData.clouds.rotation.y += 0.0008;
      }

      // Earth moon
      if (obj.mesh?.userData?.moonPivot) {
        obj.mesh.userData.moonPivot.rotation.y += 0.01;
      }

      // Jupiter moons
      ["Io", "Europa", "Ganymede", "Callisto"].forEach(name => {

        const moonPivot = obj.mesh?.userData?.[name];

        if (moonPivot) {
          moonPivot.rotation.y += moonPivot.children[0].userData?.speed || 0.01;
        }
      });

      // Comets
      if (obj.comet) {

        obj.mesh.position.x += obj.mesh.userData.speed;

        obj.mesh.position.z += Math.sin(Date.now() * 0.001) * 0.5;

        if (obj.mesh.position.x > 1500) {
          obj.mesh.position.x = -1500;
        }
      }
    });
  }

  controls.update();

  updateLabels();

  updateMiniMap();

  composer.render();

  // FPS
  frameCount++;

  const now = performance.now();

  if (now - lastFPSUpdate >= 1000) {

    ui.fpsCounter.innerText = frameCount;

    frameCount = 0;

    lastFPSUpdate = now;
  }
}

// ==========================================
// LABEL POSITION UPDATE
// ==========================================

function updateLabels() {

  planetLabels.forEach(label => {

    const pos = label.object.position.clone();

    label.object.getWorldPosition(pos);

    pos.project(camera);

    const x = (pos.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-pos.y * 0.5 + 0.5) * window.innerHeight;

    label.element.style.transform =
      `translate(-50%, -50%) translate(${x}px, ${y}px)`;
  });
}

// ==========================================
// MINIMAP
// ==========================================

function updateMiniMap() {

  minimapCanvas.width = 220;
  minimapCanvas.height = 220;

  minimapCtx.clearRect(0, 0, 220, 220);

  minimapCtx.fillStyle = "#000";

  minimapCtx.fillRect(0, 0, 220, 220);

  minimapCtx.fillStyle = "yellow";

  minimapCtx.beginPath();

  minimapCtx.arc(110, 110, 6, 0, Math.PI * 2);

  minimapCtx.fill();

  planets.forEach(p => {

    if (!p.mesh || p.name === "Sun") return;

    const worldPos = new THREE.Vector3();

    p.mesh.getWorldPosition(worldPos);

    minimapCtx.fillStyle = "#00d9ff";

    minimapCtx.beginPath();

    minimapCtx.arc(
      110 + worldPos.x * 0.2,
      110 + worldPos.z * 0.2,
      2,
      0,
      Math.PI * 2
    );

    minimapCtx.fill();
  });
}

// ==========================================
// PLANET INTERACTION
// ==========================================

function onMouseClick(event) {

  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;

  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);

  const intersects = raycaster.intersectObjects(
    planets.map(p => p.mesh)
  );

  if (intersects.length > 0) {

    const obj = intersects[0].object;

    ui.selectedPlanet.innerText = obj.name;

    ui.planetInfo.innerHTML = `
      <h2>${obj.name}</h2>
      <p>Advanced NASA cinematic simulation object.</p>
      <p>Interactive celestial body with dynamic orbit and lighting.</p>
    `;
  }
}

// ==========================================
// DOUBLE CLICK ZOOM
// ==========================================

function onDoubleClick(event) {

  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;

  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);

  const intersects = raycaster.intersectObjects(
    planets.map(p => p.mesh)
  );

  if (intersects.length > 0) {

    const target = intersects[0].object;

    const pos = new THREE.Vector3();

    target.getWorldPosition(pos);

    controls.target.copy(pos);

    camera.position.lerp(
      pos.clone().add(new THREE.Vector3(20, 10, 20)),
      0.5
    );
  }
}

// ==========================================
// RESIZE
// ==========================================

function onWindowResize() {

  camera.aspect = window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);

  composer.setSize(window.innerWidth, window.innerHeight);
}
