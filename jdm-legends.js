// JDM Legends — procedural Three.js car models
// Usage:
//   import * as THREE from "three";
//   import { createJdmGarage } from "./jdm-legends.js";
//   const cars = createJdmGarage(THREE, scene);
//   cars[0].position.set(0, 0, 0);
//
// Car local axes: front = -Z, up = +Y. Units are approximately metres.
// These are original, game-ready stylized meshes inspired by the listed car
// categories, not scans or exact manufacturer CAD models.

export const JDM_CARS = [
  { id: "skyline-r34", name: "Nissan Skyline R34", color: 0x1678c8, length: 4.65, width: 1.86, height: 1.30, wheelbase: 2.66, wheelZ: 1.33, wheelX: 0.91, style: "coupe", spoiler: "gt", hood: "vent", lamps: "quad", ride: 0.42 },
  { id: "supra-a80", name: "Toyota Supra A80", color: 0xf07818, length: 4.52, width: 1.81, height: 1.27, wheelbase: 2.55, wheelZ: 1.275, wheelX: 0.88, style: "longcoupe", spoiler: "high", hood: "smooth", lamps: "round", ride: 0.43 },
  { id: "rx7-fd", name: "Mazda RX-7 FD", color: 0x9f252b, length: 4.29, width: 1.76, height: 1.22, wheelbase: 2.43, wheelZ: 1.215, wheelX: 0.86, style: "round", spoiler: "low", hood: "smooth", lamps: "pop", ride: 0.41 },
  { id: "nsx-na1", name: "Honda NSX NA1", color: 0xe9e9e5, length: 4.43, width: 1.81, height: 1.17, wheelbase: 2.53, wheelZ: 1.265, wheelX: 0.88, style: "mid", spoiler: "none", hood: "smooth", lamps: "slim", ride: 0.40 },
  { id: "silvia-s15", name: "Nissan Silvia S15", color: 0xe5c51d, length: 4.45, width: 1.73, height: 1.25, wheelbase: 2.525, wheelZ: 1.262, wheelX: 0.84, style: "coupe", spoiler: "low", hood: "vent", lamps: "slim", ride: 0.42 },
  { id: "wrx-sti", name: "Subaru WRX STI", color: 0x174caa, length: 4.46, width: 1.74, height: 1.47, wheelbase: 2.525, wheelZ: 1.262, wheelX: 0.85, style: "sedan", spoiler: "rally", hood: "scoop", lamps: "angular", ride: 0.48 },
  { id: "evo-ix", name: "Mitsubishi Lancer Evo IX", color: 0xb51e26, length: 4.49, width: 1.77, height: 1.45, wheelbase: 2.625, wheelZ: 1.312, wheelX: 0.87, style: "sedan", spoiler: "rally", hood: "vent", lamps: "angular", ride: 0.48 },
  { id: "350z", name: "Nissan 350Z", color: 0xb9bec4, length: 4.31, width: 1.81, height: 1.27, wheelbase: 2.65, wheelZ: 1.325, wheelX: 0.89, style: "round", spoiler: "low", hood: "smooth", lamps: "sweep", ride: 0.43 }
];

export function createJdmGarage(THREE, scene, options = {}) {
  const cars = JDM_CARS.map((spec, i) => {
    const car = createJdmCar(THREE, spec, options);
    car.userData.carSpec = spec;
    car.position.x = options.spacing === undefined
      ? (i - 3.5) * 5.2
      : i * options.spacing;

    if (scene) scene.add(car);
    return car;
  });

  return cars;
}

