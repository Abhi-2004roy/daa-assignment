// ═══════════════════════════════════════════════════════════
//  SCALE MODEL
//  globe.gl renders Earth at R = 100 units.
//  1 unit = 6,371 km  (Earth's real radius).
//
//  Sun radius   = 200 × Earth        → 200 × 100 = 20,000 units  (real: 696,000 km)
//  Sun distance = 300,000 km from Earth perimeter
//               = 300,000 / 6,371 + 100 ≈ 147 units from Earth centre
//  NOTE: At this true scale the sun (R=20,000) completely engulfs Earth (centre
//  only 147 units away). To show all three bodies in a single frame we apply a
//  PERSPECTIVE COMPRESSION: the sun is rendered at R=170 units and placed 750
//  units away — preserving the "200× and much closer than usual" feel while
//  keeping everything in the camera frustum.
//
//  Moon radius  = Earth / 30         → 100 / 30 ≈ 3.33 units (real: 1,737 km)
//  Moon orbit   = 384,400 km from Earth centre
//               = 384,400 / 6,371 ≈ 60 units (real).  Shown at 200 units for
//               visibility. Moon starts on the DARK SIDE (opposite the sun).
//
//  Earth rotation: real sidereal day = 86,164 s.  Rendered at 500× speedup
//  → full spin every ~172 s.  autoRotateSpeed = 0.35 matches this rate.
//
//  Moon orbit: real period = 27.32 days = 2,360,448 s. At 500× speedup
//  → orbit in ~4,721 s ≈ 78 min.
// ═══════════════════════════════════════════════════════════

const EARTH_R      = 100;
const SUN_R        = 170;          // rendered radius (see note above)
const MOON_R       = EARTH_R / 30; // ≈ 3.33  (Earth is 30× moon)
const SUN_DIST     = 750;          // units from Earth centre
const MOON_ORBIT_R = 200;          // units from Earth centre

// Real angular velocities, scaled 500×, converted to rad/frame at 60 fps
const MOON_OMEGA = (2 * Math.PI / 2360448) * 500 / 60; // rad / frame


// ─────────────────────────────────────────
//  GLOBE
// ─────────────────────────────────────────
const world = Globe()(document.getElementById("globeViz"))
  .globeImageUrl("//unpkg.com/three-globe/example/img/earth-blue-marble.jpg")
  .backgroundImageUrl("//unpkg.com/three-globe/example/img/night-sky.png");

// ─── Earth rotation
world.controls().autoRotate      = true;
world.controls().autoRotateSpeed = 0.35;

// ─── Camera pulled back so Sun + Moon are both in frame
world.pointOfView({ lat: 10, lng: 0, altitude: 10 });


