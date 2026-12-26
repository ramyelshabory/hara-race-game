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

// إنشاء الطريق والجوانب (المبرمج يضيف مبانى أكثر واقعية)
function createEnvironment() {
  // أرضية الطريق
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 200),
    new THREE.MeshStandardMaterial({ color: 0x333333 })
  );
  road.rotation.x = -Math.PI / 2;
  road.receiveShadow = true;
  scene.add(road);

  // خطوط الطريق
  for (let i = -80; i < 80; i += 4) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.05, 2),
      new THREE.MeshStandardMaterial({ color: 0xffff00 })
    );
    line.position.set(0, 0.03, i);
    scene.add(line);
  }

  // جوانب الشارع (أماكن الجمهور)
  const sideMat = new THREE.MeshStandardMaterial({ color: 0x555555 });
  const leftSide = new THREE.Mesh(new THREE.BoxGeometry(3, 1, 200), sideMat);
  leftSide.position.set(-7.5, 0.5, 0);
  scene.add(leftSide);

  const rightSide = new THREE.Mesh(new THREE.BoxGeometry(3, 1, 200), sideMat);
  rightSide.position.set(7.5, 0.5, 0);
  scene.add(rightSide);
}

// إنشاء اللاعب حسب الاختيار
function createPlayer() {
  const colors = {
    tuktuk: selectedGender === 'boy' ? 0xff6600 : 0xff3399,
    bicycle: 0x00aa00,
    scooter: 0x0066ff
  };
  const sizes = { tuktuk: [2, 1.5, 3], bicycle: [0.8, 1.2, 2], scooter: [1, 1.3, 2.2] };

  const geo = new THREE.BoxGeometry(...sizes[selectedVehicle]);
  const mat = new THREE.MeshStandardMaterial({ color: colors[selectedVehicle] });
  player = new THREE.Mesh(geo, mat);
  player.position.set(0, 0.8, 0);
  player.castShadow = true;
  // نصف قطر الاصطدام حسب حجم المركبة
  player.userData.radius = sizes[selectedVehicle][0] * 0.55;
  scene.add(player);

  // إعدادات حسب المركبة (المبرمج يعدل القيم دي)
  if (selectedVehicle === 'tuktuk') { maxSpeed = 0.25; acceleration = 0.006; turnSpeed = 0.03; }
  if (selectedVehicle === 'bicycle') { maxSpeed = 0.32; acceleration = 0.009; turnSpeed = 0.045; }
  if (selectedVehicle === 'scooter') { maxSpeed = 0.38; acceleration = 0.011; turnSpeed = 0.05; }
}

// متسابقين AI
function createCompetitors() {
  const positions = [-2.5, 2.5];
  positions.forEach((x, i) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 1.4, 2.8),
      new THREE.MeshStandardMaterial({ color: i === 0 ? 0xff0000 : 0x00ff00 })
    );
    mesh.position.set(x, 0.7, -15 - i * 5);
    mesh.userData.speed = 0.18 + Math.random() * 0.08;
    mesh.userData.radius = 1.0;
    mesh.userData.velocity = new THREE.Vector2(0, mesh.userData.speed);
    scene.add(mesh);
    competitors.push(mesh);
  });
}

// الجمهور البسيط (يتفاعل)
function createCrowd() {
  const crowdGroup = new THREE.Group();
  for (let i = 0; i < 40; i++) {
    const person = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 1.2, 0.4),
      new THREE.MeshStandardMaterial({ color: Math.random() * 0xffffff })
    );
    const side = i % 2 === 0 ? -8 : 8;
    person.position.set(side + (Math.random() - 0.5), 1.1, (i * 5) - 90);
    person.userData.baseY = 1.1;
    crowdGroup.add(person);
  }
  scene.add(crowdGroup);
  window.crowd = crowdGroup;
}

// عرض جملة حماسية
function showPhrase() {
  const el = document.getElementById('phrases');
  el.textContent = phrases[Math.floor(Math.random() * phrases.length)];
  el.style.opacity = 1;
  setTimeout(() => el.style.opacity = 0, 1800);
}

// تحديث اللعبة
function update() {
  if (!isRacing) return;

  // التحكم
  if (keys['w'] || keys['arrowup']) speed = Math.min(speed + acceleration, maxSpeed);
  if (keys['s'] || keys['arrowdown']) speed = Math.max(speed - acceleration * 2, 0);
  if (keys['a'] || keys['arrowleft']) player.rotation.y += turnSpeed;
  if (keys['d'] || keys['arrowright']) player.rotation.y -= turnSpeed;

  // الكلاكس
  if (keys['h'] || keys[' ']) {
    showPhrase();
    window.crowd.children.forEach(p => {
      p.position.y = p.userData.baseY + Math.sin(Date.now() * 0.01) * 0.3;
    });
  } else {
    window.crowd.children.forEach(p => p.position.y = p.userData.baseY);
  }

  // حركة اللاعب
  const oldPos = player.position.clone();
  player.position.x += Math.sin(player.rotation.y) * speed;
  player.position.z += Math.cos(player.rotation.y) * speed;

  // حدود الطريق (الحيطان)
  const roadHalfWidth = 4.2;
  if (Math.abs(player.position.x) > roadHalfWidth) {
    player.position.x = Math.sign(player.position.x) * roadHalfWidth;
    speed *= 0.7; // تقليل السرعة عند الاصطدام بالحيط
    showPhrase();
  }

  // حركة المتسابقين
  competitors.forEach(c => {
    c.position.z += c.userData.speed;
    // حدود بسيطة للمتسابقين
    c.position.x = Math.max(-4.0, Math.min(4.0, c.position.x));
  });

  // فيزياء الاصطدامات بين اللاعب والمتسابقين
  handleCollisions();

  // الكاميرا تتبع
  camera.position.x = player.position.x;
  camera.position.z = player.position.z + 8;
  camera.lookAt(player.position);

  // تحديث الـ HUD
  document.getElementById('hud').textContent = `السرعة: ${Math.round(speed * 100)} | المركز: 1`;
}

// نظام الاصطدامات (دوائر بسيطة في المستوى الأفقي)
function handleCollisions() {
  const playerRadius = player.userData.radius || 1.1;

  competitors.forEach(comp => {
    const dx = player.position.x - comp.position.x;
    const dz = player.position.z - comp.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    const minDist = playerRadius + (comp.userData.radius || 1.0);

    if (dist < minDist && dist > 0.01) {
      // اتجاه الفصل
      const nx = dx / dist;
      const nz = dz / dist;

      // فصل المركبات
      const overlap = minDist - dist;
      player.position.x += nx * overlap * 0.6;
      player.position.z += nz * overlap * 0.6;
      comp.position.x -= nx * overlap * 0.4;
      comp.position.z -= nz * overlap * 0.4;

      // تقليل السرعة (رد فعل الاصطدام)
      speed *= 0.55;
      comp.userData.speed *= 0.7;

      // تأثير ارتداد بسيط
      const bounce = 0.15;
      player.position.x += nx * bounce;
      player.position.z += nz * bounce;

      showPhrase();
    }
  });

  // اصطدام بين المتسابقين وبعضهم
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

// أزرار التحكم باللمس (موبايل)
function setupTouchControls() {
  const controls = document.getElementById('controls');
  // إظهار الأزرار على الموبايل أو الشاشات الصغيرة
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

// واجهة الاختيار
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

// اختيار افتراضي
document.querySelector('[data-vehicle="tuktuk"]').classList.add('selected');
document.querySelector('[data-gender="boy"]').classList.add('selected');
