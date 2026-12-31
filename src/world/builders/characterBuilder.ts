import * as THREE from 'three';
import type { BotFamily, MemorySpec, ResidentSpec } from '../types';

export interface AnimatedActor {
  root: THREE.Group;
  body: THREE.Group;
  leftArm?: THREE.Object3D;
  rightArm?: THREE.Object3D;
  leftLeg?: THREE.Object3D;
  rightLeg?: THREE.Object3D;
  antenna?: THREE.Object3D;
  tail?: THREE.Object3D;
  haloRing?: THREE.Mesh;
  beacon?: THREE.Mesh;
  phase: number;
  baseY: number;
  happyTimer: number;
  spec?: ResidentSpec;
}

function addContactShadow(parent: THREE.Group, radius: number, shadowTex: THREE.CanvasTexture) {
  const mat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(radius, 20), mat);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.03;
  parent.add(disc);
}

export interface PlayerActor extends AnimatedActor {
  /** Re-dress the player bot for its current job family and tier. */
  setLook: (family: BotFamily, tier: 1 | 2 | 3) => void;
}

const FAMILY_ACCENT: Record<BotFamily, number> = {
  explorer: 0x2f6ea8,
  farmer: 0xd48c28,
  medic: 0x439457,
  lake: 0x2c98b5,
};

/**
 * Player character: Pip, the Friendly Robot Explorer
 * Composite 12-part procedural rig pivoted at bottom-center.
 */