export function createJdmCar(THREE, specOrId, options = {}) {
  const spec = typeof specOrId === "string"
    ? JDM_CARS.find(c => c.id === specOrId)
    : specOrId;

  if (!spec) throw new Error("Unknown JDM car: " + specOrId);

  const root = new THREE.Group();
  root.name = spec.name;

  const L = spec.length;
  const W = spec.width;
  const H = spec.height;

  const paint = mat(THREE, spec.color, 0.32, 0.35);
  const darkPaint = mat(THREE, shade(spec.color, 0.62), 0.38, 0.28);

  const glass = new THREE.MeshStandardMaterial({
    color: 0x152532,
    metalness: 0.25,
    roughness: 0.16,
    transparent: true,
    opacity: 0.91
  });

  const trim = mat(THREE, 0x11151a, 0.12, 0.48);
  const rubber = mat(THREE, 0x101114, 0, 0.9);
  const rim = mat(THREE, 0xbfc6cc, 0.82, 0.22);
  const rimDark = mat(THREE, 0x343b43, 0.7, 0.3);

  const head = new THREE.MeshStandardMaterial({
    color: 0xe9f5ff,
    emissive: 0x8dbce5,
    emissiveIntensity: 0.35,
    roughness: 0.18
  });

  const tail = new THREE.MeshStandardMaterial({
    color: 0xd51f27,
    emissive: 0x6e0000,
    emissiveIntensity: 0.28,
    roughness: 0.25
  });

  const orange = mat(THREE, 0xff9b26, 0.1, 0.3);

  function addBox(name, x, y, z, sx, sy, sz, material) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(sx, sy, sz),
      material
    );

    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    root.add(mesh);
    return mesh;
  }

  function addCylinder(name, x, y, z, radius, depth, material, axis = "x", segments = 24) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, depth, segments),
      material
    );

    mesh.name = name;

    if (axis === "x") mesh.rotation.z = Math.PI / 2;
    else if (axis === "z") mesh.rotation.x = Math.PI / 2;

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    root.add(mesh);
    return mesh;
  }

  const floorY = spec.ride + 0.22;

  addBox("underbody", 0, spec.ride + 0.10, 0,
    W * 0.82, 0.22, L * 0.78, trim);

  addBox("main body", 0, floorY + 0.18, 0.02,
    W, 0.48, L * 0.91, paint);

  addBox("front bumper", 0, floorY + 0.05, -L * 0.455,
    W * 0.99, 0.23, 0.20, darkPaint);

  addBox("rear bumper", 0, floorY + 0.05, L * 0.455,
    W * 0.99, 0.23, 0.20, darkPaint);

  addBox("hood", 0, floorY + 0.425, -L * 0.285,
    W * 0.91, 0.13, L * 0.30, paint);

  addBox("rear deck", 0, floorY + 0.425, L * 0.335,
    W * 0.91, 0.13, L * 0.22, paint);

  // ── Cabin / greenhouse ─────────────────────────
  const cabinZ = spec.style === "mid" ? 0.00 : -0.005;

  const cabinLen = spec.style === "sedan"
    ? L * 0.42
    : spec.style === "longcoupe"
      ? L * 0.39
      : L * 0.38;

  const cabinH = spec.style === "sedan"
    ? 0.66
    : spec.style === "mid"
      ? 0.58
      : 0.62;

  const cabinW = W * 0.76;
  const cabinY = floorY + 0.72;

  addBox("greenhouse", 0, cabinY, cabinZ,
    cabinW, cabinH, cabinLen, paint);

  addBox("roof", 0, cabinY + cabinH * 0.48,
    cabinZ + 0.015,
    cabinW * 0.91, 0.10, cabinLen * 0.58, paint);

  const sideWindowY = cabinY + 0.035;

  for (const side of [-1, 1]) {
    const x = side * (cabinW / 2 + 0.006);

    addBox("side glass front", x, sideWindowY,
      cabinZ - cabinLen * 0.20,
      0.018, cabinH * 0.48, cabinLen * 0.31, glass);

    addBox("side glass rear", x, sideWindowY,
      cabinZ + cabinLen * 0.20,
      0.018, cabinH * 0.43, cabinLen * 0.23, glass);

    addBox("window pillar", x * 1.005, sideWindowY,
      cabinZ, 0.035, cabinH * 0.56, 0.055, trim);

    addBox("side skirt", side * (W * 0.48),
      spec.ride + 0.17, 0,
      0.07, 0.13, L * 0.48, darkPaint);

    addBox("side mirror", side * (W * 0.48),
      cabinY - 0.03, -L * 0.105,
      0.16, 0.11, 0.20, paint);
  }

  const windshieldFront = addBox(
    "front windshield", 0, cabinY + 0.01,
    cabinZ - cabinLen * 0.34,
    cabinW * 0.88, 0.025, 0.035, glass
  );

  windshieldFront.rotation.x = -0.48;

  const windshieldRear = addBox(
    "rear windshield", 0, cabinY + 0.015,
    cabinZ + cabinLen * 0.34,
    cabinW * 0.86, 0.025, 0.035, glass
  );

  windshieldRear.rotation.x = 0.48;

  // ── Wheels ─────────────────────────────────────
  const wheelY = spec.ride + 0.27;

  for (const z of [-spec.wheelZ, spec.wheelZ]) {
    for (const side of [-1, 1]) {
      const x = side * spec.wheelX;

      const tyre = addCylinder(
        "rubber tyre", x, wheelY, z,
        0.36, 0.20, rubber, "x", 32
      );

      tyre.scale.z = 1.08;

      addCylinder(
        "alloy rim",
        x + side * 0.105, wheelY, z,
        0.245, 0.018, rim, "x", 24
      );

      addCylinder(
        "rim hub",
        x + side * 0.117, wheelY, z,
        0.075, 0.022, rimDark, "x", 16
      );

      for (let s = 0; s < 8; s++) {
        const a = (s / 8) * Math.PI * 2;

        const spoke = addBox(
          "wheel spoke",
          x + side * 0.122,
          wheelY,
          z,
          0.025, 0.035, 0.205,
          rimDark
        );

        spoke.rotation.x = a;
      }

      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(0.39, 0.035, 8, 24, Math.PI),
        darkPaint
      );

      arch.name = "wheel arch";
      arch.rotation.z = Math.PI;
      arch.position.set(x, wheelY + 0.02, z);
      arch.scale.set(1, 0.86, 0.42);

      root.add(arch);
    }
  }

  // ── Front fascia ───────────────────────────────
  addBox("front grille", 0, floorY + 0.13,
    -L * 0.468, W * 0.37, 0.13, 0.025, trim);

  addBox("front splitter", 0, spec.ride + 0.015,
    -L * 0.47, W * 0.96, 0.045, 0.24, trim);

  for (const side of [-1, 1]) {
    const hx = side * W * 0.36;
    const lampW = spec.lamps === "quad" ? 0.20 : 0.29;

    addBox("headlight", hx, floorY + 0.31,
      -L * 0.447, lampW, 0.095, 0.035, head);

    if (spec.lamps === "round" || spec.lamps === "quad") {
      addCylinder("round lamp detail",
        hx, floorY + 0.31, -L * 0.47,
        0.055, 0.025, head, "z", 16);
    }

    addBox("front corner indicator",
      side * W * 0.465, floorY + 0.24,
      -L * 0.448, 0.07, 0.055, 0.03, orange);

    addBox("rear tail lamp",
      side * W * 0.37, floorY + 0.31,
      L * 0.465, 0.22, 0.09, 0.04, tail);

    addBox("rear reflector",
      side * W * 0.46, floorY + 0.15,
      L * 0.465, 0.08, 0.045, 0.03, orange);

    addBox("front brake duct",
      side * W * 0.34, floorY + 0.10,
      -L * 0.47, 0.22, 0.12, 0.03, trim);
  }

  // ── Hood details ───────────────────────────────
  if (spec.hood === "scoop") {
    addBox("hood scoop base", 0,
      floorY + 0.51, -L * 0.29,
      0.48, 0.12, 0.42, darkPaint);

    addBox("hood scoop opening", 0,
      floorY + 0.575, -L * 0.29,
      0.31, 0.025, 0.22, trim);

  } else if (spec.hood === "vent") {
    for (const side of [-1, 1]) {
      const vent = addBox("hood vent",
        side * W * 0.22,
        floorY + 0.50,
        -L * 0.25,
        0.22, 0.018, 0.36, trim);

      vent.rotation.y = side * -0.10;
    }
  }

  // ── Rear spoiler ───────────────────────────────
  if (spec.spoiler !== "none") {
    const wingY = floorY + 0.57 +
      (spec.spoiler === "high" ||
       spec.spoiler === "rally" ? 0.24 : 0);

    const wingZ = L * 0.405;

    for (const side of [-1, 1]) {
      const support = addBox(
        "wing support",
        side * W * 0.29,
        wingY - 0.10,
        wingZ,
        0.055, 0.27, 0.07, trim
      );

      support.rotation.x = -0.12;
    }

    const wing = addBox(
      "rear wing",
      0,
      wingY + 0.04,
      wingZ,
      W * (spec.spoiler === "rally" ? 1.12 : 1.02),
      0.075,
      spec.spoiler === "gt" ? 0.34 : 0.24,
      darkPaint
    );

    wing.rotation.x = -0.04;
  }

  // ── Door handles and diffuser ──────────────────
  for (const side of [-1, 1]) {
    addBox("door handle",
      side * (W * 0.485),
      floorY + 0.34,
      0.03,
      0.025, 0.035, 0.12, rimDark);

    addBox("rear diffuser fin",
      side * W * 0.25,
      spec.ride + 0.06,
      L * 0.46,
      0.045, 0.10, 0.22, trim);
  }

  // ── Exhaust ────────────────────────────────────
  addCylinder(
    "exhaust tip",
    -W * 0.30,
    spec.ride + 0.12,
    L * 0.49,
    0.065, 0.13, rimDark, "z", 16
  );

  addCylinder(
    "exhaust tip",
    W * 0.30,
    spec.ride + 0.12,
    L * 0.49,
    0.065, 0.13, rimDark, "z", 16
  );

  // ── Front badge ────────────────────────────────
  addBox("front badge", 0,
    floorY + 0.28,
    -L * 0.474,
    0.10, 0.045, 0.018, rim);

  root.traverse(obj => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  root.userData.spec = spec;

  return root;
}

// Materials
function mat(THREE, color, metalness = 0.2, roughness = 0.4) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness,
    roughness
  });
}

// Darken paint color
function shade(hex, factor) {
  const r = Math.max(0, Math.min(255,
    Math.round(((hex >> 16) & 255) * factor)));

  const g = Math.max(0, Math.min(255,
    Math.round(((hex >> 8) & 255) * factor)));

  const b = Math.max(0, Math.min(255,
    Math.round((hex & 255) * factor)));

  return (r << 16) | (g << 8) | b;
}