import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { oledCode } from './data';

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Scena three.js del controller "Double OLED" (case a console: fronte inclinato con 2 OLED,
 * piano superiore con 2 fader e manopola), guidata dallo scroll (p = 0..1).
 */
export function createDevice(canvas: HTMLCanvasElement, tip: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); // ponytail: cap DPR per fluidità, alzare a 2 se la GPU regge
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight(0xdcecff, 0x0a1b2e, 1.5));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(5, 9, 7);
  const rim = new THREE.DirectionalLight(0x38d6ff, 3);
  rim.position.set(-7, 3, -5);
  const warm = new THREE.PointLight(0xff8a3d, 40, 25);
  warm.position.set(6, -1, 4);
  scene.add(key, rim, warm);

  const grid = new THREE.GridHelper(40, 80, 0x72dcff, 0x72dcff);
  const gridMat = grid.material as THREE.LineBasicMaterial;
  gridMat.transparent = true;
  grid.position.y = -3.6;
  scene.add(grid);

  const device = new THREE.Group();
  scene.add(device);
  const root = new THREE.Group(); // centra il case (alto ~5.4, profondo ~7.5) sull'origine
  root.position.set(0, -2.6, 0.5);
  device.add(root);

  // --- materiali: i solidi sfumano in modalità blueprint, gli spigoli emergono
  const solids: THREE.MeshStandardMaterial[] = [];
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x8fe6ff, transparent: true, opacity: 0.12 });
  const mat = (color: number, metalness = 0.1, roughness = 0.6) => {
    const m = new THREE.MeshStandardMaterial({ color, metalness, roughness });
    solids.push(m);
    return m;
  };
  const mesh = (geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    return o;
  };
  const group = (pos: THREE.Vector3Tuple, rotX: number, children: THREE.Object3D[]) => {
    const g = new THREE.Group();
    g.position.set(...pos);
    g.rotation.x = rotX;
    g.add(...children);
    return g;
  };

  type Part = { name: string; desc: string; g: THREE.Group; off: THREE.Vector3; meshes: THREE.Mesh[] };
  const parts: Part[] = [];
  const addPart = (name: string, desc: string, off: THREE.Vector3Tuple, objs: THREE.Object3D[]) => {
    const g = new THREE.Group();
    g.add(...objs);
    const meshes: THREE.Mesh[] = [];
    g.traverse((o) => o instanceof THREE.Mesh && meshes.push(o));
    for (const m of meshes) {
      m.userData.part = parts.length;
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 25), edgeMat));
    }
    root.add(g);
    parts.push({ name, desc, g, off: new THREE.Vector3(...off), meshes });
  };

  // --- stato condiviso con i display
  const state = { p: 0, label: '', faderL: 0, faderR: 0, knob: 0, phaseK: 0 };

  // --- display OLED 128x64 come CanvasTexture pixelata
  const oled = (draw: (c: CanvasRenderingContext2D, t: number) => void) => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    const render = (t: number) => {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, 128, 64);
      ctx.fillStyle = ctx.strokeStyle = '#f2f6ff';
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.font = 'bold 9px monospace';
      draw(ctx, t);
      tex.needsUpdate = true;
    };
    return { tex, render };
  };
  const center = (c: CanvasRenderingContext2D, s: string, y: number, font = 'bold 9px monospace') => {
    c.font = font;
    c.textAlign = 'center';
    c.fillText(s, 64, y);
    c.textAlign = 'left';
  };

  // widget del firmware reale: etichetta invertita, percentuale grande a destra, barra con tacche
  const tag = (c: CanvasRenderingContext2D, s: string, x: number, y: number) => {
    c.font = '8px monospace';
    c.fillRect(x, y, s.length * 5 + 3, 9);
    c.fillStyle = '#000';
    c.fillText(s, x + 2, y + 1);
    c.fillStyle = '#f2f6ff';
  };
  const big = (c: CanvasRenderingContext2D, s: string, y: number) => {
    c.font = 'bold 15px monospace';
    c.textAlign = 'right';
    c.fillText(s, 126, y);
    c.textAlign = 'left';
  };
  const meter = (c: CanvasRenderingContext2D, y: number, v: number) => {
    c.strokeRect(2.5, y + 0.5, 123, 6);
    c.fillRect(4, y + 2, 120 * Math.min(1, Math.max(0, v)), 3);
    for (const k of [0.25, 0.5, 0.75]) c.fillRect(3 + 123 * k, y + 7, 1, 2);
  };
  // valori simulati: rumore nel tempo (i fader controllano il volume, non questi dati)
  const stats = (t: number) => {
    const cpu = Math.round(Math.max(1, 3 + 4 * Math.sin(t * 0.0011) + 6 * Math.sin(t * 0.00031)));
    const gpu = Math.round(Math.max(1, 4 + 3 * Math.sin(t * 0.0017) + 5 * Math.sin(t * 0.00027)));
    const ram = 29 + Math.round(Math.sin(t * 0.0004) * 2);
    return { cpu, gpu, ram, dbm: -53 + Math.round(Math.sin(t * 0.0013) * 2), up: 10 + Math.floor(t / 60000) };
  };

  // 0x3C: attesa PC → flashing firmware → Wi-Fi, RAM, uptime
  const scrA = oled((c, t) => {
    if (state.label === 'LIVE') {
      const s = stats(t);
      for (let i = 0; i < 4; i++) c.fillRect(2 + i * 3, 7 - i * 2, 2, 2 + i * 2);
      c.font = '8px monospace';
      c.fillText(`${s.dbm}dBm`, 15, 0);
      c.fillText('PC', 104, 0);
      c.beginPath();
      c.arc(122, 4, 3, 0, Math.PI * 2);
      c.fill();
      tag(c, 'RAM', 2, 12);
      big(c, `${s.ram}%`, 12);
      c.font = '8px monospace';
      c.fillText(`${((63.8 * s.ram) / 100).toFixed(1)}/63.8GB`, 2, 23);
      meter(c, 33, s.ram / 100);
      c.font = 'bold 9px monospace';
      c.fillText(`UP ${String(Math.floor(s.up / 60)).padStart(2, '0')}h ${String(s.up % 60).padStart(2, '0')}m`, 2, 48);
    } else if (state.label === 'PRINT') {
      c.fillText('Flashing fw...', 2, 1);
      c.fillRect(0, 11, 128, 1);
      c.save();
      c.beginPath();
      c.rect(0, 13, 128, 51);
      c.clip();
      c.font = '8px monospace';
      const off = t * 0.014, first = Math.floor(off / 9);
      for (let i = 0; i < 7; i++) c.fillText(oledCode[(first + i) % oledCode.length], 2, 14 + i * 9 - (off % 9));
      c.restore();
    } else {
      center(c, 'Waiting for PC' + '.'.repeat(1 + (Math.floor(t / 400) % 3)), 8);
      const dbm = -55 + Math.round(Math.sin(t * 0.0013) * 2);
      for (let i = 0; i < 4; i++) c.fillRect(30 + i * 4, 32 - (i + 1) * 2.5, 3, (i + 1) * 2.5);
      c.fillText(`${dbm} dBm`, 52, 24);
      center(c, '192.168.31.18', 42, '8px monospace');
    }
  });

  // 0x3D: PC offline → upload → CPU e GPU
  const scrB = oled((c, t) => {
    if (state.label === 'LIVE') {
      const s = stats(t);
      tag(c, 'CPU', 2, 0);
      big(c, `${s.cpu}%`, 0);
      c.font = '8px monospace';
      c.fillText(`${(2.8 + s.cpu * 0.02).toFixed(1)}GHz ${Math.round(50 + s.cpu * 0.4)}C`, 2, 11);
      meter(c, 21, s.cpu / 100);
      tag(c, 'GPU', 2, 32);
      big(c, `${s.gpu}%`, 32);
      c.font = '8px monospace';
      c.fillText(`${(2.6 + s.gpu * 0.05).toFixed(1)}GB ${Math.round(35 + s.gpu * 0.5)}C`, 2, 43);
      meter(c, 54, s.gpu / 100);
    } else if (state.label === 'PRINT') {
      center(c, 'UPLOAD', 6, 'bold 12px monospace');
      c.strokeRect(8.5, 28.5, 111, 12);
      c.fillRect(11, 31, 106 * state.phaseK, 7);
      center(c, `${Math.round(state.phaseK * 100)}%`, 46, '8px monospace');
    } else {
      center(c, 'PC', 4, 'bold 15px monospace');
      center(c, 'OFFLINE', 21, 'bold 15px monospace');
      center(c, '192.168.31.219:9000', 44, '8px monospace');
    }
  });

  // --- geometria del case (unità ≈ cm). Profilo laterale (z, y): fronte inclinato + piano superiore.
  const W = 8, T = 0.25;
  const FZ = 3.2, TZ = 0.7, BZ = -4.3, H = 5.4; // fronte in basso, spigolo fronte/piano, retro, altezza
  const tilt = Math.atan2(FZ - TZ, H); // inclinazione del fronte rispetto alla verticale
  const frontLen = Math.hypot(FZ - TZ, H), topLen = TZ - BZ;

  const white = mat(0xeef1f4, 0, 0.72);
  const black = mat(0x15171a, 0.1, 0.55);
  const steel = mat(0xc4ccd4, 0.9, 0.3);
  const plate = (shape: THREE.Shape) => new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: false, curveSegments: 24 });
  const rect = (w: number, h: number, cx: number, cy: number, s = new THREE.Shape()) => {
    s.moveTo(cx - w / 2, cy - h / 2);
    s.lineTo(cx + w / 2, cy - h / 2);
    s.lineTo(cx + w / 2, cy + h / 2);
    s.lineTo(cx - w / 2, cy + h / 2);
    s.closePath();
    return s;
  };
  const screw = (r: number) => {
    const s = mesh(new THREE.CylinderGeometry(r, r, 0.08, 18), steel);
    s.add(mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.45, 0.1, 6), black, 0, 0.01, 0)); // brugola
    return s;
  };

  // frame del fronte inclinato: x = larghezza, y = lungo il fronte (dal basso), +z = normale uscente
  const frontFrame = (children: THREE.Object3D[]) => group([0, 0, FZ], -tilt, children);
  const frontN = new THREE.Vector3(0, Math.sin(tilt), Math.cos(tilt));
  const off = (n: THREE.Vector3, k: number, extra: THREE.Vector3Tuple = [0, 0, 0]) =>
    n.clone().multiplyScalar(k).add(new THREE.Vector3(...extra)).toArray() as THREE.Vector3Tuple;

  addPart('Base', 'Piastra di fondo · PLA bianco · leggermente più larga del case', [0, -2.0, 0], [
    mesh(new RoundedBoxGeometry(W + 0.6, 0.3, topLen + (FZ - TZ) + 0.6, 3, 0.08), white, 0, -0.15, (FZ + BZ) / 2),
  ]);

  const sideShape = new THREE.Shape([new THREE.Vector2(FZ, 0), new THREE.Vector2(TZ, H), new THREE.Vector2(BZ, H), new THREE.Vector2(BZ, 0)]);
  const side = (x: number) => {
    const m = mesh(plate(sideShape), white, x, 0, 0);
    m.rotation.y = -Math.PI / 2; // shape.x -> z del mondo, estrusione verso -x
    return m;
  };
  addPart('Fianco sinistro', 'Profilo a console · fronte inclinato di ' + Math.round((tilt * 180) / Math.PI) + '°', [-2.2, 0, 0], [side(-W / 2)]);
  addPart('Fianco destro', 'Profilo a console · stampato di taglio per pareti pulite', [2.2, 0, 0], [side(W / 2 + T)]);
  addPart('Pannello posteriore', 'Passacavo USB-C per alimentazione', [0, 0, -2.2], [mesh(new THREE.BoxGeometry(W, H, T), white, 0, H / 2, BZ - T / 2)]);

  // fronte con le due finestre OLED
  const winY = frontLen * 0.56, winW = 2.75, winH = 1.75, oledX = 1.95;
  const frontShape = rect(W, frontLen, 0, frontLen / 2);
  frontShape.holes.push(rect(winW, winH, -oledX, winY), rect(winW, winH, oledX, winY));
  addPart('Pannello frontale', 'Finestre OLED con gioco 0.2mm · 8 viti M2 a brugola', off(frontN, 2.6), [frontFrame([mesh(plate(frontShape), white)])]);

  const frontScrews = [-1, 1].flatMap((sx) =>
    [-oledX, oledX].flatMap((cx) => [-1, 1].map((sy) => {
      const s = screw(0.13);
      s.position.set(cx + sx * 1.1, winY + sy * 1.35, T + 0.04);
      s.rotation.x = Math.PI / 2;
      return s;
    })),
  );
  addPart('Viti frontali M2 × 8', 'Fissano i moduli OLED al pannello', off(frontN, 3.6), [frontFrame(frontScrews)]);

  const makeOled = (x: number, tex: THREE.Texture) => frontFrame([
    mesh(new THREE.BoxGeometry(3.0, 2.9, 0.1), mat(0x1b1f2a, 0.1, 0.5), x, winY - 0.25, -0.2),
    mesh(new THREE.BoxGeometry(2.7, 1.75, 0.1), mat(0x050608, 0.3, 0.15), x, winY, -0.08),
    mesh(new THREE.PlaneGeometry(2.46, 1.23), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), x, winY + 0.12, -0.02),
    ...[0, 1, 2, 3].map((i) => mesh(new THREE.BoxGeometry(0.1, 0.1, 0.5), mat(0xd4a64a, 1, 0.35), x - 0.45 + i * 0.3, winY + 1.2, -0.5)),
  ]);
  addPart('OLED #1 · SSD1306 @0x3C', '128×64 px · segnale Wi-Fi, stato PC, RAM e uptime', off(frontN, 1.4, [-0.4, 0, 0]), [makeOled(-oledX, scrA.tex)]);
  addPart('OLED #2 · SSD1306 @0x3D', '128×64 px · carico, frequenza e temperatura di CPU e GPU', off(frontN, 1.4, [0.4, 0, 0]), [makeOled(oledX, scrB.tex)]);

  // piano superiore: x = larghezza, y = dal bordo frontale verso il retro, estrusione verso +y del mondo
  const slotX = 1.85, slotFrom = 1.0, slotTo = 4.6, knobY = 1.3;
  const topFrame = (children: THREE.Object3D[]) => group([0, H, TZ], -Math.PI / 2, children);
  const topShape = rect(W, topLen, 0, topLen / 2);
  topShape.holes.push(rect(0.22, slotTo - slotFrom, -slotX, (slotFrom + slotTo) / 2), rect(0.22, slotTo - slotFrom, slotX, (slotFrom + slotTo) / 2));
  const knobHole = new THREE.Path();
  knobHole.absarc(0, knobY, 0.2, 0, Math.PI * 2, false);
  topShape.holes.push(knobHole);
  addPart('Piano superiore', 'Asole per i 2 slider del volume · foro per l’encoder', [0, 2.8, 0], [topFrame([mesh(plate(topShape), white)])]);

  const topScrews = [[-3.3, 0.45, 0.16], [3.3, 0.45, 0.16], [-3.3, 4.6, 0.16], [3.3, 4.6, 0.16], [-slotX, 0.6, 0.1], [slotX, 0.6, 0.1]].map(([x, y, r]) => {
    const s = screw(r);
    s.position.set(x, y, T + 0.04);
    s.rotation.x = Math.PI / 2;
    return s;
  });
  addPart('Viti superiori', 'M3 agli angoli · M2 per il fissaggio dei fader', [0, 4.6, 0], [topFrame(topScrews)]);

  // fader + potenziometro sotto il piano (si muovono con lo scroll)
  const slidePot = (x: number) => mesh(new THREE.BoxGeometry(0.9, slotTo - slotFrom + 1, 0.5), steel, x, (slotFrom + slotTo) / 2, -0.3);
  addPart('Slider + encoder', 'Slider lineari: volume master e volume di un’app configurabile · encoder rotativo per i menu', [0, 1.5, 0], [
    topFrame([slidePot(-slotX), slidePot(slotX), mesh(new THREE.BoxGeometry(1.0, 1.0, 0.6), steel, 0, knobY, -0.35)]),
  ]);

  const capGeo = new RoundedBoxGeometry(0.75, 0.6, 1.1, 2, 0.08);
  const capL = mesh(capGeo, black), capR = mesh(capGeo, black);
  const knob = new THREE.Group();
  const knobBody = mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.75, 32), black);
  knobBody.rotation.x = Math.PI / 2;
  knobBody.position.z = 0.6;
  const knobTop = mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.22, 32), mat(0xe0262b, 0.05, 0.4));
  knobTop.rotation.x = Math.PI / 2;
  knobTop.position.z = 1.05;
  const knobMark = mesh(new THREE.BoxGeometry(0.06, 0.32, 0.04), white, 0, 0.18, 1.17);
  knob.add(knobBody, knobTop, knobMark);
  knob.position.set(0, knobY, 0);
  addPart('Cappucci & encoder', 'Cappucci degli slider volume · encoder rotativo per navigare i menu', [0, 4.0, 0], [topFrame([capL, capR, knob])]);

  addPart('PCB + ESP32', 'Microcontrollore Wi-Fi · bus I²C condiviso tra i due OLED', [0, 0.6, 0], [
    mesh(new THREE.BoxGeometry(6.5, 0.1, 5), mat(0x0d5c3a, 0.1, 0.5), 0, 0.6, -0.8),
    mesh(new THREE.BoxGeometry(2.6, 0.12, 5.0), mat(0x111418, 0.2, 0.4), 0, 0.72, -1.2),
    mesh(new THREE.BoxGeometry(1.6, 0.16, 1.8), steel, 0, 0.85, -0.2),
    mesh(new THREE.BoxGeometry(0.9, 0.3, 0.7), steel, 0, 0.9, BZ + 0.45),
  ]);

  // --- interazione
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2(9, 9);
  const tipPos = { x: 0, y: 0 };
  let hovered = -1;
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    tipPos.x = e.clientX;
    tipPos.y = e.clientY;
  });
  canvas.addEventListener('pointerleave', () => ptr.set(9, 9));

  const setHover = (i: number) => {
    if (i === hovered) return;
    for (const [k, part] of parts.entries())
      for (const m of part.meshes)
        if (m.material instanceof THREE.MeshStandardMaterial) m.material.emissive.setHex(k === i ? 0x0d4a66 : 0);
    hovered = i;
    tip.classList.toggle('show', i >= 0);
    if (i >= 0) tip.innerHTML = `<b>${parts[i].name}</b>${parts[i].desc}`;
  };

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  addEventListener('resize', resize);

  // camera: vista d'insieme → primo piano frontale sui due display
  const camFar = new THREE.Vector3(0, 6.5, 19), camNear = new THREE.Vector3(0, 6.2, 14.8);
  const lookFar = new THREE.Vector3(0, 0.2, 0), lookNear = new THREE.Vector3(0, 0.4, 2.2), look = new THREE.Vector3();
  let rotY = -0.6, lastOled = 0;

  const pickables = parts.flatMap((pt) => pt.meshes);
  renderer.compile(scene, camera); // compila gli shader subito: niente scatto al primo ingresso nel viewer

  return {
    update(p: number, label: string, phaseK: number, t: number) {
      const explode = smooth(0.14, 0.38, p) * (1 - smooth(0.76, 0.9, p));
      const blue = smooth(0.4, 0.48, p) * (1 - smooth(0.6, 0.68, p));
      const close = smooth(0.84, 0.98, p);
      Object.assign(state, { p, label, phaseK, faderL: p, faderR: 0.5 + 0.45 * Math.sin(p * Math.PI * 3), knob: smooth(0, 1, p) });

      for (const part of parts) part.g.position.copy(part.off).multiplyScalar(explode);
      const o = 1 - blue * 0.92;
      for (const m of solids) {
        m.opacity = o;
        m.transparent = o < 0.99;
        m.depthWrite = !m.transparent;
      }
      edgeMat.opacity = 0.12 + explode * 0.15 + blue * 0.75;
      gridMat.opacity = 0.05 + blue * 0.3;

      // lo scroll muove fader e manopola
      const travel = (v: number) => slotFrom + 0.4 + v * (slotTo - slotFrom - 0.8);
      capL.position.set(-slotX, travel(state.faderL), T + 0.55);
      capR.position.set(slotX, travel(state.faderR), T + 0.55);
      knob.rotation.z = 2.3 - state.knob * 4.6;

      const mx = ptr.x < 2 ? ptr.x : 0;
      rotY += (-0.6 + smooth(0, 0.85, p) * (Math.PI * 2 + 0.6) + mx * 0.25 - rotY) * 0.08;
      device.rotation.y = rotY;
      device.position.y = Math.sin(t * 0.0012) * 0.08;

      const fit = Math.max(1, 1.25 / camera.aspect) * (1 + explode * 0.45); // più lontana su schermi stretti e in vista esplosa
      camera.position.lerpVectors(camFar, camNear, close).multiplyScalar(fit);
      look.lerpVectors(lookFar, lookNear, close).y += explode * 0.8;
      camera.lookAt(look);

      if (t - lastOled > 66) {
        scrA.render(t);
        scrB.render(t);
        lastOled = t;
      }

      // raycast solo sulle mesh (non sugli spigoli LineSegments, costosi) e solo col puntatore sul canvas
      ray.setFromCamera(ptr, camera);
      const hit = ptr.x < 2 ? ray.intersectObjects(pickables, false)[0] : undefined;
      setHover(hit ? (hit.object.userData.part as number) : -1);
      if (hovered >= 0) tip.style.transform = `translate(${tipPos.x + 16}px, ${tipPos.y + 16}px)`;

      renderer.render(scene, camera);
    },
    hideTip: () => setHover(-1),
  };
}
