"use client";

import * as THREE from "three";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";
import "./FloatingSchoolModel.css";

type Rotation = { x: number; y: number };

const INITIAL_ROTATION: Rotation = { x: -0.28, y: 0.55 };

function addBox(
  parent: THREE.Object3D,
  name: string,
  size: [number, number, number],
  position: [number, number, number],
  material: THREE.Material | THREE.Material[],
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addWindow(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  width: number,
  material: THREE.MeshStandardMaterial,
  frameMaterial: THREE.MeshStandardMaterial,
) {
  addBox(
    parent,
    "window-frame",
    [width, 0.5, 0.09],
    [x, y, z],
    frameMaterial,
  );
  addBox(
    parent,
    "window-glass",
    [width - 0.1, 0.39, 0.035],
    [x, y, z + 0.055],
    material,
  );
  addBox(
    parent,
    "window-mullion",
    [0.025, 0.39, 0.02],
    [x, y, z + 0.08],
    frameMaterial,
  );
}

function createBuilding(
  campus: THREE.Group,
  options: {
    x: number;
    z: number;
    width: number;
    depth: number;
    height: number;
    floors: number;
    wall: THREE.MeshStandardMaterial;
    side: THREE.MeshStandardMaterial;
    roof: THREE.MeshStandardMaterial;
    glass: THREE.MeshStandardMaterial;
    frame: THREE.MeshStandardMaterial;
    concrete: THREE.MeshStandardMaterial;
  },
) {
  const { x, z, width, depth, height, floors, wall, side, roof, glass, frame, concrete } =
    options;
  const groundLevel = 0.24;
  const facadeMaterials = [side, side, roof, concrete, wall, side];

  addBox(
    campus,
    "building-foundation",
    [width + 0.22, 0.18, depth + 0.22],
    [x, groundLevel + 0.09, z],
    concrete,
  );
  addBox(
    campus,
    "school-building",
    [width, height, depth],
    [x, groundLevel + 0.18 + height / 2, z],
    facadeMaterials,
  );
  addBox(
    campus,
    "flat-roof",
    [width + 0.28, 0.16, depth + 0.28],
    [x, groundLevel + height + 0.26, z],
    roof,
  );
  addBox(
    campus,
    "roof-parapet-front",
    [width + 0.2, 0.18, 0.1],
    [x, groundLevel + height + 0.4, z + depth / 2],
    side,
  );
  addBox(
    campus,
    "roof-parapet-side",
    [0.1, 0.18, depth],
    [x + width / 2, groundLevel + height + 0.4, z],
    side,
  );

  const columns = Math.max(2, Math.floor(width / 0.76));
  const floorSpacing = height / floors;
  for (let floor = 0; floor < floors; floor += 1) {
    const windowY = groundLevel + 0.18 + floorSpacing * (floor + 0.52);
    for (let column = 0; column < columns; column += 1) {
      const windowX =
        x - width / 2 + ((column + 1) * width) / (columns + 1);
      if (floor === 0 && Math.abs(windowX - x) < 0.5) continue;
      addWindow(
        campus,
        windowX,
        windowY,
        z + depth / 2 + 0.045,
        Math.min(0.52, width / (columns + 1) - 0.12),
        glass,
        frame,
      );
    }

    for (let column = 0; column < 2; column += 1) {
      const sideZ = z - depth * 0.24 + column * depth * 0.48;
      addBox(
        campus,
        "side-window-frame",
        [0.09, 0.5, 0.47],
        [x + width / 2 + 0.045, windowY, sideZ],
        frame,
      );
      addBox(
        campus,
        "side-window-glass",
        [0.035, 0.39, 0.37],
        [x + width / 2 + 0.1, windowY, sideZ],
        glass,
      );
    }
  }

  const frontZ = z + depth / 2 + 0.08;
  addBox(
    campus,
    "entrance-frame",
    [0.88, 1.34, 0.12],
    [x, groundLevel + 0.76, frontZ],
    frame,
  );
  addBox(
    campus,
    "glass-entry",
    [0.68, 1.16, 0.04],
    [x, groundLevel + 0.76, frontZ + 0.08],
    glass,
  );
  addBox(
    campus,
    "entry-mullion",
    [0.035, 1.16, 0.03],
    [x, groundLevel + 0.76, frontZ + 0.105],
    frame,
  );
  addBox(
    campus,
    "entrance-canopy",
    [1.65, 0.12, 0.72],
    [x, groundLevel + 1.47, frontZ + 0.22],
    roof,
  );

  for (const pillarOffset of [-0.68, 0.68]) {
    addBox(
      campus,
      "entrance-pillar",
      [0.11, 0.92, 0.12],
      [x + pillarOffset, groundLevel + 0.49, frontZ + 0.39],
      concrete,
    );
  }
}

function createTree(
  campus: THREE.Group,
  x: number,
  z: number,
  scale: number,
  trunk: THREE.MeshStandardMaterial,
  leaves: THREE.MeshStandardMaterial,
) {
  const tree = new THREE.Group();
  tree.position.set(x, 0.25, z);
  tree.scale.setScalar(scale);
  campus.add(tree);

  const trunkMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.16, 0.78, 8),
    trunk,
  );
  trunkMesh.position.y = 0.39;
  trunkMesh.castShadow = true;
  tree.add(trunkMesh);

  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.56, 1), leaves);
  crown.position.y = 1.02;
  crown.castShadow = true;
  crown.receiveShadow = true;
  tree.add(crown);

  const upperCrown = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.4, 1),
    leaves,
  );
  upperCrown.position.set(0.12, 1.42, -0.08);
  upperCrown.castShadow = true;
  tree.add(upperCrown);
}

