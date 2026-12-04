import {
  ACESFilmicToneMapping, AmbientLight, Box3, CanvasTexture, CylinderGeometry,
  DirectionalLight, Group, MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  PerspectiveCamera, PlaneGeometry, PointLight, PMREMGenerator, RepeatWrapping, Scene,
  SphereGeometry, TorusGeometry, Vector3, WebGLRenderer,
  GLTFLoader, RoomEnvironment, RoundedBoxGeometry,
} from './assets/three-studio.min.js';
import { MeshoptDecoder } from './assets/meshopt-decoder.js';

const standard = (color, roughness, metalness = 0) =>
  new MeshStandardMaterial({ color, roughness, metalness });

function mesh(parent, geometry, material, x, y, z) {
  const item = new Mesh(geometry, material);
  item.position.set(x, y, z);
  item.castShadow = true;
  item.receiveShadow = true;
  parent.add(item);
  return item;
}

function box(parent, material, width, height, depth, radius, x = 0, y = 0, z = 0) {
  return mesh(parent, new RoundedBoxGeometry(width, height, depth, 4, radius), material, x, y, z);
}

function cylinder(parent, material, radius, height, x, y, z, lower = radius) {
  return mesh(parent, new CylinderGeometry(radius, lower, height, 64), material, x, y, z);
}

function torus(parent, material, radius, width, x, y, z) {
  return mesh(parent, new TorusGeometry(radius, width, 20, 96), material, x, y, z);
}

function surfaceGrain() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  const pixels = context.createImageData(128, 128);
  let seed = 57;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const value = 117 + (seed >>> 25);
    pixels.data.set([value, value, value, 255], i);
  }
  context.putImageData(pixels, 0, 0);
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

function contactShadow() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 20, 64, 64, 62);
  gradient.addColorStop(0, 'rgba(9,6,18,0.8)');
  gradient.addColorStop(0.58, 'rgba(9,6,18,0.53)');
  gradient.addColorStop(1, 'rgba(9,6,18,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return new CanvasTexture(canvas);
}

let materials;
function finishes() {
  if (materials) return materials;
  const grain = surfaceGrain();
  materials = {
    steel: standard(0x34313c, 0.29, 0.82),
    aluminium: standard(0x8e8c9c, 0.36, 0.74),
    dark: standard(0x161720, 0.36, 0.25),
    rubber: standard(0x15141a, 0.77),
    fabric: standard(0x201d29, 0.85),
    pearl: new MeshPhysicalMaterial({
      color: 0xededf6, roughness: 0.35, clearcoat: 0.28, clearcoatRoughness: 0.35,
      bumpMap: grain, bumpScale: 0.005,
    }),
    glass: new MeshPhysicalMaterial({
      color: 0x10121a, roughness: 0.12, metalness: 0.45, clearcoat: 1,
    }),
    cloth: new MeshStandardMaterial({
      color: 0x163c34, roughness: 0.94, bumpMap: grain, bumpScale: 0.028,
    }),
  };
  materials.rubber.bumpMap = grain;
  materials.rubber.bumpScale = 0.018;
  return materials;
}

function visor(quest) {
  const g = new Group();
  const { pearl, dark, glass, rubber, fabric, aluminium } = finishes();
  if (quest) {
    box(g, dark, 2.20, 0.84, 0.6, 0.26);
    box(g, pearl, 2.25, 0.8, 0.49, 0.24, 0, 0.02, 0.17);
    for (const x of [-0.6, 0, 0.6]) {
      box(g, glass, 0.18, 0.43, 0.034, 0.075, x, 0, 0.423);
      for (const y of [-0.10, 0.1]) {
        cylinder(g, aluminium, 0.046, 0.013, x, y, 0.444).rotation.x = Math.PI / 2;
        cylinder(g, glass, 0.036, 0.018, x, y, 0.451).rotation.x = Math.PI / 2;
      }
    }
  } else {
    box(g, pearl, 2.28, 0.80, 0.77, 0.29, 0, 0, 0.05);
    box(g, glass, 2.12, 0.53, 0.30, 0.22, 0, -0.035, 0.32);
    box(g, dark, 1.91, 0.57, 0.45, 0.19, 0, -0.08, -0.36);
    for (const x of [-0.82, 0.82]) {
      for (const y of [-0.15, 0.09]) {
        cylinder(g, glass, 0.050, 0.02, x, y, 0.475).rotation.x = Math.PI / 2;
      }
    }
  }
  const strap = torus(g, quest ? fabric : pearl, 0.93, 0.085, 0, 0.28, -0.56);
  strap.rotation.x = Math.PI / 2 - 0.32;
  strap.scale.set(1.1, 0.76, 0.71);
  box(g, rubber, 1.14, 0.27, 0.27, 0.11, 0, 0.22, -1.22);
  g.rotation.set(0.14, 0.21, -0.08);
  return g;
}

