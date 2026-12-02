import "./style.css";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/Addons.js";
import { GUI } from "dat.gui";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

const CONFIG = {
  // Camera
  camX: 2,
  camY: 2,
  camZ: 0,

  // Bloom
  bloomStrength: 0.7,
  bloomRadius: 0.4,
  bloomThreshold: 0.5,

  // Look
};

const colorPalette = [new THREE.Color("#ffffff"), new THREE.Color("#dce9ff"), new THREE.Color("#94b8ff"), new THREE.Color("#ffe3a3"), new THREE.Color("#ffb38a")];

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
const BLOOM_LAYER = 1;

// Set up the composer

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  CONFIG.bloomStrength, // Bloom Strength
  CONFIG.bloomRadius, // Bloom Radius
  CONFIG.bloomThreshold, // Bloom Threshold (how bright something must be to glow)
);
composer.addPass(bloomPass);

const loader = new GLTFLoader();
const gui = new GUI();

camera.position.set(CONFIG.camX, CONFIG.camY, CONFIG.camZ);
camera.lookAt(0, 0, 0);

const cameraFolder = gui.addFolder("Camera Controls");
cameraFolder.add(camera.position, "x", -10, 10).name("Camera X Position");
cameraFolder.add(camera.position, "y", -10, 10).name("Camera Y Position");
cameraFolder.add(camera.position, "z", -20, 20).name("Camera Z Position");

let galaxy: THREE.Group | null = null;

async function loadGalaxy() {
  const gltf = await loader.loadAsync("/models/milky.glb");
  galaxy = gltf.scene;
  galaxy.updateMatrixWorld(true);

  const galaxyFolder = gui.addFolder("Galaxy Controls");

  galaxyFolder.add(galaxy.position, "x", -10, 10).name("Position X");
  galaxyFolder.add(galaxy.position, "y", -10, 10).name("Position Y");
  galaxyFolder.add(galaxy.position, "z", -10, 10).name("Position Z");

  galaxyFolder.add(galaxy.rotation, "x", -Math.PI, Math.PI).name("Rotation X");
  galaxyFolder.add(galaxy.rotation, "y", -Math.PI, Math.PI).name("Rotation Y");
  galaxyFolder.add(galaxy.rotation, "z", -Math.PI, Math.PI).name("Rotation Z");

  scene.add(galaxy);

  galaxy.traverse((object) => {
    if (object instanceof THREE.Points) {
      const count = object.geometry.getAttribute("position").count;

      const colors = new Float32Array(count * 3);
      const sizes = new Float32Array(count);
      const rands = new Float32Array(count);

      object.material.size = 0.5;

      for (let i = 0; i < count; i++) {
        let color = colorPalette[0];
        const roll = Math.random();
        const sizeRoll = Math.random();

        if (roll < 0.05) {
          color = colorPalette[4];
        } else if (roll < 0.15) {
          color = colorPalette[3];
        } else if (roll < 0.35) {
          color = colorPalette[2];
        } else if (roll < 0.6) {
          color = colorPalette[1];
        }
        color.toArray(colors, i * 3);

        if (sizeRoll < 0.2) {
          sizes[i] = 1;
        } else if (sizeRoll < 0.95) {
          sizes[i] = 2.5;
        } else if (sizeRoll < 0.99) {
          sizes[i] = 5;
        } else {
          sizes[i] = 8;
        }

        rands[i] = Math.random();
      }
      object.geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      object.geometry.setAttribute("starSize", new THREE.BufferAttribute(sizes, 1));

      const materials = Array.isArray(object.material) ? object.material : [object.material];

      for (const material of materials) {
        if (!(material instanceof THREE.PointsMaterial)) continue;
        material.vertexColors = true;
        material.transparent = true;
        material.opacity = 0.1;
        material.blending = THREE.AdditiveBlending;
        material.depthWrite = false;
        material.sizeAttenuation = false;

        material.onBeforeCompile = (shader) => {
          shader.vertexShader =
            `
            attribute float starSize;
          ` + shader.vertexShader.replace(`gl_PointSize = size;`, `gl_PointSize = size * starSize;`);
        };
      }
    }
  });
}

renderer.setAnimationLoop(() => {
  camera.lookAt(0, 0, 0);
  composer.render();
});

loadGalaxy().catch((error) => {
  console.error("Could not load the galaxy", error);
});
