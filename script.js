const header = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");
const heroCanvas = document.querySelector(".hero-3d");

function setHeaderState() {
  header.classList.toggle("scrolled", window.scrollY > 12);
}

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

navToggle.addEventListener("click", () => {
  const isOpen = header.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

nav.addEventListener("click", (event) => {
  if (event.target.tagName === "A") {
    header.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }
});

function initHeroScene() {
  if (!heroCanvas || !window.THREE) {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 100);
  camera.position.set(0, 0, 8.4);

  const renderer = new THREE.WebGLRenderer({
    canvas: heroCanvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const group = new THREE.Group();
  group.position.set(1.6, 0, 0);
  scene.add(group);

  const ringGeometry = new THREE.TorusKnotGeometry(1.18, 0.035, 130, 12, 2, 5);
  const ring = new THREE.Mesh(
    ringGeometry,
    new THREE.MeshStandardMaterial({
      color: 0x7fffd4,
      emissive: 0x0f766e,
      emissiveIntensity: 0.72,
      roughness: 0.22,
      metalness: 0.45,
      transparent: true,
      opacity: 0.78,
    }),
  );
  ring.position.set(1.1, 0.05, -0.45);
  group.add(ring);

  const globe = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.55, 2),
    new THREE.MeshBasicMaterial({
      color: 0xf3c84b,
      wireframe: true,
      transparent: true,
      opacity: 0.32,
    }),
  );
  globe.position.copy(ring.position);
  group.add(globe);

  const nodeGeometry = new THREE.IcosahedronGeometry(0.16, 1);
  const nodeMaterial = new THREE.MeshStandardMaterial({
    color: 0xf3c84b,
    emissive: 0xe84d3d,
    emissiveIntensity: 0.82,
    roughness: 0.35,
    metalness: 0.2,
  });

  const nodes = [];
  const positions = [
    [-2.4, 1.15, 0.3],
    [-1.35, -0.75, -0.35],
    [0, 1.25, 0.42],
    [1.25, -0.4, -0.15],
    [2.65, 0.9, 0.46],
    [2.15, -1.45, 0.14],
    [-0.55, -1.55, 0.26],
    [3.45, -0.2, -0.34],
  ];

  positions.forEach(([x, y, z], index) => {
    const node = new THREE.Mesh(nodeGeometry, nodeMaterial.clone());
    node.position.set(x, y, z);
    node.userData.phase = index * 0.65;
    nodes.push(node);
    group.add(node);
  });

  const links = [
    [0, 1],
    [0, 2],
    [1, 2],
    [1, 6],
    [2, 3],
    [3, 4],
    [3, 5],
    [4, 7],
    [5, 6],
    [5, 7],
  ];

  const tubeMaterial = new THREE.MeshBasicMaterial({
    color: 0x7fffd4,
    transparent: true,
    opacity: 0.68,
  });
  links.forEach(([start, end]) => {
    const startPoint = new THREE.Vector3(...positions[start]);
    const endPoint = new THREE.Vector3(...positions[end]);
    const curve = new THREE.LineCurve3(startPoint, endPoint);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 1, 0.012, 6), tubeMaterial);
    group.add(tube);
  });

  const particlesGeometry = new THREE.BufferGeometry();
  const particlePositions = [];
  for (let index = 0; index < 170; index += 1) {
    particlePositions.push(
      (Math.random() - 0.2) * 7.5,
      (Math.random() - 0.5) * 4.3,
      (Math.random() - 0.5) * 2.4,
    );
  }
  particlesGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(particlePositions, 3),
  );
  const particles = new THREE.Points(
    particlesGeometry,
    new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.038,
      transparent: true,
      opacity: 0.88,
    }),
  );
  group.add(particles);

  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const pointLight = new THREE.PointLight(0x7fffd4, 16, 22);
  pointLight.position.set(2.5, 1.6, 4.5);
  scene.add(pointLight);

  function resizeScene() {
    const { clientWidth, clientHeight } = heroCanvas;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / Math.max(clientHeight, 1);
    camera.updateProjectionMatrix();
  }

  function animate(time = 0) {
    const seconds = time * 0.001;
    group.rotation.y = seconds * 0.18;
    group.rotation.x = Math.cos(seconds * 0.42) * 0.12;
    ring.rotation.x = seconds * 0.85;
    ring.rotation.y = seconds * 0.55;
    globe.rotation.y = -seconds * 0.38;
    globe.rotation.z = seconds * 0.22;
    particles.rotation.y = seconds * 0.09;

    nodes.forEach((node) => {
      const pulse = Math.sin(seconds * 3.6 + node.userData.phase) * 0.18;
      node.scale.setScalar(1 + pulse);
      node.position.y += Math.sin(seconds * 1.4 + node.userData.phase) * 0.0014;
    });

    renderer.render(scene, camera);
    window.hero3DReady = true;
    requestAnimationFrame(animate);
  }

  resizeScene();
  window.addEventListener("resize", resizeScene, { passive: true });
  window.hero3DReady = false;
  animate();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initHeroScene);
} else {
  initHeroScene();
}