function wheel() {
  const g = new Group();
  const { dark, rubber, aluminium, steel } = finishes();
  const blue = standard(0x445bd8, 0.38, 0.39);
  box(g, dark, 1.5, 0.66, 1.52, 0.12, 0, 0.36, -0.55);
  box(g, steel, 1.65, 0.12, 1.62, 0.07, 0, 0.07, -0.46);
  cylinder(g, steel, 0.28, 0.54, 0, 0.97, -0.035).rotation.x = Math.PI / 2;
  const rim = new Group();
  rim.position.set(0, 1.0, 0.30);
  rim.rotation.x = -0.17;
  g.add(rim);
  torus(rim, rubber, 0.89, 0.112, 0, 0, 0);
  const stitch = torus(rim, steel, 0.87, 0.014, 0, 0, 0.075);
  stitch.scale.setScalar(0.91);
  box(rim, blue, 0.078, 0.14, 0.06, 0.027, 0, 0.89, 0.082);
  for (const angle of [-1.44, 1.44, Math.PI]) {
    const spoke = box(rim, aluminium, 0.17, 0.67, 0.047, 0.042);
    spoke.rotation.z = angle;
    spoke.position.set(-0.5 * Math.sin(angle), 0.5 * Math.cos(angle), -0.025);
  }
  cylinder(rim, dark, 0.34, 0.13, 0, 0, 0.039).rotation.x = Math.PI / 2;
  cylinder(rim, steel, 0.155, 0.018, 0, 0.01, 0.111).rotation.x = Math.PI / 2;
  for (const x of [-0.51, 0.51]) {
    box(rim, dark, 0.31, 0.35, 0.085, 0.066, x, -0.035, 0.042);
    for (const y of [-0.12, 0.067]) {
      cylinder(rim, x < 0 ? rubber : blue, 0.043, 0.026, x, y, 0.101).rotation.x = Math.PI / 2;
    }
    box(rim, aluminium, 0.12, 0.43, 0.045, 0.035, x, 0.06, -0.20);
  }
  g.rotation.y = -0.18;
  return g;
}

function table(tennis) {
  const g = new Group();
  const { steel, dark, cloth } = finishes();
  const walnut = standard(0x362527, 0.32, 0.16);
  const white = standard(0xcbd3df, 0.48);
  const top = tennis ? standard(0x214070, 0.71) : cloth;
  const rim = tennis ? dark : walnut;
  const width = 3.55;
  const depth = 1.98;
  box(g, rim, width, 0.18, depth, 0.05, 0, 0.88, 0);
  box(g, top, width - 0.10, 0.034, depth - 0.10, 0.015, 0, 0.975, 0);
  for (const x of [-1.38, 1.38]) {
    for (const z of [-0.69, 0.69]) {
      box(g, tennis ? steel : walnut, 0.16, 0.84, 0.16, 0.018, x, 0.43, z);
      box(g, dark, 0.20, 0.04, 0.20, 0.015, x, 0.02, z);
    }
  }
  if (tennis) {
    for (const z of [-0.92, 0, 0.92]) box(g, white, 3.45, 0.008, 0.015, 0.003, 0, 1.0, z);
    for (const x of [-1.71, 1.71]) box(g, white, 0.015, 0.008, 1.84, 0.003, x, 1.0, 0);
    for (const z of [-1.02, 1.02]) box(g, steel, 0.045, 0.31, 0.045, 0.01, 0, 1.12, z);
    for (let index = 0; index <= 50; index++) {
      box(g, steel, 0.009, 0.23, 0.009, 0.003, 0, 1.13, -1 + index / 25);
    }
    for (const y of [1.025, 1.075, 1.13, 1.185, 1.24])
      box(g, y === 1.24 ? white : steel, 0.01, 0.012, 2.04, 0.004, 0, y, 0);
    const paddle = new Group();
    g.add(paddle);
    cylinder(paddle, standard(0x9b3343, 0.68), 0.19, 0.045, 0.67, 1.02, 0.33);
    box(paddle, standard(0x816849, 0.58), 0.10, 0.04, 0.26, 0.02, 0.67, 1.02, 0.56);
    mesh(g, new SphereGeometry(0.044, 32, 20), white, 1.03, 1.046, 0.23);
  } else {
    for (const z of [-0.93, 0.93]) box(g, walnut, 3.22, 0.10, 0.11, 0.04, 0, 1.02, z);
    for (const x of [-1.68, 1.68]) box(g, walnut, 0.11, 0.10, 1.59, 0.04, x, 1.02, 0);
    for (const x of [-1.69, 0, 1.69]) {
      for (const z of [-0.89, 0.89]) cylinder(g, dark, 0.088, 0.024, x, 1.022, z);
    }
    const ball = new SphereGeometry(0.059, 32, 20);
    const colors = [0xeddebc, 0xdaa942, 0x24487a, 0x982f41, 0x161520];
    const positions = [[-0.77, 0.13], [0.45, 0.13], [0.57, 0.08], [0.57, 0.20], [0.68, 0.13]];
    colors.forEach((color, index) => {
      const [x, z] = positions[index];
      const enamel = new MeshPhysicalMaterial({ color, roughness: 0.19, clearcoat: 1 });
      mesh(g, ball, enamel, x, 1.057, z);
    });
    const cue = cylinder(g, standard(0x9a7145, 0.42), 0.014, 2.35, -0.06, 1.04, -0.5, 0.026);
    cue.rotation.set(0, 0, Math.PI / 2 - 0.21);
  }
  return g;
}