export function buildPlayerPip(shadowTex: THREE.CanvasTexture): PlayerActor {
  const root = new THREE.Group();
  addContactShadow(root, 0.95, shadowTex);

  const body = new THREE.Group();
  root.add(body);

  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfbf6ea, roughness: 0.42, metalness: 0.08 });
  const cobaltMat = new THREE.MeshStandardMaterial({ color: 0x2f6ea8, roughness: 0.35, metalness: 0.25 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xd98042, roughness: 0.28, metalness: 0.65 });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x1e353f,
    roughness: 0.12,
    metalness: 0.4,
    emissive: 0x174454,
    emissiveIntensity: 0.45,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x9ef0ff,
    emissive: 0x6ce5ff,
    emissiveIntensity: 1.1,
    roughness: 0.1,
  });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x4ca65d, roughness: 0.62, metalness: 0.02 });

  // Torso (rounded pill silhouette)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 0.42, 8, 16), creamMat);
  torso.position.y = 1.05;
  torso.castShadow = true;
  body.add(torso);

  // Chest belt & cobalt emblem
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.47, 0.2, 16), cobaltMat);
  belt.position.y = 0.88;
  body.add(belt);

  const heartBadge = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), copperMat);
  heartBadge.scale.set(1, 1, 0.45);
  heartBadge.position.set(0, 1.12, 0.44);
  body.add(heartBadge);

  // Solar leaf backpack
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 0.26), cobaltMat);
  pack.position.set(0, 1.12, -0.44);
  pack.castShadow = true;
  body.add(pack);

  const packCell = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.36, 0.06), visorMat);
  packCell.position.set(0, 1.12, -0.58);
  body.add(packCell);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.47, 20, 16), creamMat);
  head.scale.set(1.06, 0.92, 0.96);
  head.position.y = 1.88;
  head.castShadow = true;
  body.add(head);

  // Ear headphones
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 14), copperMat);
    ear.rotation.z = Math.PI / 2;
    ear.position.set(sx * 0.5, 1.88, 0);
    body.add(ear);
  }

  // Visor face
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.22), visorMat);
  visor.position.set(0, 1.88, 0.36);
  body.add(visor);

  // Eyes (facing +Z locally)
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), eyeMat);
    eye.scale.set(1, 1.2, 0.5);
    eye.position.set(sx * 0.16, 1.9, 0.48);
    body.add(eye);
  }

  // Leaf antenna
  const antenna = new THREE.Group();
  antenna.position.set(0, 2.3, 0);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.36, 8), copperMat);
  stem.position.y = 0.18;
  antenna.add(stem);
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), leafMat);
  leaf.scale.set(1.4, 0.36, 0.72);
  leaf.position.set(0.14, 0.38, 0);
  leaf.rotation.z = 0.45;
  antenna.add(leaf);
  body.add(antenna);

  // Arms
  const buildArm = (sx: number) => {
    const arm = new THREE.Group();
    arm.position.set(sx * 0.56, 1.26, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), copperMat);
    arm.add(shoulder);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.32, 6, 10), creamMat);
    forearm.position.y = -0.26;
    forearm.castShadow = true;
    arm.add(forearm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), cobaltMat);
    hand.position.y = -0.46;
    arm.add(hand);
    return arm;
  };
  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  body.add(leftArm, rightArm);

  // Legs
  const buildLeg = (sx: number) => {
    const leg = new THREE.Group();
    leg.position.set(sx * 0.24, 0.58, 0);
    const knee = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.24, 6, 10), copperMat);
    knee.position.y = -0.22;
    knee.castShadow = true;
    leg.add(knee);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.36), cobaltMat);
    boot.position.set(0, -0.48, 0.06);
    boot.castShadow = true;
    leg.add(boot);
    return leg;
  };
  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);
  body.add(leftLeg, rightLeg);

  // --- Job gear: one hat per bot family, plus tier studs and a tier-3 glow ring ---
  const gear: Record<BotFamily, THREE.Group> = {
    explorer: new THREE.Group(),
    farmer: new THREE.Group(),
    medic: new THREE.Group(),
    lake: new THREE.Group(),
  };

  // Explorer: ranger cap with a headlamp
  {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), cobaltMat);
    cap.position.y = 2.12;
    cap.scale.set(1.08, 0.7, 1.05);
    const bill = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 16, 1, false, -Math.PI / 2, Math.PI), cobaltMat);
    bill.position.set(0, 2.13, 0.3);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), eyeMat);
    lamp.position.set(0, 2.3, 0.4);
    gear.explorer.add(cap, bill, lamp);
  }
  // Farm bot: wide straw hat
  {
    const strawMat = new THREE.MeshStandardMaterial({ color: 0xe6c36a, roughness: 0.85 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.05, 20), strawMat);
    brim.position.y = 2.2;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.3, 16), strawMat);
    crown.position.y = 2.36;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.07, 16), cobaltMat);
    band.position.y = 2.26;
    gear.farmer.add(brim, crown, band);
  }
  // Care bot: clinic cap with a white cross
  {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.2, 16), cobaltMat);
    cap.position.y = 2.24;
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.06), whiteMat);
    crossH.position.set(0, 2.25, 0.43);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.06), whiteMat);
    crossV.position.set(0, 2.25, 0.43);
    gear.medic.add(cap, crossH, crossV);
  }
  // Water bot: sunny ducky-bill visor and a life ring
  {
    const duckMat = new THREE.MeshStandardMaterial({ color: 0xf4be2d, roughness: 0.4 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.06, 8, 20), duckMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 2.12;
    const bill = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshStandardMaterial({ color: 0xf08a24, roughness: 0.4 }));
    bill.scale.set(1.3, 0.35, 1);
    bill.position.set(0, 2.14, 0.48);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.09, 8, 20), new THREE.MeshStandardMaterial({ color: 0xff6b5a, roughness: 0.5 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.88;
    gear.lake.add(band, bill, ring);
  }
  for (const g of Object.values(gear)) {
    g.visible = false;
    body.add(g);
  }

  // Tier studs on the belt: one per job level
  const studs: THREE.Mesh[] = [];
  const studMat = new THREE.MeshStandardMaterial({ color: 0xf4be2d, roughness: 0.3, metalness: 0.6, emissive: 0x6b4a00, emissiveIntensity: 0.4 });
  for (let i = 0; i < 3; i++) {
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), studMat);
    const ang = (i - 1) * 0.42;
    stud.position.set(Math.sin(ang) * 0.49, 0.88, Math.cos(ang) * 0.49);
    studs.push(stud);
    body.add(stud);
  }

  // Tier 3 glow ring at the feet
  const glowRing = new THREE.Mesh(
    new THREE.RingGeometry(0.9, 1.08, 32),
    new THREE.MeshBasicMaterial({ color: 0xf4be2d, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false }),
  );
  glowRing.rotation.x = -Math.PI / 2;
  glowRing.position.y = 0.05;
  root.add(glowRing);

  const setLook = (family: BotFamily, tier: 1 | 2 | 3) => {
    cobaltMat.color.setHex(FAMILY_ACCENT[family]);
    (Object.keys(gear) as BotFamily[]).forEach((f) => {
      // The starter Explorer keeps Pip's original leaf-antenna look
      gear[f].visible = f === family && !(f === 'explorer' && tier === 1);
    });
    studs.forEach((stud, i) => {
      stud.visible = i < tier;
    });
    glowRing.visible = tier === 3;
    // Higher tiers stand a little taller and prouder
    const s = 1 + (tier - 1) * 0.07;
    root.scale.set(s, s, s);
    antenna.visible = family === 'explorer' && tier === 1;
  };
  setLook('explorer', 1);

  return {
    root,
    body,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    antenna,
    phase: 0,
    baseY: 0,
    happyTimer: 0,
    setLook,
  };
}

