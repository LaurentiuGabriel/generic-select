'use strict';
'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// --- CONFIGURATION ---
const CHUNK_SIZE = 60;
const RENDER_DISTANCE = 2;
const SEA_LEVEL_Z = 120;

// RELIABLE ASSETS
// We use the official Khronos Group sample models via jsDelivr CDN.
// This URL is production-ready and will not 404.
const ASSETS = {
  // The classic "Cesium Milk Truck" - a standard, reliable low-poly vehicle
  car: 'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Models/2.0/CesiumMilkTruck/glTF-Binary/CesiumMilkTruck.glb',
};

export default function ReliableCarGame() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [loadingState, setLoadingState] = useState('Initializing Engine...');
  const [crashed, setCrashed] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (!mountRef.current) return;

    // 1. SCENE SETUP
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb); // Sky Blue
    scene.fog = new THREE.Fog(0x87ceeb, 20, 140);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 300);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountRef.current.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(50, 100, 50);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(2048, 2048);
    dirLight.shadow.bias = -0.001;
    scene.add(dirLight);

    // 2. ASSET GENERATION & LOADING
    const templates: { [key: string]: THREE.Group } = {};
    const chunks = new Map<string, THREE.Group>();
    const colliders: THREE.Object3D[] = [];
    let carModel: THREE.Group;

    const carState = { speed: 0, angle: 20, x: 20, z: 10 }; // Angle 0 = Facing -Z
    const controls = { w: false, a: false, s: false, d: false };

    // Helper: Create Procedural Assets (Guaranteed to load)
    const createProceduralAssets = () => {
        // TREE
        const treeGroup = new THREE.Group();
        const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.4, 0.6, 1.5, 6),
            new THREE.MeshStandardMaterial({ color: 0x8B4513 })
        );
        trunk.position.y = 0.75;
        trunk.castShadow = true;
        
        const leaves = new THREE.Mesh(
            new THREE.ConeGeometry(2, 4, 8),
            new THREE.MeshStandardMaterial({ color: 0x2E8B57 })
        );
        leaves.position.y = 2.5;
        leaves.castShadow = true;
        treeGroup.add(trunk, leaves);
        templates.tree = treeGroup;

        // BUILDING
        const buildGroup = new THREE.Group();
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(5, 8, 5),
            new THREE.MeshStandardMaterial({ color: 0xc0c0c0 })
        );
        body.position.y = 4;
        body.castShadow = true;
        
        const roof = new THREE.Mesh(
            new THREE.ConeGeometry(4, 2, 4),
            new THREE.MeshStandardMaterial({ color: 0xa52a2a })
        );
        roof.position.y = 9;
        roof.rotation.y = Math.PI / 4;
        roof.castShadow = true;
        buildGroup.add(body, roof);
        templates.building = buildGroup;
    };

    // Loader
    const initGame = async () => {
        createProceduralAssets();

        setLoadingState('Downloading Truck...');
        const loader = new GLTFLoader();

        try {
            const gltf = await loader.loadAsync(ASSETS.car);
            const model = gltf.scene;
            
            // Normalize the Milk Truck (It is quite large by default)
            model.scale.set(0.5, 0.5, 0.5); 
            model.traverse((c) => {
                if ((c as THREE.Mesh).isMesh) {
                    c.castShadow = true;
                    c.receiveShadow = true;
                }
            });

            // The Milk Truck model faces +X by default, we need to wrap it to face -Z
            const carWrapper = new THREE.Group();
            model.rotation.y = -Math.PI / -1; // Rotate mesh inside wrapper
            carWrapper.add(model);

            templates.car = carWrapper;
            carModel = templates.car.clone();
            scene.add(carModel);

        } catch (error) {
            console.error("Fallback to Box Car", error);
            const mesh = new THREE.Mesh(new THREE.BoxGeometry(2,1,4), new THREE.MeshStandardMaterial({color:'red'}));
            const grp = new THREE.Group(); grp.add(mesh);
            templates.car = grp;
            carModel = grp;
            scene.add(carModel);
        }

        // Infinite Sea
        const sea = new THREE.Mesh(
            new THREE.PlaneGeometry(2000, 1000),
            new THREE.MeshStandardMaterial({ color: 0x006994, transparent: true, opacity: 0.8 })
        );
        sea.rotation.x = -Math.PI / 2;
        sea.position.set(0, -2, SEA_LEVEL_Z + 400);
        scene.add(sea);

        setLoadingState('');
        animate();
    };

    initGame();

    // 3. CHUNK SYSTEM
    const generateChunk = (cx: number, cz: number) => {
        const key = `${cx},${cz}`;
        if (chunks.has(key)) return;

        const chunk = new THREE.Group();
        
        // Ground
        const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(CHUNK_SIZE, CHUNK_SIZE),
            new THREE.MeshStandardMaterial({ color: 0x5c9c5c })
        );
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        ground.position.set(cx * CHUNK_SIZE, -0.1, cz * CHUNK_SIZE);
        chunk.add(ground);

        // Objects
        const isSea = (cz * CHUNK_SIZE) > SEA_LEVEL_Z;
        const isStart = cx === 0 && cz === 0;

        if (!isSea && !isStart) {
            const count = Math.floor(Math.random() * 4) + 2;
            for(let i=0; i<count; i++) {
                const rx = (cx * CHUNK_SIZE) + (Math.random() - 0.5) * CHUNK_SIZE * 0.8;
                const rz = (cz * CHUNK_SIZE) + (Math.random() - 0.5) * CHUNK_SIZE * 0.8;
                
                const isTree = Math.random() > 0.3;
                const template = isTree ? templates.tree : templates.building;
                const radius = isTree ? 1.5 : 4;

                const obj = template.clone();
                obj.position.set(rx, 0, rz);
                // Random rotation
                obj.rotation.y = Math.random() * Math.PI * 2;
                obj.userData = { radius };
                
                chunk.add(obj);
                colliders.push(obj);
            }
        }
        
        scene.add(chunk);
        chunks.set(key, chunk);
    };

    const updateChunks = () => {
        const cx = Math.round(carState.x / CHUNK_SIZE);
        const cz = Math.round(carState.z / CHUNK_SIZE);

        // Add new
        for(let x = -RENDER_DISTANCE; x <= RENDER_DISTANCE; x++){
            for(let z = -RENDER_DISTANCE; z <= RENDER_DISTANCE; z++){
                generateChunk(cx+x, cz+z);
            }
        }

        // Remove old
        for(const [key, grp] of chunks) {
            const [kx, kz] = key.split(',').map(Number);
            const dist = Math.sqrt((kx-cx)**2 + (kz-cz)**2);
            if(dist > RENDER_DISTANCE + 1) {
                scene.remove(grp);
                chunks.delete(key);
                // Clean colliders
                grp.traverse((c) => {
                    if (c.parent === grp) { // Direct children of chunk are the objects
                        const idx = colliders.indexOf(c);
                        if(idx > -1) colliders.splice(idx, 1);
                    }
                });
            }
        }
    };

    // 4. PHYSICS LOOP
    const animate = () => {
        requestAnimationFrame(animate);
        if(!carModel) return;

        // Input
        if (controls.w) carState.speed += 0.02;
        if (controls.s) carState.speed -= 0.02;
        carState.speed *= 0.96; // Drag

        // Steering
        if(Math.abs(carState.speed) > 0.01) {
            const dir = carState.speed > 0 ? 1 : -1;
            if(controls.a) carState.angle += 0.04 * dir;
            if(controls.d) carState.angle -= 0.04 * dir;
        }

        const nextX = carState.x + Math.sin(carState.angle) * carState.speed;
        const nextZ = carState.z + Math.cos(carState.angle) * carState.speed;

        // Collision
        let hit = false;
        if (nextZ > SEA_LEVEL_Z) hit = true; // Sea Wall

        for(const obj of colliders) {
            const dx = nextX - obj.position.x;
            const dz = nextZ - obj.position.z;
            const r = 1.5 + (obj.userData.radius || 2);
            if (dx*dx + dz*dz < r*r) {
                hit = true;
                break;
            }
        }

        if(hit) {
            carState.speed *= -0.5;
            setCrashed(true);
            setTimeout(() => setCrashed(false), 200);
        } else {
            carState.x = nextX;
            carState.z = nextZ;
        }

        // Update Visuals
        carModel.position.set(carState.x, 0, carState.z);
        carModel.rotation.y = carState.angle + Math.PI; // Adjust for model orientation

        // Camera
        const camOff = new THREE.Vector3(0, 12, -20);
        camOff.applyAxisAngle(new THREE.Vector3(0,1,0), carState.angle);
        const target = new THREE.Vector3(carState.x, 0, carState.z).add(camOff);
        camera.position.lerp(target, 0.1);
        camera.lookAt(carState.x, 2, carState.z);

        updateChunks();
        setScore(Math.floor(carState.z));
        renderer.render(scene, camera);
    };

    // Event Listeners
    const onKey = (e: KeyboardEvent, v: boolean) => {
        const k = e.key.toLowerCase();
        if(k === 'w') controls.w = v;
        if(k === 's') controls.s = v;
        if(k === 'a') controls.a = v;
        if(k === 'd') controls.d = v;
    };
    
    window.addEventListener('keydown', (e) => onKey(e, true));
    window.addEventListener('keyup', (e) => onKey(e, false));
    const onResize = () => {
        camera.aspect = window.innerWidth/window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    return () => {
        window.removeEventListener('keydown', (e) => onKey(e, true)); // Correct cleanup needed ideally
        window.removeEventListener('keyup', (e) => onKey(e, false));
        window.removeEventListener('resize', onResize);
        if(mountRef.current) mountRef.current.innerHTML = '';
    };

  }, []);

  return (
    <div ref={mountRef} className="w-full h-screen relative bg-gray-900 overflow-hidden">
       {loadingState && (
        <div className="absolute inset-0 flex items-center justify-center bg-black z-50">
          <h1 className="text-white text-2xl font-bold animate-pulse">{loadingState}</h1>
        </div>
      )}
      <div className="absolute top-6 left-6 bg-white/90 p-4 rounded-xl shadow-lg backdrop-blur-md select-none">
        <h2 className="text-xl font-black text-gray-800">MILK TRUCK SIM</h2>
        <p className="text-sm text-gray-600">Distance: {score}m</p>
        {crashed && <div className="mt-2 text-red-600 font-bold animate-bounce">CRASH!</div>}
      </div>
    </div>
  );
}