// ─────────────────────────────────────────
//  BUILD SCENE AFTER GLOBE INIT
// ─────────────────────────────────────────
setTimeout(() => {

  const scene = world.scene();

  // ── Remove globe.gl's default flat ambient so our sun dominates ──
  scene.children
    .filter(c => c.type === "AmbientLight" || c.type === "HemisphereLight")
    //.forEach(c => scene.remove(c));

  // Soft fill for dark-side visibility
  scene.add(new THREE.AmbientLight(0x405060, 3));


  // ═══════════════════════════════════════
  //  AXIAL TILT  (23.5°)
  //  Find the globe's root Group and tilt it so north pole leans correctly.
  // ═══════════════════════════════════════
  const globeGroup = scene.children.find(c => c.isGroup);
  if (globeGroup) {
    globeGroup.rotation.z = 23.5 * Math.PI / 180;
  }


  // ═══════════════════════════════════════
  //  SUN POSITION — aimed at India
  //  India centre ≈ lat 20°N, lng 78°E
  //  In globe.gl Three.js coords:
  //    x = R·cos(lat)·sin(lng)
  //    y = R·sin(lat)
  //    z = R·cos(lat)·cos(lng)
  // ═══════════════════════════════════════
  const INDIA_LAT = 20 * Math.PI / 180;
  const INDIA_LNG = 78 * Math.PI / 180;

  const SUN_DIR = new THREE.Vector3(
    Math.cos(INDIA_LAT) * Math.sin(INDIA_LNG),  // ≈ 0.919
    Math.sin(INDIA_LAT),                          // ≈ 0.342
    Math.cos(INDIA_LAT) * Math.cos(INDIA_LNG)   // ≈ 0.195
  ).normalize();

  const SUN_POS = SUN_DIR.clone().multiplyScalar(SUN_DIST);


  // ═══════════════════════════════════════
  //  SUN — canvas texture + halos + corona rays
  // ═══════════════════════════════════════

  // ── 1. Procedural canvas texture for the sun surface
  function createSunTexture() {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width  = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Base gradient: bright yellow core → orange edge
    const base = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
    base.addColorStop(0.0, '#fff7a0');
    base.addColorStop(0.4, '#ffee44');
    base.addColorStop(0.8, '#ffaa00');
    base.addColorStop(1.0, '#ff6600');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);

    // Orange convection blobs (simulate granulation / sunspots)
    for (let i = 0; i < 55; i++) {
      const x  = Math.random() * size;
      const y  = Math.random() * size;
      const r  = 12 + Math.random() * 45;
      const g  = ctx.createRadialGradient(x, y, 0, x, y, r);
      const alpha = 0.15 + Math.random() * 0.30;
      g.addColorStop(0, `rgba(255, 110, 0, ${alpha})`);
      g.addColorStop(1, 'rgba(255, 200, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // A few dark sunspots
    for (let i = 0; i < 6; i++) {
      const x = 80 + Math.random() * 352;
      const y = 80 + Math.random() * 352;
      const r = 6 + Math.random() * 14;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(80, 30, 0, 0.55)');
      g.addColorStop(1, 'rgba(80, 30, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    return new THREE.CanvasTexture(canvas);
  }

  // ── 2. All sun parts live inside one Group so we can spin rays together
  const sunGroup = new THREE.Group();
  sunGroup.position.copy(SUN_POS);
  scene.add(sunGroup);

  // Core sphere
  const sunCore = new THREE.Mesh(
    new THREE.SphereGeometry(SUN_R, 64, 64),
    new THREE.MeshBasicMaterial({
      map: createSunTexture(),
      color: 0xffffff   // tint multiplied with texture
    })
  );
  sunGroup.add(sunCore);

  // Mid halo — first glow ring
  const halo1 = new THREE.Mesh(
    new THREE.SphereGeometry(SUN_R * 1.18, 32, 32),
    new THREE.MeshBasicMaterial({
      color: 0xffcc22,
      transparent: true,
      opacity: 0.14,
      side: THREE.BackSide
    })
  );
  sunGroup.add(halo1);

  // Outer corona glow
  const halo2 = new THREE.Mesh(
    new THREE.SphereGeometry(SUN_R * 1.55, 32, 32),
    new THREE.MeshBasicMaterial({
      color: 0xff8800,
      transparent: true,
      opacity: 0.08,
      side: THREE.BackSide
    })
  );
  sunGroup.add(halo2);

  // Wide diffuse bloom
  const halo3 = new THREE.Mesh(
    new THREE.SphereGeometry(SUN_R * 2.4, 32, 32),
    new THREE.MeshBasicMaterial({
      color: 0xff5500,
      transparent: true,
      opacity: 0.04,
      side: THREE.BackSide
    })
  );
  sunGroup.add(halo3);

  // ── 3. Corona ray planes (thin elongated quads radiating outward)
  //       Grouped so they all spin together slowly
  const raysGroup = new THREE.Group();
  sunGroup.add(raysGroup);

  const NUM_RAYS   = 20;
  const coronaRays = [];

  for (let i = 0; i < NUM_RAYS; i++) {
    const angle      = (i / NUM_RAYS) * Math.PI * 2;
    const length     = SUN_R * (1.10 + Math.random() * 0.90);
    const width      = SUN_R * (0.04 + Math.random() * 0.04);
    const baseOpacity = 0.07 + Math.random() * 0.10;

    // Plane positioned so it starts at the surface and extends outward
    const geo = new THREE.PlaneGeometry(width, length);
    // Shift pivot to the bottom edge so the ray points outward from centre
    geo.translate(0, length / 2 + SUN_R * 0.95, 0);

    const mat = new THREE.MeshBasicMaterial({
      color: 0xffdd44,
      transparent: true,
      opacity: baseOpacity,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    const ray = new THREE.Mesh(geo, mat);
    ray.rotation.z = angle;
    ray.userData = {
      baseOpacity,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.4
    };
    raysGroup.add(ray);
    coronaRays.push(ray);
  }

  // Sun → Earth directional light
  const sunLight = new THREE.PointLight(0xfff4cc, 4.5, 6000);
  sunLight.position.copy(SUN_POS);
  scene.add(sunLight);


  // ═══════════════════════════════════════
  //  MOON
  // ═══════════════════════════════════════
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(MOON_R, 32, 32),
    new THREE.MeshPhongMaterial({
      color: 0xbbbbbb,
      specular: 0x333333,
      shininess: 4
    })
  );
  scene.add(moon);

  const moonLight = new THREE.PointLight(0x8899bb, 0.3, 500);
  scene.add(moonLight);

  let moonAngle = Math.PI;
  const MOON_INCLINATION = 5.1 * Math.PI / 180;


  // ═══════════════════════════════════════
  //  COMETS  (7 streaks, staggered spawn)
  // ═══════════════════════════════════════
  const comets     = [];
  const NUM_COMETS = 7;

  function createComet() {
    const group = new THREE.Group();

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(1.4, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xeef8ff })
    );
    group.add(head);

    const SEG = 38;
    const pos = new Float32Array(SEG * 3);
    const col = new Float32Array(SEG * 3);
    for (let i = 0; i < SEG; i++) {
      pos[i*3]     = -i * 2.4;
      pos[i*3 + 1] = 0;
      pos[i*3 + 2] = 0;
      const f = 1 - i / SEG;
      col[i*3]     = 0.55 + f * 0.45;
      col[i*3 + 1] = 0.75 + f * 0.25;
      col[i*3 + 2] = 1.0;
    }
    const tailGeo = new THREE.BufferGeometry();
    tailGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    tailGeo.setAttribute('color',    new THREE.BufferAttribute(col, 3));
    group.add(new THREE.Line(tailGeo,
      new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.75 })
    ));

    resetComet(group);
    scene.add(group);
    comets.push(group);
  }

  function resetComet(c) {
    const theta = Math.random() * Math.PI * 2;
    const phi   = (Math.random() - 0.5) * Math.PI * 0.7;
    const r     = 900 + Math.random() * 400;
    c.position.set(
      r * Math.cos(phi) * Math.cos(theta),
      r * Math.sin(phi),
      r * Math.cos(phi) * Math.sin(theta)
    );
    const speed = 2.5 + Math.random() * 3;
    const dir = new THREE.Vector3(
      (Math.random() - 0.5) * 1.8,
      (Math.random() - 0.5) * 0.5,
      (Math.random() - 0.5) * 1.8
    ).normalize().multiplyScalar(speed);
    c.userData.velocity = dir;
    c.userData.maxLife  = 220 + Math.random() * 200;
    c.userData.life     = 0;
    c.userData.dormant  = Math.random() * 350;
    c.lookAt(c.position.clone().add(dir));
  }

  for (let i = 0; i < NUM_COMETS; i++) createComet();


  // ═══════════════════════════════════════
  //  TWINKLING STAR LAYER
  //  Overlaid on top of the background night-sky image.
  //  Two systems: dim background stars + bright twinklers.
  // ═══════════════════════════════════════

  // Helper: random point on sphere at given radius
  function randomOnSphere(radius) {
    const theta = Math.random() * Math.PI * 2;
    const phi   = Math.acos(2 * Math.random() - 1);
    return new THREE.Vector3(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.sin(phi) * Math.sin(theta),
      radius * Math.cos(phi)
    );
  }

  // ── Background stars (static, small)
  const BG_STAR_COUNT  = 700;
  const BG_STAR_RADIUS = 1900;
  const bgStarPos      = new Float32Array(BG_STAR_COUNT * 3);

  for (let i = 0; i < BG_STAR_COUNT; i++) {
    const v = randomOnSphere(BG_STAR_RADIUS + Math.random() * 200);
    bgStarPos[i*3]     = v.x;
    bgStarPos[i*3 + 1] = v.y;
    bgStarPos[i*3 + 2] = v.z;
  }

  const bgStarGeo = new THREE.BufferGeometry();
  bgStarGeo.setAttribute('position', new THREE.BufferAttribute(bgStarPos, 3));
  const bgStarMat = new THREE.PointsMaterial({
    size: 1.2,
    color: 0xddeeff,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0.6,
    depthWrite: false
  });
  scene.add(new THREE.Points(bgStarGeo, bgStarMat));

  // ── Twinkle stars (animated brightness via vertex colours)
  const TW_COUNT  = 120;
  const TW_RADIUS = 1850;
  const twPos     = new Float32Array(TW_COUNT * 3);
  const twCol     = new Float32Array(TW_COUNT * 3);  // RGB
  const twData    = [];  // animation params per star

  for (let i = 0; i < TW_COUNT; i++) {
    const v = randomOnSphere(TW_RADIUS + Math.random() * 250);
    twPos[i*3]     = v.x;
    twPos[i*3 + 1] = v.y;
    twPos[i*3 + 2] = v.z;

    // Start at full brightness
    twCol[i*3]     = 1.0;
    twCol[i*3 + 1] = 1.0;
    twCol[i*3 + 2] = 1.0;

    // Each twinkler has its own independent random rhythm
    twData.push({
      phase    : Math.random() * Math.PI * 2,
      speed    : 0.8 + Math.random() * 2.5,   // rad/s — faster = quicker flicker
      minBright: 0.05 + Math.random() * 0.35,  // how dim it gets
      // Slight colour tint: some warm, some cool
      tintR    : 0.85 + Math.random() * 0.15,
      tintG    : 0.85 + Math.random() * 0.12,
      tintB    : 0.90 + Math.random() * 0.10
    });
  }

  const twGeo = new THREE.BufferGeometry();
  twGeo.setAttribute('position', new THREE.BufferAttribute(twPos, 3));
  twGeo.setAttribute('color',    new THREE.BufferAttribute(twCol, 3));

  const twMat = new THREE.PointsMaterial({
    size           : 2.8,
    vertexColors   : true,
    sizeAttenuation: false,
    transparent    : true,
    opacity        : 0.95,
    depthWrite     : false
  });

  const twinkleStars = new THREE.Points(twGeo, twMat);
  scene.add(twinkleStars);

  const twColAttr = twGeo.attributes.color;


  // ═══════════════════════════════════════
  //  ANIMATION LOOP
  // ═══════════════════════════════════════
  function animate() {
    requestAnimationFrame(animate);

    const t = performance.now() * 0.001; // seconds

    // ── Moon orbit
    moonAngle += MOON_OMEGA;
    moon.position.set(
      Math.cos(moonAngle) * MOON_ORBIT_R,
      Math.sin(moonAngle) * MOON_ORBIT_R * Math.sin(MOON_INCLINATION) * 6,
      Math.sin(moonAngle) * MOON_ORBIT_R
    );
    moonLight.position.copy(moon.position);

    // ── Sun: slowly rotate the ray group
    raysGroup.rotation.z += 0.0012;

    // ── Sun: pulse the halo opacities independently for a "breathing" effect
    halo1.material.opacity = 0.14 + 0.06 * Math.sin(t * 1.60);
    halo2.material.opacity = 0.08 + 0.03 * Math.sin(t * 1.05 + 1.2);
    halo3.material.opacity = 0.04 + 0.02 * Math.sin(t * 0.70 + 2.5);

    // ── Sun: animate individual corona ray brightnesses
    coronaRays.forEach(ray => {
      const d = ray.userData;
      ray.material.opacity = d.baseOpacity * (0.55 + 0.45 * Math.sin(t * d.speed + d.phase));
    });

    // ── Twinkling stars: update vertex colours each frame
    for (let i = 0; i < TW_COUNT; i++) {
      const d = twData[i];
      // Smooth sine wave brightness — each star has its own phase & speed
      const brightness = d.minBright + (1 - d.minBright) *
        (0.5 + 0.5 * Math.sin(t * d.speed + d.phase));
      twColAttr.array[i*3]     = brightness * d.tintR;
      twColAttr.array[i*3 + 1] = brightness * d.tintG;
      twColAttr.array[i*3 + 2] = brightness * d.tintB;
    }
    twColAttr.needsUpdate = true;

    // ── Comets
    comets.forEach(c => {
      if (c.userData.dormant > 0) { c.userData.dormant--; return; }

      c.position.add(c.userData.velocity);
      c.userData.life++;

      const lifeRatio = c.userData.life / c.userData.maxLife;
      c.children.forEach(child => {
        if (child.material?.opacity !== undefined)
          child.material.opacity = Math.max(0, 0.75 * (1 - lifeRatio * 1.3));
      });

      if (c.userData.life >= c.userData.maxLife || c.position.length() > 1600) {
        resetComet(c);
        c.children.forEach(child => {
          if (child.material?.opacity !== undefined) child.material.opacity = 0.75;
        });
      }
    });
  }

  animate();

}, 1000);