function place(group, model, size, x = 0, y = 0, z = 0) {
  const bounds = new Box3().setFromObject(model, true);
  const extent = bounds.getSize(new Vector3());
  const middle = bounds.getCenter(new Vector3());
  const scale = size / Math.max(extent.x, extent.y, extent.z);
  const wrapper = new Group();
  wrapper.scale.setScalar(scale);
  model.position.sub(middle);
  wrapper.position.set(x, y + extent.y * scale * 0.5, z);
  wrapper.add(model);
  group.add(wrapper);
  return wrapper;
}

export function mountScene(container, asset) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;
  renderer.shadowMap.enabled = true;
  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 40);
  const environment = new RoomEnvironment();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(environment, 0.045).texture;
  scene.environmentIntensity = 0.83;
  environment.dispose();
  pmrem.dispose();

  const key = new DirectionalLight(0xf0edff, 2.12);
  key.position.set(-3, 6, 5);
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, far: 15 });
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 0.016;
  key.shadow.bias = -0.00013;
  key.shadow.radius = 3;
  const violet = new PointLight(0x9755ff, 43, 12, 2);
  violet.position.set(3.4, 1.75, -2.9);
  const rim = new DirectionalLight(0xabbcff, 1.7);
  rim.position.set(4, 4, -4);
  scene.add(key, violet, rim, new AmbientLight(0x9282d7, 0.27));

  const { steel } = finishes();
  const base = standard(0x18141f, 0.44, 0.63);
  const accent = new MeshStandardMaterial({
    color: 0xa172f8, roughness: 0.39, metalness: 0.53,
    emissive: 0x7958d5, emissiveIntensity: 0.45,
  });
  cylinder(scene, base, 2.04, 0.20, 0, -0.18, 0, 2.12).scale.z = 0.79;
  cylinder(scene, accent, 2.035, 0.019, 0, -0.102, 0).scale.z = 0.79;
  cylinder(scene, steel, 1.99, 0.073, 0, -0.053, 0, 2.035).scale.z = 0.79;
  cylinder(scene, standard(0x211d2c, 0.46, 0.54), 1.96, 0.024, 0, -0.008, 0).scale.z = 0.79;
  const floor = new Mesh(new PlaneGeometry(5.6, 4.6), new MeshBasicMaterial({
    map: contactShadow(), transparent: true, depthWrite: false, toneMapped: false,
  }));
  floor.position.set(0, -0.29, 0);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const rig = new Group();
  scene.add(rig);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const objects = new Map();
  const loads = new Map();
  const load = (file) => {
    if (!loads.has(file)) loads.set(file, loader.loadAsync(asset('models/' + file)));
    return loads.get(file);
  };
  async function equipment(id) {
    if (objects.has(id)) return objects.get(id);
    const group = new Group();
    if (id === 'ps5') {
      const [consoleModel, controller] = await Promise.all([
        load('ps5/scene.gltf'),
        load('dualsense-optimized.glb'),
      ]);
      const console = consoleModel.scene.clone(true);
      console.rotation.y = -0.28;
      place(group, console, 2.85, 0.48, 0, -0.32);
      const pad = controller.scene.clone(true);
      pad.rotation.set(-0.44, 0.14, -0.13);
      place(group, pad, 1.61, -0.52, 0.055, 0.70);
    } else if (id === 'psvr' || id === 'quest') {
      place(group, visor(id === 'quest'), 2.88, 0, 0.28, 0);
    } else if (id === 'racing' || id === 'ultimate') {
      place(group, wheel(), id === 'ultimate' ? 2.22 : 2.74, id === 'ultimate' ? -0.62 : 0, 0, 0.06);
      if (id === 'ultimate') place(group, visor(false), 1.40, 0.83, 0.37, -0.47);
    } else {
      place(group, table(id === 'tennis'), 3.20);
    }
    group.traverse((item) => {
      if (item.isMesh) {
        item.castShadow = true;
        item.receiveShadow = true;
      }
    });
    objects.set(id, group);
    return group;
  }

  const stage = container.closest('.stationStage');
  const view = container.parentElement;
  let width = 1;
  let height = 1;
  let active;
  let pending = 0;
  let frame = 0;
  let previousTime = 0;
  let onScreen = true;
  let hasContext = true;
  let pointerX = 0;
  let pointerY = 0;
  let yaw = 0;
  let elevation = 0;
  let arrival = 1;
  let lastScroll = 0;
  const target = new Vector3();

  function measure() {
    width = Math.max(container.clientWidth, 1);
    height = Math.max(container.clientHeight, 1);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5, Math.sqrt(720000 / (width * height))));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    requestRender();
  }

  function draw(now) {
    frame = 0;
    if (!hasContext || !active || !onScreen || document.hidden) return;
    const dt = Math.min(0.05, (now - (previousTime || now - 16)) * 0.001);
    previousTime = now;
    const goal = reducedMotion.matches ? 0 : pointerX * 0.23 + lastScroll * 0.48;
    const lift = reducedMotion.matches ? 0 : pointerY * 0.16;
    yaw = MathUtils.damp(yaw, goal, 6.5, dt);
    elevation = MathUtils.damp(elevation, lift, 7.0, dt);
    arrival = reducedMotion.matches ? 1 : MathUtils.damp(arrival, 1, 7.5, dt);
    const facing = 0.19 + yaw;
    const close = Math.max(7.15, 6.95 / camera.aspect);
    camera.position.set(close * Math.sin(facing), 3.10 + elevation, close * Math.cos(facing));
    const center = active.userData.station === 'ps5' ? 1.15 : 0.84;
    target.set(0, center, 0);
    camera.lookAt(target);
    rig.rotation.y = (1 - arrival) * -0.42;
    rig.position.x = (1 - arrival) * 0.47;
    rig.scale.setScalar(0.91 + arrival * 0.09);
    renderer.render(scene, camera);
    view.classList.add('is-rendered');
    if (Math.abs(yaw - goal) + Math.abs(elevation - lift) + 1 - arrival > 0.001) requestRender();
    else previousTime = 0;
  }

  function requestRender() {
    if (!frame && onScreen && hasContext && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function scrollView() {
    if (!onScreen || reducedMotion.matches) return;
    const rect = stage.getBoundingClientRect();
    lastScroll = MathUtils.clamp((innerHeight * 0.29 - rect.top) / Math.max(rect.height, 1), 0, 1);
    requestRender();
  }
  stage.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
    const rect = stage.getBoundingClientRect();
    pointerX = (event.clientX - rect.left) / rect.width * 2 - 1;
    pointerY = (event.clientY - rect.top) / rect.height * 2 - 1;
    requestRender();
  }, { passive: true });
  stage.addEventListener('pointerleave', () => {
    pointerX = pointerY = 0;
    requestRender();
  });
  new ResizeObserver(measure).observe(container);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    scrollView();
    requestRender();
  }).observe(stage);
  addEventListener('scroll', scrollView, { passive: true });
  document.addEventListener('visibilitychange', requestRender);
  reducedMotion.addEventListener('change', requestRender);
  renderer.domElement.addEventListener('webglcontextlost', () => {
    hasContext = false;
    view.classList.remove('is-rendered');
  }, { once: true });
  container.append(renderer.domElement);
  measure();
  scrollView();

  return {
    async select(id, tint) {
      const version = ++pending;
      try {
        const item = await equipment(id);
        if (version !== pending) return;
        if (active) rig.remove(active);
        active = item;
        active.userData.station = id;
        rig.add(active);
        accent.color.set(tint);
        accent.emissive.set(tint);
        violet.color.set(tint);
        arrival = view.classList.contains('is-rendered') ? 0 : 1;
        requestRender();
      } catch {
        if (version !== pending) return;
        if (active) rig.remove(active);
        active = undefined;
        view.classList.remove('is-rendered');
      }
    },
  };
}
