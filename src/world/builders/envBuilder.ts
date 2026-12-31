import * as THREE from 'three';
import type { ProceduralTextures } from '../textures';
import { groundHeightAt, isLakeWater, lakeSignedDistance } from '../worldLogic';
import { DISTRICTS, DUCKY_DOCKS, RIVER_INNER, RIVER_OUTER, TRAIN_STATIONS } from '../worldData';

export interface EnvHandles {
  waterMesh: THREE.Mesh;
  waterMat: THREE.MeshStandardMaterial;
  windmillBlades: THREE.Group;
  lighthouseBeam: THREE.Group;
  beaconPetalRing: THREE.Group;
  lampMaterials: THREE.MeshStandardMaterial[];
  clouds: THREE.Group[];
  skyMat: THREE.ShaderMaterial;
}

export function buildRoboTownEnvironment(
  scene: THREE.Scene,
  tex: ProceduralTextures,
): EnvHandles {
  const lampMaterials: THREE.MeshStandardMaterial[] = [];

  // --- 1. Gradient Sky Dome ---
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(0x62b4e5) },
      uHorizonColor: { value: new THREE.Color(0xdcf2ec) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      varying vec3 vWorldPos;
      void main() {
        float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.62));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(190, 24, 16), skyMat);
  scene.add(skyDome);

  // --- 2. Rolling Prairie & Shoreline Terrain ---
  const terrainGeo = new THREE.PlaneGeometry(180, 180, 68, 68);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const cGrass = new THREE.Color(0xffffff);
  const cSand = new THREE.Color(0xeadbb6);
  const cLakeBed = new THREE.Color(0x88b8b2);

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const h = groundHeightAt(x, z);
    posAttr.setY(i, h);

    const sd = lakeSignedDistance(x, z);
    const col = sd < -0.2 ? cLakeBed : sd < 3.6 ? cSand : cGrass;
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    map: tex.grassMap,
    bumpMap: tex.grassBump,
    bumpScale: 0.1,
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.0,
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  scene.add(terrain);

  // --- 3. Great Lakes Water Surface ---
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x1e8eb3,
    bumpMap: tex.waterBump,
    bumpScale: 0.12,
    roughness: 0.18,
    metalness: 0.16,
    transparent: true,
    opacity: 0.92,
  });
  const waterMesh = new THREE.Mesh(new THREE.CircleGeometry(95, 48), waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(24, -0.05, 48);
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);

  // --- 3b. RoboDucky River ring around the edge of town ---
  const riverMesh = new THREE.Mesh(new THREE.RingGeometry(RIVER_INNER - 1.2, RIVER_OUTER + 1.2, 128, 1), waterMat);
  riverMesh.rotation.x = -Math.PI / 2;
  riverMesh.position.y = -0.06;
  riverMesh.receiveShadow = true;
  scene.add(riverMesh);

  // --- 3c. Train platforms (one per district) ---
  const platformStone = new THREE.MeshStandardMaterial({ color: 0xe9dfca, roughness: 0.8 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x6d5b4a, roughness: 0.7, metalness: 0.3 });
  for (const st of TRAIN_STATIONS) {
    const color = new THREE.Color(DISTRICTS.find((d) => d.id === st.district)?.color ?? '#2f6ea8');
    const accent = new THREE.MeshStandardMaterial({ color, roughness: 0.5 });
    const g = new THREE.Group();
    g.position.set(st.pos.x, groundHeightAt(st.pos.x, st.pos.z), st.pos.z);
    g.rotation.y = st.facing;
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.45, 0.28, 24), platformStone);
    pad.position.y = 0.14;
    pad.receiveShadow = true;
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.09, 6, 32), accent);
    stripe.rotation.x = Math.PI / 2;
    stripe.position.y = 0.3;
    g.add(pad, stripe);
    // Two short rails running past the platform
    for (const sx of [-0.55, 0.55]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 6.4), railMat);
      rail.position.set(3.1 + sx, 0.08, 0);
      g.add(rail);
    }
    // Canopy on two posts
    for (const sz of [-1.3, 1.3]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.7, 8), railMat);
      post.position.set(-1.4, 1.5, sz);
      g.add(post);
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 3.2), accent);
    roof.position.set(-1.2, 2.88, 0);
    roof.castShadow = true;
    g.add(roof);
    scene.add(g);
  }

  // --- 3d. RoboDucky landings: a little jetty from the bank into the water ---
  const jettyWood = new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.85 });
  const duckYellow = new THREE.MeshStandardMaterial({ color: 0xf4be2d, roughness: 0.45 });
  for (const dock of DUCKY_DOCKS) {
    const flagPost = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.4, 8), jettyWood);
    flagPost.position.set(dock.pos.x, groundHeightAt(dock.pos.x, dock.pos.z) + 1.2, dock.pos.z);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.8), duckYellow);
    flag.position.set(dock.pos.x, groundHeightAt(dock.pos.x, dock.pos.z) + 2.15, dock.pos.z + 0.4);
    scene.add(flagPost, flag);
    // The Cove landing uses the existing boardwalk pier
    if (dock.id === 'dock-cove') continue;
    const dx = dock.waterPos.x - dock.pos.x;
    const dz = dock.waterPos.z - dock.pos.z;
    const len = Math.hypot(dx, dz);
    const jetty = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.2, len + 1.2), jettyWood);
    jetty.position.set(
      (dock.pos.x + dock.waterPos.x) / 2,
      Math.max(0.35, groundHeightAt(dock.pos.x, dock.pos.z) + 0.1),
      (dock.pos.z + dock.waterPos.z) / 2,
    );
    jetty.rotation.y = Math.atan2(dx, dz);
    jetty.receiveShadow = true;
    jetty.castShadow = true;
    scene.add(jetty);
  }

  // --- 4. Curved Limestone Pathways connecting all 4 Districts ---
  const pathMat = new THREE.MeshStandardMaterial({
    color: 0xd8c6a1,
    roughness: 0.92,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const addPathCurve = (pts: [number, number][], width = 2.9) => {
    const curve = new THREE.CatmullRomCurve3(
      pts.map(([x, z]) => new THREE.Vector3(x, groundHeightAt(x, z) + 0.06, z)),
    );
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, width / 2, 6, false), pathMat);
    tube.scale.set(1, 0.14, 1);
    tube.receiveShadow = true;
    scene.add(tube);
  };
  // Central Plaza ring + spoke trails
  addPathCurve([[0, 18], [0, 8], [0, 0]], 4.0);
  addPathCurve([[0, 4], [-10, -2], [-19, -5], [-26, -11]], 3.0);
  addPathCurve([[0, 4], [11, -1], [20, -6], [27, -13]], 3.0);
  addPathCurve([[0, 10], [6, 17], [12, 24], [18, 29]], 3.0);

  // --- 5. Central Plaza: Chicago-inspired Green Beacon Spire & Be Friendly Arch ---
  const towerGroup = new THREE.Group();
  towerGroup.position.set(0, groundHeightAt(0, -11), -11);

  const creamStone = new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.72, metalness: 0.04 });
  const cobaltTrim = new THREE.MeshStandardMaterial({ color: 0x255d94, roughness: 0.35, metalness: 0.32 });
  const glassTeal = new THREE.MeshStandardMaterial({
    color: 0x4ba9c7,
    roughness: 0.16,
    metalness: 0.38,
    transparent: true,
    opacity: 0.88,
  });
  const mossGreen = new THREE.MeshStandardMaterial({ color: 0x3a8747, roughness: 0.85 });

  // Stepped eco-tower base (balanced height so full spire + solar petals fit cleanly!)
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.4, 1.2, 12), creamStone);
  plinth.position.y = 0.6;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  towerGroup.add(plinth);

  const tier1 = new THREE.Mesh(new THREE.BoxGeometry(6.2, 6.8, 6.2), glassTeal);
  tier1.position.y = 4.6;
  tier1.castShadow = true;
  towerGroup.add(tier1);

  // Hanging garden balconies
  for (const by of [3.2, 5.8, 8.2]) {
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.58, 6.8), creamStone);
    ledge.position.y = by;
    towerGroup.add(ledge);
    const greenery = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.42, 7.0), mossGreen);
    greenery.position.y = by + 0.4;
    towerGroup.add(greenery);
  }

  const tier2 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.4, 4.2), creamStone);
  tier2.position.y = 10.6;
  tier2.castShadow = true;
  towerGroup.add(tier2);

  const domeCap = new THREE.Mesh(new THREE.SphereGeometry(2.2, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), cobaltTrim);
  domeCap.position.y = 12.8;
  towerGroup.add(domeCap);

  // Rotating solar petal ring
  const beaconPetalRing = new THREE.Group();
  beaconPetalRing.position.y = 13.6;
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 2.8), new THREE.MeshStandardMaterial({
      color: 0xf4be2d,
      roughness: 0.25,
      metalness: 0.55,
    }));
    petal.position.set(Math.cos(ang) * 3.1, 0, Math.sin(ang) * 3.1);
    petal.rotation.y = -ang + Math.PI / 2;
    beaconPetalRing.add(petal);
  }
  towerGroup.add(beaconPetalRing);

  // Spire mast + warm top lamp
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 4.0, 10), cobaltTrim);
  spire.position.y = 15.6;
  towerGroup.add(spire);
  const spireGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff3b8,
    emissive: 0xf4be2d,
    emissiveIntensity: 0.6,
    roughness: 0.1,
  });
  lampMaterials.push(spireGlowMat);
  const spireBulb = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 12), spireGlowMat);
  spireBulb.position.y = 17.7;
  towerGroup.add(spireBulb);

  scene.add(towerGroup);

  // Plaza Reflective Fountain
  const fountain = new THREE.Group();
  fountain.position.set(0, groundHeightAt(0, -0.5), -0.5);
  const fRim = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, 0.7, 20), creamStone);
  fRim.position.y = 0.35;
  fRim.castShadow = true;
  fRim.receiveShadow = true;
  const fWater = new THREE.Mesh(new THREE.CircleGeometry(1.95, 20), waterMat);
  fWater.rotation.x = -Math.PI / 2;
  fWater.position.y = 0.68;
  const fCore = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 1.5, 12), cobaltTrim);
  fCore.position.y = 0.9;
  fountain.add(fRim, fWater, fCore);
  scene.add(fountain);

  // "BE FRIENDLY" Entry Archway framing the spawn view
  const arch = new THREE.Group();
  arch.position.set(0, groundHeightAt(0, 8.2), 8.2);
  for (const sx of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 4.6, 12), creamStone);
    pillar.position.set(sx * 3.4, 2.3, 0);
    pillar.castShadow = true;
    arch.add(pillar);
  }
  const archBoard = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 1.7, 0.32),
    new THREE.MeshStandardMaterial({ map: tex.archSign, roughness: 0.5 }),
  );
  archBoard.position.y = 4.9;
  archBoard.castShadow = true;
  arch.add(archBoard);
  scene.add(arch);

  // --- 6. District 2: RoboTaterTown (Barn, Greenhouse, Windmill, Raised Potato Beds) ---
  const taterGroup = new THREE.Group();
  const redBarnMat = new THREE.MeshStandardMaterial({ color: 0xb53c30, roughness: 0.78 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x4e392a, roughness: 0.88 });

  // Barn
  const barn = new THREE.Group();
  barn.position.set(-33, groundHeightAt(-33, -22), -22);
  barn.rotation.y = 0.35;
  const barnWall = new THREE.Mesh(new THREE.BoxGeometry(8.2, 5.2, 6.2), redBarnMat);
  barnWall.position.y = 2.6;
  barnWall.castShadow = true;
  barnWall.receiveShadow = true;
  const barnRoof = new THREE.Mesh(new THREE.ConeGeometry(6.2, 3.6, 4), roofMat);
  barnRoof.rotation.y = Math.PI / 4;
  barnRoof.scale.set(1.15, 1, 0.88);
  barnRoof.position.y = 6.9;
  barnRoof.castShadow = true;
  const barnDoor = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.1, 0.2), creamStone);
  barnDoor.position.set(0, 1.55, 3.12);
  barn.add(barnWall, barnRoof, barnDoor);
  taterGroup.add(barn);

  // Solar Glass Greenhouse Dome
  const greenhouse = new THREE.Group();
  greenhouse.position.set(-24, groundHeightAt(-24, -22.5), -22.5);
  const ghBase = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 4.1, 0.9, 18), creamStone);
  ghBase.position.y = 0.45;
  const ghDome = new THREE.Mesh(
    new THREE.SphereGeometry(3.9, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({
      color: 0xdff7fa,
      roughness: 0.14,
      metalness: 0.2,
      transparent: true,
      opacity: 0.56,
    }),
  );
  ghDome.position.y = 0.85;
  // Inner lush green sprout cluster
  const innerBush = new THREE.Mesh(new THREE.SphereGeometry(1.9, 12, 10), mossGreen);
  innerBush.scale.set(1.3, 0.65, 1.3);
  innerBush.position.y = 1.25;
  greenhouse.add(ghBase, innerBush, ghDome);
  taterGroup.add(greenhouse);

  // Windmill (Great Lakes rain-sipper pump!)
  const windmill = new THREE.Group();
  windmill.position.set(-39, groundHeightAt(-39, -11), -11);
  windmill.rotation.y = 0.8;
  const wmTower = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.55, 9.6, 8), creamStone);
  wmTower.position.y = 4.8;
  wmTower.castShadow = true;
  windmill.add(wmTower);
  const windmillBlades = new THREE.Group();
  windmillBlades.position.set(0, 9.2, 0.9);
  for (let i = 0; i < 4; i++) {
    const bladeWrap = new THREE.Group();
    bladeWrap.rotation.z = (i * Math.PI) / 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.75, 4.1, 0.12), cobaltTrim);
    blade.position.y = 2.1;
    blade.castShadow = true;
    bladeWrap.add(blade);
    windmillBlades.add(bladeWrap);
  }
  const wmHub = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), new THREE.MeshStandardMaterial({ color: 0xd98042, metalness: 0.6, roughness: 0.3 }));
  windmillBlades.add(wmHub);
  windmill.add(windmillBlades);
  taterGroup.add(windmill);

  // RoboTaterTown Sign
  const taterSignMesh = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.65, 0.22),
    new THREE.MeshStandardMaterial({ map: tex.taterSign, roughness: 0.55 }),
  );
  taterSignMesh.position.set(-22, groundHeightAt(-22, -6) + 2.5, -6);
  taterSignMesh.rotation.y = 0.72;
  taterGroup.add(taterSignMesh);
  for (const dx of [-1.8, 1.8]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.2, 8), roofMat);
    post.position.set(-22 + dx * 0.72, groundHeightAt(-22, -6) + 1.1, -6 - dx * 0.65);
    taterGroup.add(post);
  }

  // Raised terraced potato beds with blooming green sprouts
  const soilMat = new THREE.MeshStandardMaterial({ map: tex.soilMap, roughness: 0.95 });
  const bedCoords: [number, number][] = [
    [-28, -11],
    [-28, -15.5],
    [-33.5, -10.5],
  ];
  for (const [bx, bz] of bedCoords) {
    const by = groundHeightAt(bx, bz);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.45, 3.0), new THREE.MeshStandardMaterial({ color: 0x9c6e42, roughness: 0.85 }));
    frame.position.set(bx, by + 0.22, bz);
    frame.castShadow = true;
    frame.receiveShadow = true;
    taterGroup.add(frame);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 2.6), soilMat);
    soil.position.set(bx, by + 0.46, bz);
    taterGroup.add(soil);
    for (let rx = -1.4; rx <= 1.4; rx += 0.93) {
      for (let rz = -0.65; rz <= 0.65; rz += 1.3) {
        const sprout = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 7), mossGreen);
        sprout.scale.set(1.1, 0.72, 1.1);
        sprout.position.set(bx + rx, by + 0.64, bz + rz);
        taterGroup.add(sprout);
      }
    }
  }
  scene.add(taterGroup);

  // --- 7. District 3: RoboVet Clinic Dome & Pet Agility Gazebo ---
  const vetGroup = new THREE.Group();
  const clinic = new THREE.Group();
  clinic.position.set(29, groundHeightAt(29, -23), -23);
  clinic.rotation.y = -0.35;

  const clinicBase = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.8, 3.2, 20), creamStone);
  clinicBase.position.y = 1.6;
  clinicBase.castShadow = true;
  clinicBase.receiveShadow = true;
  clinic.add(clinicBase);

  const clinicDome = new THREE.Mesh(
    new THREE.SphereGeometry(5.45, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x3b8f57, roughness: 0.5, metalness: 0.08 }),
  );
  clinicDome.position.y = 3.1;
  clinicDome.castShadow = true;
  clinic.add(clinicDome);

  const vetCrossMat = new THREE.MeshStandardMaterial({ color: 0xe86f7b, roughness: 0.3, emissive: 0xd94c5b, emissiveIntensity: 0.15 });
  const doorArch = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.5, 1.4), cobaltTrim);
  doorArch.position.set(0, 1.25, 5.05);
  clinic.add(doorArch);
  const cCrossH = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 0.25), vetCrossMat);
  cCrossH.position.set(0, 4.3, 4.95);
  const cCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.4, 0.25), vetCrossMat);
  cCrossV.position.set(0, 4.3, 4.95);
  clinic.add(cCrossH, cCrossV);
  vetGroup.add(clinic);

  // Cozy Heated Cushion Gazebo for Meow Meow & Dogatrons
  const gazebo = new THREE.Group();
  gazebo.position.set(36, groundHeightAt(36, -8), -8);
  const gFloor = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.9, 0.35, 12), creamStone);
  gFloor.position.y = 0.17;
  gazebo.add(gFloor);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.0, 8), creamStone);
    p.position.set(Math.cos(a) * 2.1, 1.65, Math.sin(a) * 2.1);
    gazebo.add(p);
  }
  const gRoof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.8, 8), new THREE.MeshStandardMaterial({ color: 0xe07b42, roughness: 0.55 }));
  gRoof.position.y = 3.9;
  gRoof.castShadow = true;
  gazebo.add(gRoof);
  vetGroup.add(gazebo);

  const vetSignMesh = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.65, 0.22),
    new THREE.MeshStandardMaterial({ map: tex.vetSign, roughness: 0.55 }),
  );
  vetSignMesh.position.set(22, groundHeightAt(22, -6) + 2.5, -6);
  vetSignMesh.rotation.y = -0.68;
  vetGroup.add(vetSignMesh);
  scene.add(vetGroup);

  // --- 8. District 4: Great Lakes Lighthouse & Boardwalk Pier ---
  const pierGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.85 });
  const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.34, 11.5), woodMat);
  pierDeck.position.set(17.5, 0.55, 29.0);
  pierDeck.rotation.y = -0.25;
  pierDeck.castShadow = true;
  pierDeck.receiveShadow = true;
  pierGroup.add(pierDeck);
  for (const dz of [-4.5, 0, 4.5]) {
    for (const dx of [-1.5, 1.5]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.7, 8), woodMat);
      post.position.set(17.5 + dx * 0.96 - dz * 0.24, 0.2, 29.0 + dz * 0.96 + dx * 0.24);
      pierGroup.add(post);
    }
  }
  scene.add(pierGroup);

  // Great Lakes Lighthouse
  const lh = new THREE.Group();
  lh.position.set(31, groundHeightAt(31, 20), 20);
  const lhBase = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.5, 8.6, 16), creamStone);
  lhBase.position.y = 4.3;
  lhBase.castShadow = true;
  const lhStripe = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.22, 2.2, 16), redBarnMat);
  lhStripe.position.y = 4.4;
  const lhRoom = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 1.6, 12), spireGlowMat);
  lhRoom.position.y = 9.3;
  const lhRoof = new THREE.Mesh(new THREE.ConeGeometry(1.85, 2.1, 14), redBarnMat);
  lhRoof.position.y = 11.1;
  lh.add(lhBase, lhStripe, lhRoom, lhRoof);

  const lighthouseBeam = new THREE.Group();
  lighthouseBeam.position.y = 9.3;
  const beamCone = new THREE.Mesh(
    new THREE.ConeGeometry(3.2, 16, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffe99a,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  beamCone.rotation.x = Math.PI / 2;
  beamCone.position.z = 8.4;
  lighthouseBeam.add(beamCone);
  lh.add(lighthouseBeam);
  scene.add(lh);

  // --- 9. Stylized Sanctuary Trees (Instanced trunks + leafy canopies!) ---
  const treeCoords: [number, number, number][] = [];
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 120 && treeCoords.length < 52; i++) {
    const ang = rand() * Math.PI * 2;
    const rad = 16 + rand() * 34;
    const x = Math.cos(ang) * rad;
    const z = Math.sin(ang) * rad;
    if (isLakeWater(x, z) || lakeSignedDistance(x, z) < 3.5) continue;
    // Keep clear of pathways, spawn camera sightlines & district plazas
    if (Math.hypot(x, z) < 16.5) continue;
    if (Math.abs(x) < 12 && z > 8 && z < 32) continue;
    if (Math.hypot(x + 29, z + 12) < 15.5) continue;
    if (Math.hypot(x - 28, z + 14) < 15.5) continue;
    // Keep train platforms and RoboDucky landings clear
    if (TRAIN_STATIONS.some((st) => Math.hypot(x - st.pos.x, z - st.pos.z) < 5)) continue;
    if (DUCKY_DOCKS.some((d) => Math.hypot(x - d.pos.x, z - d.pos.z) < 6)) continue;
    if (Math.hypot(x - 16, z - 27) < 13.5) continue;
    treeCoords.push([x, z, 0.82 + rand() * 0.36]);
  }

  const trunkGeo = new THREE.CylinderGeometry(0.24, 0.36, 2.8, 8);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x69452d, roughness: 0.92 });
  const canopyGeo = new THREE.IcosahedronGeometry(1.75, 1);
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82 });

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCoords.length);
  trunks.castShadow = true;
  canopies.castShadow = true;

  const dummy = new THREE.Object3D();
  const cTints = [0x3b8744, 0x4d9949, 0x2f753e, 0x62a64e];
  const tmpCol = new THREE.Color();

  treeCoords.forEach(([tx, tz, sc], idx) => {
    const ty = groundHeightAt(tx, tz);
    dummy.position.set(tx, ty + 1.3 * sc, tz);
    dummy.rotation.set(0, rand() * Math.PI, 0);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    trunks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, ty + 3.45 * sc, tz);
    dummy.scale.set(sc * (0.95 + rand() * 0.2), sc * (0.88 + rand() * 0.25), sc * (0.95 + rand() * 0.2));
    dummy.updateMatrix();
    canopies.setMatrixAt(idx, dummy.matrix);
    tmpCol.setHex(cTints[idx % cTints.length]);
    canopies.setColorAt(idx, tmpCol);
  });
  trunks.computeBoundingSphere();
  canopies.computeBoundingSphere();
  scene.add(trunks, canopies);

  // --- 10. Fluffy Storybook Clouds ---
  const clouds: THREE.Group[] = [];
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xfdfaf2, roughness: 0.95 });
  for (let i = 0; i < 9; i++) {
    const cl = new THREE.Group();
    const ang = (i / 9) * Math.PI * 2;
    const dist = 36 + (i % 3) * 18;
    cl.position.set(Math.cos(ang) * dist, 28 + (i % 3) * 4.5, Math.sin(ang) * dist);
    for (let j = 0; j < 4; j++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(2.6 + (j % 2) * 0.9, 10, 8), cloudMat);
      puff.position.set((j - 1.5) * 2.2, (j % 2) * 0.7, (j % 3 - 1) * 0.6);
      puff.scale.set(1.2, 0.72, 1.0);
      cl.add(puff);
    }
    scene.add(cl);
    clouds.push(cl);
  }

  return {
    waterMesh,
    waterMat,
    windmillBlades,
    lighthouseBeam,
    beaconPetalRing,
    lampMaterials,
    clouds,
    skyMat,
  };
}
