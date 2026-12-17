import { WebGLRenderer, Scene, PMREMGenerator, DirectionalLight, PerspectiveCamera, Group, Box3, Vector3, Sphere, MathUtils, SRGBColorSpace, ACESFilmicToneMapping } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
window.__V = { THREE: { WebGLRenderer, Scene, PMREMGenerator, DirectionalLight, PerspectiveCamera, Group, Box3, Vector3, Sphere, MathUtils, SRGBColorSpace, ACESFilmicToneMapping }, GLTFLoader, MeshoptDecoder, RoomEnvironment };