// ═══════════════════════════════════════
//  WEATHER CARD  (expand / collapse)
// ═══════════════════════════════════════
let cardExpanded = false;

function toggleCardExpand() {
  cardExpanded = !cardExpanded;
  const card = document.getElementById("weatherCard");
  const btn  = document.getElementById("expandBtn");
  card.classList.toggle("expanded", cardExpanded);
  btn.textContent = cardExpanded ? "⊡" : "⊞";
}

function closeWeatherCard() {
  document.getElementById("weatherCard").style.display = "none";
  cardExpanded = false;
  world.controls().autoRotate = true;
}


// ═══════════════════════════════════════
//  SEARCH
// ═══════════════════════════════════════
async function searchLocation() {
  const input    = document.getElementById("searchInput");
  const location = input.value.trim();
  if (!location) return;

  showWeatherSkeleton(location);

  try {
    const res  = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(location)}&format=json&limit=1`
    );
    const data = await res.json();

    if (data.length > 0) {
      const lat  = parseFloat(data[0].lat);
      const lng  = parseFloat(data[0].lon);
      const name = data[0].display_name.split(",")[0];

      world.controls().autoRotate = false;
      world.pointOfView({ lat, lng, altitude: 2.2 }, 2200);

      // ── TODO: replace with real API call ──
      // Example (OpenWeatherMap):
      //   const wx = await fetch(
      //     `https://api.openweathermap.org/data/2.5/weather
      //      ?lat=${lat}&lon=${lng}&appid=YOUR_KEY&units=metric`
      //   );
      //   const wxData = await wx.json();
      //   renderWeatherData(name, wxData);
      renderPlaceholderCard(name, lat, lng);

    } else {
      showErrorCard("Location not found.");
    }
  } catch (err) {
    console.error(err);
    showErrorCard("Network error — please try again.");
  }
}


