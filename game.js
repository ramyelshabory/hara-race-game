// =============================================
// سباق الحارة - الهيكل الأساسي
// المبرمج يكمل من هنا: استبدل الأشكال البسيطة بـ 3D Models (GLB)
// =============================================

let scene, camera, renderer;
let player, competitors = [];
let keys = {};
let selectedVehicle = 'tuktuk';
let selectedGender = 'boy';
let speed = 0;
let maxSpeed = 0.3;
let acceleration = 0.008;
let turnSpeed = 0.04;
let isRacing = false;

const phrases = [
  "يا سلام على السرعة!",
  "ده هيسبق الكل!",
  "الجمهور بيصفق!",
  "كلاكس قوي يا بطل!",
  "ركز في الطريق!",
  "سباق الحارة بدأ!",
  "المنافسة مشتعلة!",
  "اصطدام! ركز يا بطل!",
  "يا نهار أسود!",
  "اتجنب التصادم!"
];

// إعداد المشهد
function init() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87CEEB);
  scene.fog = new THREE.Fog(0x87CEEB, 20, 80);

  camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 5, 10);

  renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('canvas'), antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;

  // إضاءة
  const light = new THREE.DirectionalLight(0xffffff, 1);
  light.position.set(10, 20, 10);
  light.castShadow = true;
  scene.add(light);
  scene.add(new THREE.AmbientLight(0x404040));

  createEnvironment();
  createPlayer();
  createCompetitors();
  createCrowd();

  window.addEventListener('keydown', (e) => keys[e.key.toLowerCase()] = true);
  window.addEventListener('keyup', (e) => keys[e.key.toLowerCase()] = false);
  window.addEventListener('resize', onResize);

  setupTouchControls();
  animate();
}

// إنشاء الطريق والجوانب + بيوت وبلكونات
function createEnvironment() {
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 250),
    new THREE.MeshStandardMaterial({ color: 0x2a2a2a })
  );
  road.rotation.x = -Math.PI / 2;
  road.receiveShadow = true;
  scene.add(road);

  for (let i = -100; i < 100; i += 5) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.04, 2.5),
      new THREE.MeshStandardMaterial({ color: 0xffff00 })
    );
    line.position.set(0, 0.03, i);
    scene.add(line);
  }

  const buildingMat = new THREE.MeshStandardMaterial({ color: 0xc4a484 });
  const balconyMat = new THREE.MeshStandardMaterial({ color: 0x888888 });
  const windowMat = new THREE.MeshStandardMaterial({ color: 0x87ceeb, transparent: true, opacity: 0.7 });

  for (let side = -1; side <= 1; side += 2) {
    for (let z = -90; z < 90; z += 12) {
      const building = new THREE.Mesh(
        new THREE.BoxGeometry(6, 8, 10),
        buildingMat
      );
      building.position.set(side * 10, 4, z);
      building.castShadow = true;
      scene.add(building);

      const balcony = new THREE.Mesh(
        new THREE.BoxGeometry(5.5, 0.3, 2),
        balconyMat
      );
      balcony.position.set(side * 10, 5.5, z + side * 3);
      scene.add(balcony);

      for (let p = 0; p < 2; p++) {
        const person = createSimplePerson(0xffccaa);
        person.position.set(side * 10 + (p - 0.5) * 1.5, 6.2, z + side * 3.2);
        person.lookAt(0, 6, z);
        scene.add(person);
        if (!window.balconyCrowd) window.balconyCrowd = [];
        window.balconyCrowd.push(person);
      }

      for (let w = 0; w < 3; w++) {
        const win = new THREE.Mesh(
          new THREE.PlaneGeometry(1.2, 1.5),
          windowMat
        );
        win.position.set(side * 7.1, 3 + w * 2, z + (w - 1) * 2);
        win.lookAt(side * 20, 3 + w * 2, z + (w - 1) * 2);
        scene.add(win);
      }
    }
  }
}

function createSimplePerson(skinColor = 0xffccaa) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 1.0, 0.3),
    new THREE.MeshStandardMaterial({ color: Math.random() > 0.5 ? 0x3366cc : 0xcc3366 })
  );
  body.position.y = 0.5;
  group.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 8, 8),
    new THREE.MeshStandardMaterial({ color: skinColor })
  );
  head.position.y = 1.2;
  group.add(head);
  group.userData.baseY = 0;
  return group;
}

