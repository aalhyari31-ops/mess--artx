/* ============================================================================
   ARCHEX HERO 3D — LIVING ARCHITECTURAL PAVILION & GOLDEN ATMOSPHERE
   - Fuses 136aee1's dynamic rotating 3D energy & golden particle motes with
     5a099bc's cantilevered monolithic limestone/basalt pavilion & CAD HUD
   - Smooth damped lighting transitions + subtle 2700K breathing shimmer
   - Desktop pointer parallax + damped OrbitControls (zoom disabled)
   - Strict 60fps discipline: IntersectionObserver + visibilitychange rAF pause
   - Native mobile vertical scroll preserved (touch-action: pan-y)
   ============================================================================ */

(function () {
  "use strict";

  const container = document.getElementById("scene-container");
  const hero = document.getElementById("hero");
  if (!container || !hero || typeof THREE === "undefined") return;

  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const lightToggle = document.getElementById("lightToggle");
  const wireframeToggle = document.getElementById("wireframeToggle");
  const intensitySlider = document.getElementById("lightIntensity");
  const hudLux = document.getElementById("hud-lux");
  const hudMode = document.getElementById("hud-mode");
  const hudStatusDot = document.getElementById("hud-status-dot");
  const cadHud = hero.querySelector(".cad-hud");

  let scene, camera, renderer, controls, pavilionGroup, particles;
  let rafId = null;
  let isHeroVisible = true;
  let isTabVisible = document.visibilityState === "visible";

  // Smooth damped animation state
  const state = {
    lightsOn: lightToggle ? lightToggle.checked : true,
    wireframe: wireframeToggle ? wireframeToggle.checked : false,
    intensity: intensitySlider ? Number(intensitySlider.value) : 78
  };
  let currentLightFactor = state.lightsOn ? state.intensity / 100 : 0;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let clockStart = performance.now();

  function exposeDebugState(running) {
    window.__ARCHEX_3D_STATE__ = {
      running: Boolean(running),
      wireframe: state.wireframe,
      lightsOn: state.lightsOn,
      intensity: state.intensity,
      heroVisible: isHeroVisible,
      tabVisible: isTabVisible,
      particles: Boolean(particles)
    };
  }

  function init() {
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060606, 0.036);

    camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 90);
    camera.position.set(10.2, 4.8, 11.0);

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
      });
    } catch (_err) {
      exposeDebugState(false);
      return;
    }

    const dprCap = isCoarsePointer ? 1.25 : 1.75;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = !isCoarsePointer;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    pavilionGroup = new THREE.Group();
    pavilionGroup.position.set(0, -0.82, 0);
    scene.add(pavilionGroup);

    // Materials
    const matBasalt = new THREE.MeshStandardMaterial({
      color: 0x111114,
      roughness: 0.72,
      metalness: 0.2
    });
    const matLimestone = new THREE.MeshStandardMaterial({
      color: 0xd0c6b5,
      roughness: 0.6,
      metalness: 0.05
    });
    const matDarkBronze = new THREE.MeshStandardMaterial({
      color: 0x26231d,
      roughness: 0.34,
      metalness: 0.84
    });
    const matBrass = new THREE.MeshStandardMaterial({
      color: 0xc8a96e,
      roughness: 0.26,
      metalness: 0.92
    });
    const matGlass = new THREE.MeshPhysicalMaterial({
      color: 0x222630,
      roughness: 0.08,
      metalness: 0.16,
      transparent: true,
      opacity: 0.34
    });
    const matPool = new THREE.MeshStandardMaterial({
      color: 0x090a0d,
      roughness: 0.05,
      metalness: 0.82
    });
    const matGlow = new THREE.MeshStandardMaterial({
      color: 0xffe4b0,
      emissive: 0xffb85c,
      emissiveIntensity: 1.75,
      roughness: 0.18
    });
    const matWire = new THREE.MeshBasicMaterial({
      color: 0xc8a96e,
      wireframe: true,
      transparent: true,
      opacity: 0.44
    });

    const swappableMeshes = [];

    function addPart(geometry, material, x, y, z, cast = true, receive = true) {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.castShadow = cast && !isCoarsePointer;
      mesh.receiveShadow = receive && !isCoarsePointer;
      pavilionGroup.add(mesh);
      swappableMeshes.push({ mesh, mat: material });
      return mesh;
    }

    // Architectural CAD floor datum grid (hairline gold)
    const gridHelper = new THREE.GridHelper(28, 28, 0x6b5835, 0x1e1b16);
    gridHelper.position.y = -0.02;
    pavilionGroup.add(gridHelper);

    // Dual concentric brass datum rings
    const ringGeo = new THREE.RingGeometry(6.85, 6.91, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc8a96e,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide
    });
    const datumRing = new THREE.Mesh(ringGeo, ringMat);
    datumRing.rotation.x = -Math.PI / 2;
    datumRing.position.y = 0.01;
    pavilionGroup.add(datumRing);

    const outerRingGeo = new THREE.RingGeometry(8.15, 8.18, 96);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0xc8a96e,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.008;
    pavilionGroup.add(outerRing);

    // Honed basalt plinth & calm obsidian reflecting basin
    addPart(new THREE.BoxGeometry(9.6, 0.28, 6.6), matBasalt, 0, 0.14, 0, false, true);
    addPart(new THREE.BoxGeometry(6.2, 0.06, 2.35), matPool, 0.45, 0.29, 1.9, false, true);

    // Ground floor core walls & limestone colonnade
    addPart(new THREE.BoxGeometry(5.8, 0.16, 3.6), matLimestone, -0.35, 0.36, -0.85);
    addPart(new THREE.BoxGeometry(0.32, 2.0, 3.3), matLimestone, -3.1, 1.38, -0.85);
    addPart(new THREE.BoxGeometry(5.5, 2.0, 0.26), matLimestone, -0.35, 1.38, -2.42);
    addPart(new THREE.BoxGeometry(0.28, 2.0, 1.8), matLimestone, 1.9, 1.38, -1.2);

    // Recessed floor-to-ceiling glazing & slender dark-bronze mullions
    addPart(new THREE.BoxGeometry(4.95, 1.95, 0.06), matGlass, -0.5, 1.38, 0.65, false, false);
    for (let mx = -2.85; mx <= 1.85; mx += 0.94) {
      addPart(new THREE.BoxGeometry(0.05, 1.98, 0.09), matDarkBronze, mx, 1.38, 0.65, false, false);
    }

    // Secondary right pavilion wing
    addPart(new THREE.BoxGeometry(2.8, 1.65, 2.4), matLimestone, 2.75, 1.12, -0.85);
    addPart(new THREE.BoxGeometry(2.1, 1.38, 0.06), matGlass, 2.75, 1.05, 0.37, false, false);
    addPart(new THREE.BoxGeometry(0.05, 1.4, 0.08), matBrass, 2.75, 1.05, 0.38, false, false);

    // Dramatic cantilevered upper limestone monograph slab
    addPart(new THREE.BoxGeometry(7.9, 0.42, 4.3), matLimestone, -0.85, 2.58, -0.35);
    addPart(new THREE.BoxGeometry(4.8, 1.55, 2.9), matLimestone, -1.9, 3.55, -0.55);
    addPart(new THREE.BoxGeometry(3.85, 1.18, 0.07), matGlass, -1.85, 3.45, 0.92, false, false);
    for (let ux = -3.65; ux <= 0.0; ux += 0.92) {
      addPart(new THREE.BoxGeometry(0.045, 1.2, 0.09), matDarkBronze, ux, 3.45, 0.93, false, false);
    }

    // Floating roof datum & brushed brass fascia trim
    addPart(new THREE.BoxGeometry(6.8, 0.24, 3.7), matLimestone, -1.45, 4.42, -0.45);
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(6.84, 0.04, 3.74), matBrass);
    fascia.position.set(-1.45, 4.29, -0.45);
    pavilionGroup.add(fascia);

    // Minimalist architectural interior bench & sculptural brass monolith
    addPart(new THREE.BoxGeometry(1.9, 0.22, 0.55), matBasalt, -0.7, 0.55, -0.55);
    addPart(new THREE.BoxGeometry(0.18, 0.85, 0.9), matBrass, 1.15, 0.85, -1.35);

    // Warm 2700K architectural linear soffit illumination strips
    const glowStrips = [
      new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.04, 0.08), matGlow),
      new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.04, 0.08), matGlow),
      new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.035, 0.06), matGlow)
    ];
    glowStrips[0].position.set(-0.55, 2.34, 0.35);
    glowStrips[1].position.set(-1.85, 4.18, 0.6);
    glowStrips[2].position.set(2.75, 1.88, 0.1);
    glowStrips.forEach(s => pavilionGroup.add(s));

    // Restored signature from 136aee1: Floating golden atmospheric motes
    const moteCount = isCoarsePointer ? 180 : 420;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const radius = 5.5 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      pPos[i * 3] = Math.cos(theta) * radius;
      pPos[i * 3 + 1] = -0.5 + Math.random() * 8.5;
      pPos[i * 3 + 2] = Math.sin(theta) * radius;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xc8a96e,
      size: isCoarsePointer ? 0.08 : 0.075,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Lighting — matte obsidian void with warm champagne-gold rim illumination
    const ambient = new THREE.AmbientLight(0x2d2b27, 0.56);
    scene.add(ambient);

    const rimLight = new THREE.DirectionalLight(0xf3d59c, 1.5);
    rimLight.position.set(-8, 10, -6);
    rimLight.castShadow = !isCoarsePointer;
    scene.add(rimLight);

    const keyLight = new THREE.DirectionalLight(0xbcc6d8, 0.64);
    keyLight.position.set(11, 8, 9);
    scene.add(keyLight);

    const interiorLight1 = new THREE.PointLight(0xffc978, 2.5, 14, 1.6);
    interiorLight1.position.set(-0.8, 1.75, -0.35);
    pavilionGroup.add(interiorLight1);

    const interiorLight2 = new THREE.PointLight(0xffbf6b, 2.0, 12, 1.6);
    interiorLight2.position.set(-1.85, 3.65, 0.0);
    pavilionGroup.add(interiorLight2);

    const poolBounce = new THREE.PointLight(0xc8a96e, 0.95, 9, 2);
    poolBounce.position.set(0.5, 0.65, 2.1);
    pavilionGroup.add(poolBounce);

    // Desktop mouse orbit only; touch devices stay 100% native scroll
    if (!isCoarsePointer && typeof THREE.OrbitControls !== "undefined") {
      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.055;
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.maxPolarAngle = Math.PI / 2.08;
      controls.minPolarAngle = Math.PI / 5.2;
      controls.target.set(-0.35, 1.45, -0.2);
      controls.update();

      hero.addEventListener("pointermove", e => {
        const rect = hero.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      }, { passive: true });

      hero.addEventListener("pointerleave", () => {
        pointerX = 0;
        pointerY = 0;
      }, { passive: true });
    } else {
      camera.lookAt(-0.35, 1.45, -0.2);
    }

    function updateTelemetryAndMaterials() {
      const targetFactor = state.lightsOn ? Math.max(0, Math.min(1, state.intensity / 100)) : 0;

      swappableMeshes.forEach(item => {
        item.mesh.material = state.wireframe ? matWire : item.mat;
      });
      datumRing.material.opacity = state.wireframe ? 0.58 : 0.25;
      outerRing.material.opacity = state.wireframe ? 0.3 : 0.12;
      pMat.opacity = state.wireframe ? 0.62 : 0.42;

      if (hudLux) {
        const lux = Math.round(targetFactor * 420);
        hudLux.textContent = state.lightsOn && lux > 0 ? `2700K · ${lux} LX` : "0 LX · STANDBY";
      }
      if (hudMode) {
        hudMode.textContent = state.wireframe ? "CAD · WIREFRAME" : "SOLID · RENDER";
      }
      if (hudStatusDot) {
        hudStatusDot.style.opacity = state.lightsOn ? "1" : "0.28";
      }
      if (cadHud) {
        cadHud.classList.toggle("is-lit", state.lightsOn && targetFactor > 0);
        cadHud.classList.toggle("is-wireframe", state.wireframe);
      }

      exposeDebugState(Boolean(rafId));
    }

    function applyLightFactor(factor, shimmer) {
      const f = factor * shimmer;
      interiorLight1.intensity = f * 3.15;
      interiorLight2.intensity = f * 2.55;
      poolBounce.intensity = f * 1.18;
      matGlow.emissiveIntensity = f * 2.15;
      ambient.intensity = 0.32 + f * 0.28;
      rimLight.intensity = 0.85 + f * 0.72;
    }

    function renderSingleFrame() {
      const elapsed = (performance.now() - clockStart) * 0.001;
      const targetFactor = state.lightsOn ? Math.max(0, Math.min(1, state.intensity / 100)) : 0;
      currentLightFactor += (targetFactor - currentLightFactor) * 0.085;
      const shimmer = 1 + Math.sin(elapsed * 1.35) * 0.04;
      applyLightFactor(currentLightFactor, shimmer);

      if (controls) {
        smoothPointerX += (pointerX - smoothPointerX) * 0.04;
        smoothPointerY += (pointerY - smoothPointerY) * 0.04;
        controls.target.set(
          -0.35 + smoothPointerX * 0.45,
          1.45 - smoothPointerY * 0.22,
          -0.2
        );
        controls.update();
      }

      renderer.render(scene, camera);
    }

    function tick() {
      if (!isHeroVisible || !isTabVisible) {
        rafId = null;
        exposeDebugState(false);
        return;
      }
      rafId = requestAnimationFrame(tick);
      if (!prefersReducedMotion) {
        pavilionGroup.rotation.y += 0.0024;
        if (particles) {
          particles.rotation.y -= 0.00055;
          particles.position.y = Math.sin(performance.now() * 0.00045) * 0.18;
        }
      }
      renderSingleFrame();
    }

    function syncLoop() {
      const shouldRun = isHeroVisible && isTabVisible && !prefersReducedMotion;
      if (shouldRun && !rafId) {
        exposeDebugState(true);
        rafId = requestAnimationFrame(tick);
      } else if (!shouldRun && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
        exposeDebugState(false);
      } else {
        exposeDebugState(Boolean(rafId));
      }
    }

    if (lightToggle) {
      lightToggle.addEventListener("change", e => {
        state.lightsOn = Boolean(e.target.checked);
        updateTelemetryAndMaterials();
        if (prefersReducedMotion) {
          currentLightFactor = state.lightsOn ? state.intensity / 100 : 0;
          renderSingleFrame();
        }
      });
    }

    if (wireframeToggle) {
      wireframeToggle.addEventListener("change", e => {
        state.wireframe = Boolean(e.target.checked);
        updateTelemetryAndMaterials();
        if (prefersReducedMotion) renderSingleFrame();
      });
    }

    if (intensitySlider) {
      intensitySlider.addEventListener("input", e => {
        state.intensity = Number(e.target.value);
        if (state.intensity > 0 && !state.lightsOn) {
          state.lightsOn = true;
          if (lightToggle) lightToggle.checked = true;
        }
        updateTelemetryAndMaterials();
        if (prefersReducedMotion) {
          currentLightFactor = state.lightsOn ? state.intensity / 100 : 0;
          renderSingleFrame();
        }
      });
    }

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        renderSingleFrame();
      }, 120);
    }, { passive: true });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          isHeroVisible = entry.isIntersecting;
          syncLoop();
        });
      }, { threshold: 0.02 });
      io.observe(hero);
    }

    document.addEventListener("visibilitychange", () => {
      isTabVisible = document.visibilityState === "visible";
      syncLoop();
    });

    updateTelemetryAndMaterials();
    applyLightFactor(currentLightFactor, 1);
    renderSingleFrame();
    syncLoop();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