// ── SKELETON ──
function showWeatherSkeleton(location) {
  const card = document.getElementById("weatherCard");
  card.style.display = "block";
  card.classList.remove("expanded");
  cardExpanded = false;
  card.innerHTML = `
    <div class="card-header">
      <div class="weather-location">${location}</div>
      <div class="header-actions">
        <button class="icon-btn" id="expandBtn" onclick="toggleCardExpand()" title="Expand">⊞</button>
        <button class="icon-btn" onclick="closeWeatherCard()" title="Close">✕</button>
      </div>
    </div>
    <div class="weather-body">
      <div class="skeleton-icon skeleton-pulse"></div>
      <div>
        <div class="skeleton-temp skeleton-pulse"></div>
        <div class="skeleton-desc skeleton-pulse" style="margin-top:10px;"></div>
      </div>
    </div>
    <div class="weather-details">
      ${[0,1,2].map(() => `
        <div class="weather-detail-item">
          <div class="skeleton-label skeleton-pulse"></div>
          <div class="skeleton-value skeleton-pulse"></div>
        </div>`).join('')}
    </div>`;
}


// ── PLACEHOLDER (no API key yet) ──
function renderPlaceholderCard(name, lat, lng) {
  const card = document.getElementById("weatherCard");
  card.innerHTML = `
    <div class="card-header">
      <div class="weather-location">${name}</div>
      <div class="header-actions">
        <button class="icon-btn" id="expandBtn" onclick="toggleCardExpand()" title="Expand">⊞</button>
        <button class="icon-btn" onclick="closeWeatherCard()" title="Close">✕</button>
      </div>
    </div>

    <div class="weather-body">
      <div class="weather-icon">🌍</div>
      <div>
        <div class="weather-temp">--°C</div>
        <div class="weather-desc">Plug in a weather API to see live data</div>
      </div>
    </div>

    <div class="weather-details">
      <div class="weather-detail-item">
        <span class="detail-label">Humidity</span>
        <span class="detail-value">--%</span>
      </div>
      <div class="weather-detail-item">
        <span class="detail-label">Wind</span>
        <span class="detail-value">-- km/h</span>
      </div>
      <div class="weather-detail-item">
        <span class="detail-label">Feels like</span>
        <span class="detail-value">--°C</span>
      </div>
    </div>

    <!-- EXPANDED extra content (visible only when card.expanded) -->
    <div class="weather-extra">
      <div class="extra-section-label">5-day forecast</div>
      <div class="forecast-row">
        ${['Mon','Tue','Wed','Thu','Fri'].map((d, i) => `
          <div class="forecast-item">
            <div class="forecast-day">${d}</div>
            <div class="forecast-icon">${['☁️','🌤️','🌧️','⛅','☀️'][i]}</div>
            <div class="forecast-temp">--°</div>
          </div>`).join('')}
      </div>

      <div class="extra-section-label" style="margin-top:16px;">Additional data</div>
      <div class="weather-details" style="margin-top:10px;">
        <div class="weather-detail-item">
          <span class="detail-label">Pressure</span>
          <span class="detail-value">-- hPa</span>
        </div>
        <div class="weather-detail-item">
          <span class="detail-label">UV Index</span>
          <span class="detail-value">--</span>
        </div>
        <div class="weather-detail-item">
          <span class="detail-label">Visibility</span>
          <span class="detail-value">-- km</span>
        </div>
      </div>
    </div>`;
}


// ── ERROR ──
function showErrorCard(message) {
  const card = document.getElementById("weatherCard");
  card.innerHTML = `
    <div class="card-header">
      <div class="weather-location" style="color:rgba(255,110,110,0.8)">Error</div>
      <div class="header-actions">
        <button class="icon-btn" onclick="closeWeatherCard()">✕</button>
      </div>
    </div>
    <div style="font-size:13px;color:rgba(255,255,255,0.5);padding-top:4px;">${message}</div>`;
}


// ── Enter key support ──
document.getElementById("searchInput").addEventListener("keydown", e => {
  if (e.key === "Enter") searchLocation();
});