// إنشاء اللاعب حسب الاختيار + سائق + شكل أقرب للصور
function createPlayer() {
  const colors = {
    tuktuk: selectedGender === 'boy' ? 0xff6600 : 0xff3399,
    bicycle: 0xcc0000,
    scooter: 0xffffff
  };

  player = new THREE.Group();
  player.position.set(0, 0, 0);

  if (selectedVehicle === 'tuktuk') {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 1.2, 2.4),
      new THREE.MeshStandardMaterial({ color: colors.tuktuk })
    );
    body.position.y = 0.7;
    player.add(body);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.12, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x222222 })
    );
    roof.position.y = 1.4;
    player.add(roof);

    const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.2, 16);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    const w1 = new THREE.Mesh(wheelGeo, wheelMat);
    w1.rotation.z = Math.PI / 2;
    w1.position.set(-0.7, 0.35, 0.8);
    player.add(w1);
    const w2 = w1.clone();
    w2.position.x = 0.7;
    player.add(w2);
    const w3 = w1.clone();
    w3.position.z = -0.8;
    player.add(w3);
  } else if (selectedVehicle === 'bicycle') {
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.5, 1.6),
      new THREE.MeshStandardMaterial({ color: colors.bicycle })
    );
    frame.position.y = 0.6;
    player.add(frame);

    const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.08, 20);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    const front = new THREE.Mesh(wheelGeo, wheelMat);
    front.rotation.z = Math.PI / 2;
    front.position.set(0, 0.4, 0.7);
    player.add(front);
    const back = front.clone();
    back.position.z = -0.7;
    player.add(back);

    const handle = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 0.05, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x333333 })
    );
    handle.position.set(0, 1.0, 0.6);
    player.add(handle);
  } else {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.6, 1.8),
      new THREE.MeshStandardMaterial({ color: colors.scooter })
    );
    body.position.y = 0.5;
    player.add(body);

    const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.1, 16);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
    const front = new THREE.Mesh(wheelGeo, wheelMat);
    front.rotation.z = Math.PI / 2;
    front.position.set(0, 0.28, 0.7);
    player.add(front);
    const back = front.clone();
    back.position.z = -0.7;
    player.add(back);

    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.15, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x111111 })
    );
    seat.position.set(0, 0.85, -0.2);
    player.add(seat);
  }

  const driver = createSimplePerson(selectedGender === 'boy' ? 0xffccaa : 0xffaabb);
  driver.position.y = selectedVehicle === 'tuktuk' ? 1.15 : 0.95;
  driver.position.z = 0.1;
  player.add(driver);

  player.userData.radius = selectedVehicle === 'tuktuk' ? 1.2 : 0.9;
  scene.add(player);

  if (selectedVehicle === 'tuktuk') { maxSpeed = 0.25; acceleration = 0.006; turnSpeed = 0.03; }
  if (selectedVehicle === 'bicycle') { maxSpeed = 0.32; acceleration = 0.009; turnSpeed = 0.045; }
  if (selectedVehicle === 'scooter') { maxSpeed = 0.38; acceleration = 0.011; turnSpeed = 0.05; }
}

// متسابقين AI مع أشكال أفضل
function createCompetitors() {
  const positions = [-3.2, 3.2];
  positions.forEach((x, i) => {
    const group = new THREE.Group();
    const color = i === 0 ? 0xff5555 : 0x55ff55;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 1.1, 2.3),
      new THREE.MeshStandardMaterial({ color })
    );
    body.position.y = 0.6;
    group.add(body);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.1, 2.0),
      new THREE.MeshStandardMaterial({ color: 0x333333 })
    );
    roof.position.y = 1.25;
    group.add(roof);

    const driver = createSimplePerson();
    driver.position.y = 1.05;
    group.add(driver);

    group.position.set(x, 0, -18 - i * 7);
    group.userData.speed = 0.15 + Math.random() * 0.06;
    group.userData.radius = 1.1;
    scene.add(group);
    competitors.push(group);
  });
}

function createCrowd() {
  const crowdGroup = new THREE.Group();
  for (let i = 0; i < 60; i++) {
    const person = createSimplePerson();
    const side = i % 2 === 0 ? -6.8 : 6.8;
    person.position.set(side + (Math.random() - 0.5) * 0.8, 0, (i * 4) - 110);
    person.userData.baseY = 0;
    person.lookAt(0, 1, person.position.z);
    crowdGroup.add(person);
  }
  scene.add(crowdGroup);
  window.crowd = crowdGroup;
}

function showPhrase() {
  const el = document.getElementById('phrases');
  el.textContent = phrases[Math.floor(Math.random() * phrases.length)];
  el.style.opacity = 1;
  setTimeout(() => el.style.opacity = 0, 1800);
}

