import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/Addons.js";
import "./style.css";

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

camera.position.set(2, 2, 5);
camera.lookAt(0, 0, 0);

const loader = new GLTFLoader();

async function loadGalaxy() {
  const gltf = await loader.loadAsync("models/milky.glb");
  const galaxy = gltf.scene;
  scene.add(galaxy);
  console.log("Galaxy added to the scene", galaxy);
}

renderer.setAnimationLoop(() => {
  renderer.render(scene, camera);
});

loadGalaxy().catch((error) => {
  console.error("Could not load the galaxy", error);
});