function createCampus(campus: THREE.Group) {
  const material = (color: number, roughness = 0.8, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  const concrete = material(0xb9c4ca, 0.86);
  const stone = material(0x697b83, 0.82);
  const grass = material(0x426b51, 0.95);
  const path = material(0x9aaba9, 0.92);
  const mainWall = material(0xe4dfd1, 0.83);
  const annexWall = material(0xc8d3d5, 0.78);
  const sideWall = material(0xa6b5b7, 0.84);
  const roof = material(0x344653, 0.74);
  const frame = material(0x42545d, 0.44, 0.24);
  const glass = material(0x4c8294, 0.2, 0.42);
  const wood = material(0x785b42, 0.88);
  const leaves = material(0x477b56, 0.92);
  const courtMaterial = material(0x3f7181, 0.84);
  const courtLine = material(0xd8e3d8, 0.7);
  addBox(
    campus,
    "campus-foundation",
    [10.7, 0.42, 8.2],
    [0, 0, 0],
    stone,
  );

  const lawn = new THREE.Mesh(
    new THREE.PlaneGeometry(10.35, 7.85),
    grass,
  );
  lawn.name = "campus-lawn";
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = 0.215;
  lawn.receiveShadow = true;
  campus.add(lawn);

  createBuilding(campus, {
    x: -1.45,
    z: -1.1,
    width: 4.1,
    depth: 2.45,
    height: 2.38,
    floors: 2,
    wall: mainWall,
    side: sideWall,
    roof,
    glass,
    frame,
    concrete,
  });
  createBuilding(campus, {
    x: 2.35,
    z: -1.27,
    width: 2.45,
    depth: 2.18,
    height: 1.62,
    floors: 1,
    wall: annexWall,
    side: sideWall,
    roof,
    glass,
    frame,
    concrete,
  });
  createBuilding(campus, {
    x: -3.9,
    z: -2.62,
    width: 1.48,
    depth: 1.4,
    height: 1.32,
    floors: 1,
    wall: annexWall,
    side: sideWall,
    roof,
    glass,
    frame,
    concrete,
  });

  addBox(campus, "front-walkway", [1.28, 0.045, 3.25], [-1.45, 0.25, 1.9], path);
  addBox(campus, "cross-walkway", [3.7, 0.045, 0.62], [1.3, 0.25, 0.45], path);

  const courtX = 3.67;
  const courtZ = 1.57;
  const courtWidth = 2.35;
  const courtDepth = 2.55;
  addBox(
    campus,
    "basketball-court",
    [courtWidth, 0.035, courtDepth],
    [courtX, 0.25, courtZ],
    courtMaterial,
  );
  const lineY = 0.273;
  const lineWidth = 0.035;
  addBox(
    campus,
    "court-line-front",
    [courtWidth - 0.14, 0.014, lineWidth],
    [courtX, lineY, courtZ + courtDepth / 2 - 0.1],
    courtLine,
  );
  addBox(
    campus,
    "court-line-back",
    [courtWidth - 0.14, 0.014, lineWidth],
    [courtX, lineY, courtZ - courtDepth / 2 + 0.1],
    courtLine,
  );
  addBox(
    campus,
    "court-line-left",
    [lineWidth, 0.014, courtDepth - 0.18],
    [courtX - courtWidth / 2 + 0.1, lineY, courtZ],
    courtLine,
  );
  addBox(
    campus,
    "court-line-right",
    [lineWidth, 0.014, courtDepth - 0.18],
    [courtX + courtWidth / 2 - 0.1, lineY, courtZ],
    courtLine,
  );
  addBox(
    campus,
    "court-midline",
    [courtWidth - 0.14, 0.014, lineWidth],
    [courtX, lineY, courtZ],
    courtLine,
  );
  const centerCircle = new THREE.Mesh(
    new THREE.RingGeometry(0.36, 0.39, 32),
    courtLine,
  );
  centerCircle.rotation.x = -Math.PI / 2;
  centerCircle.position.set(courtX, lineY + 0.008, courtZ);
  campus.add(centerCircle);

  for (const hoopZ of [courtZ - courtDepth / 2 + 0.22, courtZ + courtDepth / 2 - 0.22]) {
    addBox(
      campus,
      "basketball-pole",
      [0.07, 1.55, 0.07],
      [courtX, 1.02, hoopZ],
      stone,
    );
    addBox(
      campus,
      "basketball-backboard",
      [0.72, 0.46, 0.07],
      [courtX, 1.75, hoopZ],
      concrete,
    );
    const hoop = new THREE.Mesh(
      new THREE.TorusGeometry(0.2, 0.025, 8, 24),
      material(0xc75b40, 0.5),
    );
    hoop.rotation.x = Math.PI / 2;
    hoop.position.set(courtX, 1.54, hoopZ + (hoopZ < courtZ ? 0.18 : -0.18));
    hoop.castShadow = true;
    campus.add(hoop);
  }

  const solarPanel = material(0x1e3c52, 0.28, 0.42);
  for (let row = 0; row < 2; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      addBox(
        campus,
        "roof-solar-panel",
        [0.55, 0.035, 0.5],
        [-2.45 + column * 0.7, 2.98, -1.55 + row * 0.65],
        solarPanel,
      );
    }
  }

  for (const [treeX, treeZ, scale] of [
    [-4.5, 1.5, 0.9],
    [-4.45, -0.7, 0.78],
    [4.5, -2.5, 0.95],
    [1.55, 3.25, 0.76],
    [-3.6, 3.2, 0.82],
  ] as const) {
    createTree(campus, treeX, treeZ, scale, wood, leaves);
  }

  for (const benchX of [-2.8, 0.35]) {
    addBox(campus, "bench-seat", [0.9, 0.09, 0.27], [benchX, 0.58, 2.35], wood);
    addBox(campus, "bench-back", [0.9, 0.42, 0.08], [benchX, 0.82, 2.46], wood);
    for (const legX of [-0.34, 0.34]) {
      addBox(campus, "bench-leg", [0.08, 0.4, 0.08], [benchX + legX, 0.37, 2.35], stone);
    }
  }

  const signCanvas = document.createElement("canvas");
  signCanvas.width = 512;
  signCanvas.height = 160;
  const context = signCanvas.getContext("2d");
  if (context) {
    context.fillStyle = "#183246";
    context.fillRect(0, 0, signCanvas.width, signCanvas.height);
    context.fillStyle = "#bfe9e6";
    context.font = "700 50px Arial";
    context.fillText("CAMPUS", 28, 72);
    context.fillStyle = "#b4c5ca";
    context.font = "24px Arial";
    context.fillText("SISTEMA ESCOLAR", 31, 116);
  }
  const signTexture = new THREE.CanvasTexture(signCanvas);
  signTexture.colorSpace = THREE.SRGBColorSpace;
  const signMaterial = new THREE.MeshStandardMaterial({
    map: signTexture,
    roughness: 0.65,
  });
  addBox(campus, "campus-sign", [2.05, 0.65, 0.12], [0.25, 0.78, 3.45], signMaterial);
  for (const postX of [-0.58, 1.08]) {
    addBox(campus, "sign-post", [0.08, 0.62, 0.08], [postX, 0.51, 3.45], stone);
  }
}