function update() {
  if (!isRacing) return;

  if (keys['w'] || keys['arrowup']) speed = Math.min(speed + acceleration, maxSpeed);
  if (keys['s'] || keys['arrowdown']) speed = Math.max(speed - acceleration * 2, 0);
  if (keys['a'] || keys['arrowleft']) player.rotation.y += turnSpeed;
  if (keys['d'] || keys['arrowright']) player.rotation.y -= turnSpeed;

  if (keys['h'] || keys[' ']) {
    showPhrase();
    if (window.crowd) {
      window.crowd.children.forEach(p => {
        p.position.y = p.userData.baseY + Math.sin(Date.now() * 0.012) * 0.25;
      });
    }
    if (window.balconyCrowd) {
      window.balconyCrowd.forEach(p => {
        p.rotation.y += 0.02;
      });
    }
  } else {
    if (window.crowd) {
      window.crowd.children.forEach(p => p.position.y = p.userData.baseY);
    }
  }

  player.position.x += Math.sin(player.rotation.y) * speed;
  player.position.z += Math.cos(player.rotation.y) * speed;

  const roadHalfWidth = 4.5;
  if (Math.abs(player.position.x) > roadHalfWidth) {
    player.position.x = Math.sign(player.position.x) * roadHalfWidth;
    speed *= 0.7;
    showPhrase();
  }

  competitors.forEach(c => {
    c.position.z += c.userData.speed;
    c.position.x = Math.max(-4.0, Math.min(4.0, c.position.x));
  });

  handleCollisions();

  const camOffset = new THREE.Vector3(0, 6, 12);
  camera.position.lerp(player.position.clone().add(camOffset), 0.08);
  camera.lookAt(player.position.x, player.position.y + 1.2, player.position.z);

  document.getElementById('hud').textContent = `السرعة: ${Math.round(speed * 100)} | المركز: 1`;
}

function handleCollisions() {
  const playerRadius = player.userData.radius || 1.1;

  competitors.forEach(comp => {
    const dx = player.position.x - comp.position.x;
    const dz = player.position.z - comp.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    const minDist = playerRadius + (comp.userData.radius || 1.0);

    if (dist < minDist && dist > 0.01) {
      const nx = dx / dist;
      const nz = dz / dist;
      const overlap = minDist - dist;
      player.position.x += nx * overlap * 0.6;
      player.position.z += nz * overlap * 0.6;
      comp.position.x -= nx * overlap * 0.4;
      comp.position.z -= nz * overlap * 0.4;
      speed *= 0.55;
      comp.userData.speed *= 0.7;
      const bounce = 0.15;
      player.position.x += nx * bounce;
      player.position.z += nz * bounce;
      showPhrase();
    }
  });

  for (let i = 0; i < competitors.length; i++) {
    for (let j = i + 1; j < competitors.length; j++) {
      const a = competitors[i];
      const b = competitors[j];
      const dx = a.position.x - b.position.x;
      const dz = a.position.z - b.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      const minDist = (a.userData.radius || 1) + (b.userData.radius || 1);
      if (dist < minDist && dist > 0.01) {
        const nx = dx / dist;
        const nz = dz / dist;
        const overlap = minDist - dist;
        a.position.x += nx * overlap * 0.5;
        a.position.z += nz * overlap * 0.5;
        b.position.x -= nx * overlap * 0.5;
        b.position.z -= nz * overlap * 0.5;
        a.userData.speed *= 0.85;
        b.userData.speed *= 0.85;
      }
    }
  }
}

function animate() {
  requestAnimationFrame(animate);
  update();
  renderer.render(scene, camera);
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function setupTouchControls() {
  const controls = document.getElementById('controls');
  if (window.innerWidth <= 800 || 'ontouchstart' in window) {
    controls.style.display = 'flex';
  }

  const bind = (id, key) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    const press = (e) => { e.preventDefault(); keys[key] = true; };
    const release = (e) => { e.preventDefault(); keys[key] = false; };
    btn.addEventListener('touchstart', press, { passive: false });
    btn.addEventListener('touchend', release, { passive: false });
    btn.addEventListener('touchcancel', release, { passive: false });
    btn.addEventListener('mousedown', press);
    btn.addEventListener('mouseup', release);
    btn.addEventListener('mouseleave', release);
  };

  bind('btnAccel', 'w');
  bind('btnBrake', 's');
  bind('btnLeft', 'a');
  bind('btnRight', 'd');
  bind('btnHorn', 'h');
}

document.querySelectorAll('#vehicleOptions .option').forEach(el => {
  el.onclick = () => {
    document.querySelectorAll('#vehicleOptions .option').forEach(o => o.classList.remove('selected'));
    el.classList.add('selected');
    selectedVehicle = el.dataset.vehicle;
  };
});

document.querySelectorAll('#genderOptions .option').forEach(el => {
  el.onclick = () => {
    document.querySelectorAll('#genderOptions .option').forEach(o => o.classList.remove('selected'));
    el.classList.add('selected');
    selectedGender = el.dataset.gender;
  };
});

document.getElementById('startBtn').onclick = () => {
  document.getElementById('ui').style.display = 'none';
  document.getElementById('game').style.display = 'block';
  isRacing = true;
  init();
  showPhrase();
};

document.querySelector('[data-vehicle="tuktuk"]').classList.add('selected');
document.querySelector('[data-gender="boy"]').classList.add('selected');
