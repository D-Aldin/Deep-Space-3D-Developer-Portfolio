import "./style.css";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/Addons.js";
import { GUI } from "dat.gui";

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const loader = new GLTFLoader();

const gltf = await loader.loadAsync("models/milky.glb");
const galaxy = gltf.scene;

camera.position.set(2, 2, 5);
camera.lookAt(0, 0, 0);

const gui = new GUI();
gui.add(galaxy.position, "x", -10, Math.PI * 2).name("Galaxy X Position");
gui.add(galaxy.position, "y", -10, Math.PI * 2).name("Galaxy Y Position");
gui.add(galaxy.position, "z", -10, Math.PI * 2).name("Galaxy Z Position");
gui.add(galaxy.rotation, "x", -Math.PI, Math.PI).name("Galaxy X Rotation");
gui.add(galaxy.rotation, "y", -Math.PI, Math.PI).name("Galaxy Y Rotation");
gui.add(galaxy.rotation, "z", -Math.PI, Math.PI).name("Galaxy Z Rotation");

async function loadGalaxy() {
  scene.add(galaxy);

  console.log("Galaxy added to the scene", galaxy);
}

renderer.setAnimationLoop(() => {
  renderer.render(scene, camera);
});

loadGalaxy().catch((error) => {
  console.error("Could not load the galaxy", error);
});