/**
 * Builds any of our 8 charming RoboTown residents with distinctive silhouettes.
 */
export function buildResident(spec: ResidentSpec, shadowTex: THREE.CanvasTexture): AnimatedActor {
  const root = new THREE.Group();
  root.position.set(spec.pos.x, 0, spec.pos.z);
  root.rotation.y = spec.facing;

  const body = new THREE.Group();
  root.add(body);

  const primary = new THREE.MeshStandardMaterial({
    color: spec.primaryColor,
    roughness: 0.48,
    metalness: 0.08,
  });
  const accent = new THREE.MeshStandardMaterial({
    color: spec.accentColor,
    roughness: 0.32,
    metalness: 0.25,
  });
  const brass = new THREE.MeshStandardMaterial({
    color: 0xd99b43,
    roughness: 0.26,
    metalness: 0.72,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x1a2e36,
    roughness: 0.12,
    metalness: 0.35,
  });
  const eyeGlow = new THREE.MeshStandardMaterial({
    color: 0xfff0b8,
    emissive: 0xffc864,
    emissiveIntensity: 1.0,
    roughness: 0.1,
  });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x4ba65c, roughness: 0.65 });

  let leftArm: THREE.Object3D | undefined;
  let rightArm: THREE.Object3D | undefined;
  let antenna: THREE.Object3D | undefined;
  let tail: THREE.Object3D | undefined;
  let beacon: THREE.Mesh | undefined;

  if (spec.archetype === 'potatobot') {
    addContactShadow(root, 1.0, shadowTex);
    // Plump textured russet potato hull
    const potato = new THREE.Mesh(new THREE.SphereGeometry(0.66, 18, 16), new THREE.MeshStandardMaterial({
      color: spec.primaryColor,
      roughness: 0.85,
      metalness: 0.02,
    }));
    potato.scale.set(1.0, 1.24, 0.92);
    potato.position.y = 1.05;
    potato.castShadow = true;
    body.add(potato);

    // Overalls band
    const overalls = new THREE.Mesh(new THREE.CylinderGeometry(0.63, 0.56, 0.56, 16), accent);
    overalls.position.y = 0.78;
    body.add(overalls);

    // Cute glowing visor face
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.28, 0.2), visorMat);
    visor.position.set(0, 1.22, 0.52);
    body.add(visor);
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), eyeGlow);
      eye.position.set(sx * 0.16, 1.23, 0.63);
      body.add(eye);
    }

    // Twin sprout antenna
    antenna = new THREE.Group();
    antenna.position.set(0, 1.85, 0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.26, 8), leafMat);
    stem.position.y = 0.12;
    antenna.add(stem);
    for (const sx of [-1, 1]) {
      const lf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), leafMat);
      lf.scale.set(1.3, 0.32, 0.7);
      lf.position.set(sx * 0.14, 0.28, 0);
      lf.rotation.z = -sx * 0.5;
      antenna.add(lf);
    }
    body.add(antenna);

    // Wheels
    for (const sx of [-1, 1]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 14), brass);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(sx * 0.44, 0.24, 0);
      wheel.castShadow = true;
      body.add(wheel);
    }

    // Stubby helper arms
    leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.3, 6, 8), brass);
    leftArm.position.set(-0.7, 1.04, 0.08);
    leftArm.rotation.z = 0.6;
    rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.3, 6, 8), brass);
    rightArm.position.set(0.7, 1.04, 0.08);
    rightArm.rotation.z = -0.6;
    body.add(leftArm, rightArm);
  } else if (spec.archetype === 'meow') {
    addContactShadow(root, 0.85, shadowTex);
    // Meow Meow: cozy sitting cat with amber copper heater belly & bionic hind leg!
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 14), primary);
    torso.scale.set(1, 0.95, 1.25);
    torso.position.y = 0.62;
    torso.castShadow = true;
    body.add(torso);

    // Glowing copper heater core on belly/chest
    const heater = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 12),
      new THREE.MeshStandardMaterial({
        color: 0xffa65e,
        emissive: 0xe86c2c,
        emissiveIntensity: 0.95,
        roughness: 0.22,
      }),
    );
    heater.scale.set(1, 1.05, 0.55);
    heater.position.set(0, 0.62, 0.44);
    body.add(heater);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 14), primary);
    head.scale.set(1.06, 0.96, 0.96);
    head.position.set(0, 1.18, 0.28);
    head.castShadow = true;
    body.add(head);

    // Cat ears
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 6), accent);
      ear.position.set(sx * 0.22, 1.54, 0.25);
      ear.rotation.z = -sx * 0.2;
      body.add(ear);
    }

    // Sweet cat eyes + pink nose
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x263832, roughness: 0.1 });
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), eyeMat);
      eye.position.set(sx * 0.14, 1.22, 0.61);
      body.add(eye);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), accent);
    nose.position.set(0, 1.14, 0.64);
    body.add(nose);

    // Robotic bionic hind leg (cobalt + brass joint!)
    const bionicLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.48, 10), new THREE.MeshStandardMaterial({
      color: 0x2f6ea8,
      roughness: 0.28,
      metalness: 0.65,
    }));
    bionicLeg.position.set(-0.34, 0.28, -0.2);
    body.add(bionicLeg);
    const frontPaw = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.44, 10), primary);
    frontPaw.position.set(0.24, 0.24, 0.34);
    const frontPaw2 = frontPaw.clone();
    frontPaw2.position.x = -0.24;
    body.add(frontPaw, frontPaw2);

    // Calm-wave tail with glowing nightlight tip
    tail = new THREE.Group();
    tail.position.set(0, 0.68, -0.52);
    const tCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.38, -0.22),
      new THREE.Vector3(0, 0.72, -0.05),
    ]);
    const tMesh = new THREE.Mesh(new THREE.TubeGeometry(tCurve, 12, 0.06, 8, false), brass);
    tail.add(tMesh);
    beacon = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), eyeGlow);
    beacon.position.set(0, 0.76, -0.02);
    tail.add(beacon);
    body.add(tail);
  } else if (spec.archetype === 'dogatron') {
    addContactShadow(root, 1.0, shadowTex);
    // Dogatron: loyal golden-tan rescue hound with parabolic sensory dish ears & metallic paws
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.72, 8, 14), primary);
    torso.rotation.x = Math.PI / 2;
    torso.position.y = 0.78;
    torso.castShadow = true;
    body.add(torso);

    // Blue rescue vest harness
    const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.42, 14), accent);
    vest.rotation.x = Math.PI / 2;
    vest.position.set(0, 0.78, 0.14);
    body.add(vest);

    // Head & snout
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), primary);
    head.position.set(0, 1.24, 0.54);
    head.castShadow = true;
    body.add(head);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.3), primary);
    snout.position.set(0, 1.14, 0.84);
    body.add(snout);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), visorMat);
    nose.position.set(0, 1.2, 0.98);
    body.add(nose);

    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), visorMat);
      eye.position.set(sx * 0.14, 1.32, 0.84);
      body.add(eye);

      // Parabolic sensory radar dish ears!
      const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.06, 0.12, 12), accent);
      dish.position.set(sx * 0.34, 1.54, 0.48);
      dish.rotation.z = -sx * 0.65;
      dish.rotation.x = 0.35;
      body.add(dish);
      const pin = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), brass);
      pin.position.set(sx * 0.38, 1.62, 0.52);
      body.add(pin);
    }

    // 4 legs (metallic cobalt rescue forepaws!)
    const metallicPaw = new THREE.MeshStandardMaterial({ color: 0x3f7fb5, roughness: 0.25, metalness: 0.72 });
    for (const sx of [-0.24, 0.24]) {
      const frontLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.58, 10), metallicPaw);
      frontLeg.position.set(sx, 0.29, 0.36);
      frontLeg.castShadow = true;
      const backLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.58, 10), primary);
      backLeg.position.set(sx, 0.29, -0.34);
      backLeg.castShadow = true;
      body.add(frontLeg, backLeg);
    }

    // Wagging beacon tail
    tail = new THREE.Group();
    tail.position.set(0, 0.88, -0.56);
    const tStick = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.5, 8), brass);
    tStick.position.set(0, 0.22, -0.14);
    tStick.rotation.x = -0.55;
    tail.add(tStick);
    beacon = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshStandardMaterial({
      color: 0xffd54f,
      emissive: 0xffbe2e,
      emissiveIntensity: 1.1,
    }));
    beacon.position.set(0, 0.42, -0.28);
    tail.add(beacon);
    body.add(tail);
  } else if (spec.archetype === 'ducky') {
    // Great Lakes RoboDucky — iconic sunny yellow rubber ducky with chrome sonar collar & tail propeller!
    const hull = new THREE.Mesh(new THREE.SphereGeometry(0.95, 20, 16), new THREE.MeshStandardMaterial({
      color: spec.primaryColor,
      roughness: 0.24,
      metalness: 0.08,
    }));
    hull.scale.set(1.0, 0.72, 1.32);
    hull.position.y = 0.28;
    hull.castShadow = true;
    body.add(hull);

    // Chrome sensor ring collar
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.09, 10, 20), new THREE.MeshStandardMaterial({
      color: 0x2c98b5,
      roughness: 0.2,
      metalness: 0.75,
    }));
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.56, 0.52);
    body.add(collar);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 16), new THREE.MeshStandardMaterial({
      color: spec.primaryColor,
      roughness: 0.22,
      metalness: 0.06,
    }));
    head.position.set(0, 1.08, 0.56);
    head.castShadow = true;
    body.add(head);

    // Friendly orange beak
    const beak = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), new THREE.MeshStandardMaterial({
      color: 0xe67c32,
      roughness: 0.35,
    }));
    beak.scale.set(1.15, 0.48, 1.35);
    beak.position.set(0, 0.96, 1.14);
    body.add(beak);

    // Eyes
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x16262e, roughness: 0.1 });
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), eyeMat);
      eye.position.set(sx * 0.28, 1.2, 1.05);
      body.add(eye);
      // Wings
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), primary);
      wing.scale.set(0.38, 0.7, 1.35);
      wing.position.set(sx * 0.88, 0.46, 0.05);
      body.add(wing);
    }

    // Sonar crest beacon
    beacon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshStandardMaterial({
      color: 0x70ecff,
      emissive: 0x3ed4f0,
      emissiveIntensity: 1.0,
    }));
    beacon.position.set(0, 1.72, 0.5);
    body.add(beacon);

    // Tail propeller
    tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.58, 0.08), accent);
    tail.position.set(0, 0.32, -1.32);
    body.add(tail);
  } else {
    // Scout, Mayor, or Dr. Bolt VetBot
    addContactShadow(root, 0.95, shadowTex);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.48, 0.52, 8, 16), primary);
    torso.position.y = 1.1;
    torso.castShadow = true;
    body.add(torso);

    const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.48, 0.28, 16), accent);
    sash.position.y = 1.0;
    body.add(sash);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 16), primary);
    head.position.y = 1.98;
    head.castShadow = true;
    body.add(head);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.32, 0.22), visorMat);
    visor.position.set(0, 1.98, 0.34);
    body.add(visor);
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), eyeGlow);
      eye.position.set(sx * 0.16, 2.0, 0.46);
      body.add(eye);
    }

    if (spec.archetype === 'recruiter') {
      // Friendly brass top-hat cap
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 16), accent);
      brim.position.y = 2.42;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.44, 16), visorMat);
      top.position.y = 2.66;
      body.add(brim, top);
    } else if (spec.archetype === 'vetbot') {
      // Green clinic cross cap & stethoscope heart
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.16, 14), accent);
      cap.position.y = 2.44;
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.08), primary);
      crossH.position.set(0, 2.44, 0.38);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.08), primary);
      crossV.position.set(0, 2.44, 0.38);
      body.add(cap, crossH, crossV);
    } else {
      // Leaf antenna scout
      antenna = new THREE.Group();
      antenna.position.set(0, 2.42, 0);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.34, 8), brass);
      stem.position.y = 0.17;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), eyeGlow);
      bulb.position.y = 0.38;
      antenna.add(stem, bulb);
      body.add(antenna);
    }

    leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.36, 6, 8), primary);
    leftArm.position.set(-0.62, 1.15, 0);
    leftArm.rotation.z = 0.3;
    rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.36, 6, 8), primary);
    rightArm.position.set(0.62, 1.15, 0);
    rightArm.rotation.z = -0.3;
    body.add(leftArm, rightArm);

    for (const sx of [-0.24, 0.24]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.56, 10), brass);
      leg.position.set(sx, 0.28, 0);
      leg.castShadow = true;
      body.add(leg);
    }
  }

  // Soft un-greeted discovery ring on ground so players spot friendly residents easily
  const haloRing = new THREE.Mesh(
    new THREE.RingGeometry(spec.isAquatic ? 1.55 : 1.08, spec.isAquatic ? 1.78 : 1.24, 28),
    new THREE.MeshBasicMaterial({
      color: 0xf4be2d,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
  );
  haloRing.rotation.x = -Math.PI / 2;
  haloRing.position.y = spec.isAquatic ? 0.05 : 0.06;
  root.add(haloRing);

  return {
    root,
    body,
    leftArm,
    rightArm,
    antenna,
    tail,
    haloRing,
    beacon,
    phase: Math.random() * Math.PI * 2,
    baseY: 0,
    happyTimer: 0,
    spec,
  };
}

/**
 * Floating golden Earth Memory keepsake orb.
 */
export function buildMemoryOrb(spec: MemorySpec): THREE.Group {
  const g = new THREE.Group();
  g.position.set(spec.pos.x, 1.55, spec.pos.z);

  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 1),
    new THREE.MeshStandardMaterial({
      color: 0xffe066,
      emissive: 0xf4aa22,
      emissiveIntensity: 0.9,
      roughness: 0.15,
      metalness: 0.35,
    }),
  );
  g.add(core);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.05, 8, 24),
    new THREE.MeshStandardMaterial({
      color: 0xfff8dc,
      emissive: 0xf4be2d,
      emissiveIntensity: 0.45,
      roughness: 0.25,
    }),
  );
  g.add(ring);

  return g;
}
