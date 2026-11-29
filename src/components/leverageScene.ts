import {
  BoxGeometry,
  Color,
  DirectionalLight,
  EdgesGeometry,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import { brokerLoan, chartMaximum, startingEquity } from './leverageModel';

export interface LeverageScene {
  setEquity(equity: number): void;
  dispose(): void;
}

const plotHeight = 3;
const rupeeHeight = plotHeight / chartMaximum;

export function createLeverageScene(host: HTMLElement, initialEquity: number, onContextLoss: () => void): LeverageScene {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(new Color(0x090a0c), 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  host.append(renderer.domElement);

  const scene = new Scene();
  const camera = new OrthographicCamera();
  camera.position.set(0, 3.9, 9);
  camera.lookAt(0, 1.52, 0);
  scene.add(camera);

  const light = new DirectionalLight(0xffedd5, 2.15);
  light.position.set(-3.5, 5, 5);
  const fill = new DirectionalLight(0xaedce1, 0.6);
  fill.position.set(3, 2, -4);
  scene.add(light, fill, new HemisphereLight(0xfff5e7, 0x192825, 2));

  const box = new BoxGeometry(1, 1, 1);
  const edges = new EdgesGeometry(box);
  const gold = new MeshStandardMaterial({ color: 0xb78845, metalness: 0.16, roughness: 0.54 });
  const teal = new MeshStandardMaterial({ color: 0x398e7c, metalness: 0.10, roughness: 0.48 });
  const graphite = new MeshStandardMaterial({ color: 0x262930, metalness: 0.16, roughness: 0.58 });
  const goldEdge = new LineBasicMaterial({ color: 0xe4be78 });
  const tealEdge = new LineBasicMaterial({ color: 0x82e4ce });

  function segment(material: MeshStandardMaterial, line: LineBasicMaterial) {
    const group = new Group();
    group.add(new Mesh(box, material), new LineSegments(edges, line));
    return group;
  }

  function placeSegment(group: Group, bottom: number, value: number) {
    const height = value * rupeeHeight;
    group.visible = height > 0;
    group.position.y = bottom + height / 2;
    group.scale.set(1.22, height, 0.79);
  }

  function tower(x: number, equity: number) {
    const towerGroup = new Group();
    towerGroup.position.x = x;
    towerGroup.rotation.y = -0.31;

    const platform = new Mesh(box, graphite);
    platform.position.y = -0.095;
    platform.scale.set(1.57, 0.18, 1.07);

    const debtLayer = segment(gold, goldEdge);
    const equityLayer = segment(teal, tealEdge);
    placeSegment(debtLayer, 0, brokerLoan);
    placeSegment(equityLayer, brokerLoan * rupeeHeight, equity);
    towerGroup.add(platform, debtLayer, equityLayer);
    scene.add(towerGroup);
    return equityLayer;
  }

  tower(-1.32, startingEquity);
  const currentEquity = tower(1.32, initialEquity);

  function draw() {
    renderer.render(scene, camera);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    const aspect = width / height;
    const halfHeight = Math.max(1.98, 2.38 / aspect);
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
  }

  const observer = new ResizeObserver(resize);
  const onLost = (event: Event) => {
    event.preventDefault();
    onContextLoss();
  };

  function dispose() {
    observer.disconnect();
    renderer.domElement.removeEventListener('webglcontextlost', onLost);
    scene.clear();
    box.dispose();
    edges.dispose();
    gold.dispose();
    teal.dispose();
    graphite.dispose();
    goldEdge.dispose();
    tealEdge.dispose();
    renderer.dispose();
    renderer.domElement.remove();
    renderer.forceContextLoss();
  }

  renderer.domElement.addEventListener('webglcontextlost', onLost);
  observer.observe(host);
  try {
    resize();
  } catch (error) {
    dispose();
    throw error;
  }

  return {
    setEquity(equity) {
      placeSegment(currentEquity, brokerLoan * rupeeHeight, equity);
      draw();
    },
    dispose,
  };
}