function disposeScene(scene: THREE.Scene) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    for (const material of Array.isArray(object.material)
      ? object.material
      : [object.material]) {
      materials.add(material);
      if ("map" in material && material.map instanceof THREE.Texture) {
        textures.add(material.map);
      }
    }
  });

  for (const geometry of geometries) geometry.dispose();
  for (const texture of textures) texture.dispose();
  for (const material of materials) material.dispose();
}

export default function FloatingSchoolModel() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<THREE.Group>(null);
  const renderRef = useRef<(() => void) | null>(null);
  const rotationRef = useRef<Rotation>({ ...INITIAL_ROTATION });
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    rotationX: number;
    rotationY: number;
  } | null>(null);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch (error) {
      console.error("Could not initialize the 3D campus renderer.", error);
      const fallback = document.createElement("p");
      fallback.className = "campus-render-error";
      fallback.setAttribute("role", "status");
      fallback.textContent = "A visualização 3D não está disponível neste navegador.";
      host.append(fallback);
      return () => fallback.remove();
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
    camera.position.set(12.5, 10.5, 14);
    camera.lookAt(0, 0.9, 0);

    const campus = new THREE.Group();
    campus.rotation.set(rotationRef.current.x, rotationRef.current.y, 0);
    modelRef.current = campus;
    createCampus(campus);
    scene.add(campus);

    scene.add(new THREE.HemisphereLight(0xdce9f4, 0x263a3c, 2.1));

    const keyLight = new THREE.DirectionalLight(0xffe2bf, 3.2);
    keyLight.position.set(-7, 13, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.left = -11;
    keyLight.shadow.camera.right = 11;
    keyLight.shadow.camera.top = 11;
    keyLight.shadow.camera.bottom = -11;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 35;
    keyLight.shadow.normalBias = 0.025;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x83c8f2, 1.15);
    fillLight.position.set(8, 7, -9);
    scene.add(fillLight);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setClearColor(0x000000, 0);
    host.append(renderer.domElement);

    const render = () => renderer.render(scene, camera);
    renderRef.current = render;

    const resize = () => {
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      render();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    return () => {
      resizeObserver.disconnect();
      renderRef.current = null;
      modelRef.current = null;
      disposeScene(scene);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  function setRotation(rotation: Rotation) {
    const nextRotation = {
      x: Math.max(-0.65, Math.min(0.4, rotation.x)),
      y: Math.max(-1.45, Math.min(1.45, rotation.y)),
    };
    rotationRef.current = nextRotation;
    modelRef.current?.rotation.set(nextRotation.x, nextRotation.y, 0);
    renderRef.current?.();
  }

  function rotateModel(direction: number) {
    setRotation({
      x: rotationRef.current.x,
      y: rotationRef.current.y + direction * 0.22,
    });
  }

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.target instanceof Element && event.target.closest("button")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      rotationX: rotationRef.current.x,
      rotationY: rotationRef.current.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveModel(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    setRotation({
      x: drag.rotationX - (event.clientY - drag.startY) * 0.005,
      y: drag.rotationY + (event.clientX - drag.startX) * 0.006,
    });
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      rotateModel(event.key === "ArrowLeft" ? -1 : 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      setRotation({ ...INITIAL_ROTATION });
    }
  }

  return (
    <div
      ref={sceneRef}
      className="campus-scene"
      role="group"
      aria-label="Modelo 3D interativo de um campus escolar"
      tabIndex={0}
      onPointerDown={beginDrag}
      onPointerMove={moveModel}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={handleKeyDown}
    >
      <div ref={canvasHostRef} className="campus-canvas-host" aria-hidden="true" />
      <div className="campus-halo campus-halo-a" />
      <div className="campus-halo campus-halo-b" />

      <div className="campus-float-card campus-float-card-top">
        <span className="campus-float-icon">
          <GraduationCap size={17} />
        </span>
        <span>
          <strong>Campus conectado</strong>
          <small>Conhecimento em movimento</small>
        </span>
      </div>
      <div className="campus-float-card campus-float-card-side">
        <span className="campus-float-icon campus-float-icon-violet">
          <BookOpen size={16} />
        </span>
        <span>
          <strong>Novos caminhos</strong>
          <small>Começam aqui</small>
        </span>
      </div>
      <div className="campus-model-controls" aria-label="Controles do modelo 3D">
        <button
          type="button"
          aria-label="Girar campus para a esquerda"
          title="Girar para a esquerda"
          onClick={() => rotateModel(-1)}
        >
          <ChevronLeft size={17} />
        </button>
        <button
          type="button"
          aria-label="Restaurar a posição do campus"
          title="Restaurar posição"
          onClick={() => setRotation({ ...INITIAL_ROTATION })}
        >
          <RotateCcw size={15} />
        </button>
        <button
          type="button"
          aria-label="Girar campus para a direita"
          title="Girar para a direita"
          onClick={() => rotateModel(1)}
        >
          <ChevronRight size={17} />
        </button>
      </div>
      <div className="campus-model-caption">
        <Sparkles size={14} /> Arraste para girar · ← → para navegar
      </div>
    </div>
  );
}
