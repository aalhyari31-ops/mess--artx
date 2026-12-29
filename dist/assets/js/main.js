/* ============================================================================
   ANTONIO BISHIK™ ARCHEX — UNIFIED MASTERPIECE RUNTIME
   - Once-per-session ARCHEX EXPLORE splash (sessionStorage.archex_entered)
   - Instant ambient MP3 playback on EXPLORE + 4-bar equalizer toggle
   - Bulletproof audio auto-stop: visibilitychange, pagehide, blur, beforeunload, popstate
   - Strictly contained living 3D pavilion + floating golden motes (IntersectionObserver rAF pause)
   - Blueprint-to-Reality GPU clip-path slider (touch + keyboard + RTL)
   - Scoped .archex-lb Lightbox & Service modal ([hidden] controlled, zero history traps)
   - GSAP + ScrollTrigger (once: true, always ends opacity: 1) & scroll progress bar
   ============================================================================ */

(function () {
  "use strict";

  const isRTL = document.documentElement.dir === "rtl";
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     0. REGISTER CACHE-PURGING SW (BEST EFFORT)
     ------------------------------------------------------------------------ */
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/assets/js/sw.js").catch(() => {});
  }

  /* ------------------------------------------------------------------------
     1. AMBIENT LUXURY AUDIO & BULLETPROOF AUTO-STOP
     ------------------------------------------------------------------------ */
  const audio = document.getElementById("mafia-audio");
  const soundBtns = [...document.querySelectorAll("[data-sound-toggle]")];
  let lastPauseReason = "init";

  function syncAudioUI(playing) {
    soundBtns.forEach(btn => {
      btn.classList.toggle("is-playing", playing);
      btn.setAttribute("aria-pressed", String(playing));
      const pLbl = btn.getAttribute("data-label-play") || "Play ambient sound";
      const mLbl = btn.getAttribute("data-label-mute") || "Mute ambient sound";
      btn.setAttribute("aria-label", playing ? mLbl : pLbl);
    });
    window.__ARCHEX_AUDIO_STATE__ = {
      playing: Boolean(playing),
      paused: audio ? audio.paused : true,
      volume: audio ? Number(audio.volume.toFixed(2)) : 0,
      lastPauseReason
    };
  }

  function startAudio() {
    if (!audio) return;
    lastPauseReason = "playing";
    const p = audio.play();
    syncAudioUI(true);
    if (p && typeof p.catch === "function") {
      p.catch(() => syncAudioUI(!audio.paused));
    }
  }

  function forcePauseAudio(reason) {
    if (!audio) return;
    lastPauseReason = reason || "paused";
    try { audio.pause(); } catch (_err) { /* ignore */ }
    syncAudioUI(false);
  }

  if (audio) {
    audio.volume = 0.25;
    syncAudioUI(false);
    audio.addEventListener("play", () => syncAudioUI(true));
    audio.addEventListener("pause", () => syncAudioUI(false));
    audio.addEventListener("ended", () => syncAudioUI(false));

    soundBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        if (audio.paused) startAudio();
        else forcePauseAudio("user-toggle");
      });
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) forcePauseAudio("visibilitychange");
    });
    window.addEventListener("pagehide", () => forcePauseAudio("pagehide"));
    window.addEventListener("blur", () => forcePauseAudio("blur"));
    window.addEventListener("beforeunload", () => forcePauseAudio("beforeunload"));
    window.addEventListener("popstate", () => forcePauseAudio("popstate"));
  }

  /* ------------------------------------------------------------------------
     2. GRAND ENTRY SPLASH (ONCE PER SESSION VIA sessionStorage)
     ------------------------------------------------------------------------ */
  const splash = document.getElementById("cinematic-master-container");
  const triggerBtn = document.getElementById("trigger-btn");
  const doors = [...document.querySelectorAll(".transition-door")];
  let entered = false;
  try { entered = sessionStorage.getItem("archex_entered") === "1"; } catch (_e) { entered = false; }

  if (entered || !splash) {
    document.body.classList.remove("intro-active");
    if (splash) splash.remove();
    doors.forEach(d => d.remove());
  } else {
    document.body.classList.add("intro-active");
    if (triggerBtn) {
      triggerBtn.classList.add("active-pulse");
      triggerBtn.addEventListener("click", () => {
        try { sessionStorage.setItem("archex_entered", "1"); } catch (_e) { /* ignore */ }
        triggerBtn.classList.remove("active-pulse");
        startAudio();
        splash.classList.add("is-leaving");
        document.body.classList.remove("intro-active");
        document.documentElement.classList.add("archex-entered");
        setTimeout(() => {
          splash.remove();
          doors.forEach(d => d.remove());
          window.dispatchEvent(new Event("resize"));
        }, 680);
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. HEADER SCROLL STATE & SCROLL PROGRESS HAIRLINE
     ------------------------------------------------------------------------ */
  const navbar = document.getElementById("navbar");
  const progressBar = document.getElementById("scroll-progress-bar");
  let scrollQueued = false;
  const onScroll = () => {
    scrollQueued = false;
    const y = window.scrollY || 0;
    if (navbar) navbar.classList.toggle("is-scrolled", y > 36);
    if (progressBar) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progressBar.style.transform = `scaleX(${Math.max(0, Math.min(1, y / max)).toFixed(4)})`;
    }
  };
  window.addEventListener("scroll", () => {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     4. LANGUAGE DROPDOWN (STRICTLY CLOSED BY DEFAULT, PURE <a> LINKS)
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".lang-selector").forEach(sel => {
    const btn = sel.querySelector(".lang-toggle-btn");
    if (!btn) return;
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const open = sel.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", e => {
      if (!sel.contains(e.target)) {
        sel.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        sel.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. MOBILE MENU DRAWER (ZERO HISTORY TRAPS)
     ------------------------------------------------------------------------ */
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  if (mobileBtn && mobileMenu) {
    const setOpen = open => {
      mobileMenu.classList.toggle("is-open", open);
      mobileMenu.setAttribute("aria-hidden", String(!open));
      mobileBtn.setAttribute("aria-expanded", String(open));
      if (!document.body.classList.contains("intro-active")) {
        document.body.style.overflow = open ? "hidden" : "";
      }
    };
    mobileBtn.addEventListener("click", () => setOpen(!mobileMenu.classList.contains("is-open")));
    mobileMenu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && mobileMenu.classList.contains("is-open")) setOpen(false);
    });
    window.addEventListener("pageshow", () => {
      setOpen(false);
      forcePauseAudio("pageshow");
    });
  }

  /* ------------------------------------------------------------------------
     6. STRICTLY CONTAINED LIVING 3D HERO (136aee1 SOUL + CAD DOCK)
     ------------------------------------------------------------------------ */
  const hero = document.getElementById("hero");
  const sceneContainer = document.getElementById("scene-container");
  function initHero3D() {
    if (!hero || !sceneContainer || typeof THREE === "undefined") return;

    const lightToggle = document.getElementById("lightToggle");
    const wireframeToggle = document.getElementById("wireframeToggle");
    const intensitySlider = document.getElementById("lightIntensity");
    const hudLux = document.getElementById("hud-lux");
    const hudMode = document.getElementById("hud-mode");
    const hudDot = document.getElementById("hud-status-dot");

    let w = sceneContainer.clientWidth || hero.clientWidth || window.innerWidth;
    let h = sceneContainer.clientHeight || hero.clientHeight || 720;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060606, 0.036);

    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 90);
    camera.position.set(10.2, 4.8, 11.0);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch (_e) { return; }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCoarsePointer ? 1.25 : 1.75));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    sceneContainer.appendChild(renderer.domElement);

    const group = new THREE.Group();
    group.position.set(0, -0.82, 0);
    scene.add(group);

    const matBasalt = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.72, metalness: 0.2 });
    const matStone = new THREE.MeshStandardMaterial({ color: 0xd0c6b5, roughness: 0.6, metalness: 0.05 });
    const matBronze = new THREE.MeshStandardMaterial({ color: 0x26231d, roughness: 0.34, metalness: 0.84 });
    const matBrass = new THREE.MeshStandardMaterial({ color: 0xc8a96e, roughness: 0.26, metalness: 0.92 });
    const matGlass = new THREE.MeshPhysicalMaterial({ color: 0x222630, roughness: 0.08, metalness: 0.16, transparent: true, opacity: 0.34 });
    const matPool = new THREE.MeshStandardMaterial({ color: 0x090a0d, roughness: 0.05, metalness: 0.82 });
    const matGlow = new THREE.MeshStandardMaterial({ color: 0xffe4b0, emissive: 0xffb85c, emissiveIntensity: 1.75, roughness: 0.18 });
    const matWire = new THREE.MeshBasicMaterial({ color: 0xc8a96e, wireframe: true, transparent: true, opacity: 0.45 });

    const swappable = [];
    const addPart = (geo, mat, x, y, z) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      group.add(m);
      swappable.push({ mesh: m, mat });
      return m;
    };

    const grid = new THREE.GridHelper(28, 28, 0x6b5835, 0x1e1b16);
    grid.position.y = -0.02;
    group.add(grid);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(6.85, 6.91, 96),
      new THREE.MeshBasicMaterial({ color: 0xc8a96e, transparent: true, opacity: 0.25, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    group.add(ring);

    addPart(new THREE.BoxGeometry(9.6, 0.28, 6.6), matBasalt, 0, 0.14, 0);
    addPart(new THREE.BoxGeometry(6.2, 0.06, 2.35), matPool, 0.45, 0.29, 1.9);
    addPart(new THREE.BoxGeometry(5.8, 0.16, 3.6), matStone, -0.35, 0.36, -0.85);
    addPart(new THREE.BoxGeometry(0.32, 2.0, 3.3), matStone, -3.1, 1.38, -0.85);
    addPart(new THREE.BoxGeometry(5.5, 2.0, 0.26), matStone, -0.35, 1.38, -2.42);
    addPart(new THREE.BoxGeometry(0.28, 2.0, 1.8), matStone, 1.9, 1.38, -1.2);
    addPart(new THREE.BoxGeometry(4.95, 1.95, 0.06), matGlass, -0.5, 1.38, 0.65);
    for (let mx = -2.85; mx <= 1.85; mx += 0.94) addPart(new THREE.BoxGeometry(0.05, 1.98, 0.09), matBronze, mx, 1.38, 0.65);
    addPart(new THREE.BoxGeometry(2.8, 1.65, 2.4), matStone, 2.75, 1.12, -0.85);
    addPart(new THREE.BoxGeometry(2.1, 1.38, 0.06), matGlass, 2.75, 1.05, 0.37);
    addPart(new THREE.BoxGeometry(7.9, 0.42, 4.3), matStone, -0.85, 2.58, -0.35);
    addPart(new THREE.BoxGeometry(4.8, 1.55, 2.9), matStone, -1.9, 3.55, -0.55);
    addPart(new THREE.BoxGeometry(3.85, 1.18, 0.07), matGlass, -1.85, 3.45, 0.92);
    for (let ux = -3.65; ux <= 0.0; ux += 0.92) addPart(new THREE.BoxGeometry(0.045, 1.2, 0.09), matBronze, ux, 3.45, 0.93);
    addPart(new THREE.BoxGeometry(6.8, 0.24, 3.7), matStone, -1.45, 4.42, -0.45);
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(6.84, 0.04, 3.74), matBrass);
    fascia.position.set(-1.45, 4.29, -0.45);
    group.add(fascia);
    addPart(new THREE.BoxGeometry(1.9, 0.22, 0.55), matBasalt, -0.7, 0.55, -0.55);
    addPart(new THREE.BoxGeometry(0.18, 0.85, 0.9), matBrass, 1.15, 0.85, -1.35);

    const g1 = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.04, 0.08), matGlow); g1.position.set(-0.55, 2.34, 0.35); group.add(g1);
    const g2 = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.04, 0.08), matGlow); g2.position.set(-1.85, 4.18, 0.6); group.add(g2);

    // Floating golden atmospheric motes from 136aee1
    const moteCount = isCoarsePointer ? 160 : 380;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const r = 5.5 + Math.random() * 13;
      const th = Math.random() * Math.PI * 2;
      pPos[i * 3] = Math.cos(th) * r;
      pPos[i * 3 + 1] = -0.5 + Math.random() * 8;
      pPos[i * 3 + 2] = Math.sin(th) * r;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0xc8a96e, size: 0.075, transparent: true, opacity: 0.44, blending: THREE.AdditiveBlending, depthWrite: false });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const ambient = new THREE.AmbientLight(0x2d2b27, 0.58); scene.add(ambient);
    const rim = new THREE.DirectionalLight(0xf3d59c, 1.5); rim.position.set(-8, 10, -6); scene.add(rim);
    const key = new THREE.DirectionalLight(0xbcc6d8, 0.62); key.position.set(11, 8, 9); scene.add(key);
    const pt1 = new THREE.PointLight(0xffc978, 2.5, 14, 1.6); pt1.position.set(-0.8, 1.75, -0.35); group.add(pt1);
    const pt2 = new THREE.PointLight(0xffbf6b, 2.0, 12, 1.6); pt2.position.set(-1.85, 3.65, 0); group.add(pt2);

    let controls = null;
    if (!isCoarsePointer && typeof THREE.OrbitControls !== "undefined") {
      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.maxPolarAngle = Math.PI / 2.08;
      controls.minPolarAngle = Math.PI / 5.2;
      controls.target.set(-0.35, 1.45, -0.2);
      controls.update();
    } else {
      camera.lookAt(-0.35, 1.45, -0.2);
    }

    const st = {
      lightsOn: lightToggle ? lightToggle.checked : true,
      wireframe: wireframeToggle ? wireframeToggle.checked : false,
      intensity: intensitySlider ? Number(intensitySlider.value) : 78
    };
    let currentFactor = st.lightsOn ? st.intensity / 100 : 0;
    let isHeroVisible = true;
    let isTabVisible = document.visibilityState === "visible";
    let rafId = null;

    const expose = run => {
      window.__ARCHEX_3D_STATE__ = { running: Boolean(run), wireframe: st.wireframe, lightsOn: st.lightsOn, intensity: st.intensity, particles: true };
    };

    const syncUI = () => {
      const target = st.lightsOn ? Math.max(0, Math.min(1, st.intensity / 100)) : 0;
      swappable.forEach(item => { item.mesh.material = st.wireframe ? matWire : item.mat; });
      ring.material.opacity = st.wireframe ? 0.56 : 0.25;
      pMat.opacity = st.wireframe ? 0.65 : 0.44;
      if (hudLux) {
        const lux = Math.round(target * 420);
        hudLux.textContent = st.lightsOn && lux > 0 ? `2700K · ${lux} LX` : "0 LX · STANDBY";
      }
      if (hudMode) hudMode.textContent = st.wireframe ? "CAD · WIREFRAME" : "SOLID · RENDER";
      if (hudDot) hudDot.style.opacity = st.lightsOn ? "1" : "0.28";
      expose(Boolean(rafId));
    };

    const drawFrame = () => {
      const target = st.lightsOn ? Math.max(0, Math.min(1, st.intensity / 100)) : 0;
      currentFactor += (target - currentFactor) * 0.09;
      const f = currentFactor * (1 + Math.sin(performance.now() * 0.0013) * 0.04);
      pt1.intensity = f * 3.1;
      pt2.intensity = f * 2.5;
      matGlow.emissiveIntensity = f * 2.1;
      ambient.intensity = 0.32 + f * 0.28;
      rim.intensity = 0.85 + f * 0.7;
      if (controls) controls.update();
      renderer.render(scene, camera);
    };

    const tick = () => {
      if (!isHeroVisible || !isTabVisible) { rafId = null; expose(false); return; }
      rafId = requestAnimationFrame(tick);
      if (!prefersReducedMotion) {
        group.rotation.y += 0.0024;
        particles.rotation.y -= 0.0005;
      }
      drawFrame();
    };

    const syncLoop = () => {
      const should = isHeroVisible && isTabVisible && !prefersReducedMotion;
      if (should && !rafId) { expose(true); rafId = requestAnimationFrame(tick); }
      else if (!should && rafId) { cancelAnimationFrame(rafId); rafId = null; expose(false); }
      else expose(Boolean(rafId));
    };

    if (lightToggle) lightToggle.addEventListener("change", e => { st.lightsOn = Boolean(e.target.checked); syncUI(); drawFrame(); });
    if (wireframeToggle) wireframeToggle.addEventListener("change", e => { st.wireframe = Boolean(e.target.checked); syncUI(); drawFrame(); });
    if (intensitySlider) intensitySlider.addEventListener("input", e => {
      st.intensity = Number(e.target.value);
      if (st.intensity > 0 && !st.lightsOn) { st.lightsOn = true; if (lightToggle) lightToggle.checked = true; }
      syncUI(); drawFrame();
    });

    let rTimer = null;
    window.addEventListener("resize", () => {
      if (rTimer) clearTimeout(rTimer);
      rTimer = setTimeout(() => {
        w = sceneContainer.clientWidth || hero.clientWidth || window.innerWidth;
        h = sceneContainer.clientHeight || hero.clientHeight || 720;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        drawFrame();
      }, 120);
    }, { passive: true });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(entries => {
        entries.forEach(en => { isHeroVisible = en.isIntersecting; syncLoop(); });
      }, { threshold: 0.02 }).observe(hero);
    }
    document.addEventListener("visibilitychange", () => {
      isTabVisible = document.visibilityState === "visible";
      syncLoop();
    });

    syncUI(); drawFrame(); syncLoop();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initHero3D);
  else initHero3D();

  /* ------------------------------------------------------------------------
     7. BLUEPRINT-TO-REALITY COMPARISON SLIDER (TOUCH + KEYBOARD + RTL)
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-blueprint-slider]").forEach(stage => {
    const handle = stage.querySelector("[data-blueprint-handle]");
    const readout = stage.querySelector("[data-blueprint-readout]");
    let dragging = false;
    let currentPct = 50;

    const applyPct = pct => {
      currentPct = Math.max(2, Math.min(98, pct));
      stage.style.setProperty("--split", `${currentPct.toFixed(2)}%`);
      if (handle) handle.setAttribute("aria-valuenow", String(Math.round(currentPct)));
      if (readout) readout.textContent = `${Math.round(currentPct)}%`;
    };
    const pctFromX = clientX => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width) return 50;
      return (isRTL ? (rect.right - clientX) / rect.width : (clientX - rect.left) / rect.width) * 100;
    };

    if (handle) {
      handle.addEventListener("pointerdown", e => { dragging = true; handle.setPointerCapture(e.pointerId); applyPct(pctFromX(e.clientX)); });
      handle.addEventListener("pointermove", e => { if (dragging) applyPct(pctFromX(e.clientX)); });
      const stop = e => { if (!dragging) return; dragging = false; try { handle.releasePointerCapture(e.pointerId); } catch (_e) {} };
      handle.addEventListener("pointerup", stop);
      handle.addEventListener("pointercancel", stop);
      handle.addEventListener("keydown", e => {
        const inc = isRTL ? "ArrowLeft" : "ArrowRight";
        const dec = isRTL ? "ArrowRight" : "ArrowLeft";
        if (e.key === inc) { e.preventDefault(); applyPct(currentPct + 5); }
        else if (e.key === dec) { e.preventDefault(); applyPct(currentPct - 5); }
      });
    }
    stage.addEventListener("click", e => {
      if (e.target === handle || (handle && handle.contains(e.target))) return;
      applyPct(pctFromX(e.clientX));
    });
    applyPct(50);
  });

  /* ------------------------------------------------------------------------
     8. SCOPED LIGHTBOX (.archex-lb[hidden]) & SERVICE MODAL
     ------------------------------------------------------------------------ */
  const lb = document.getElementById("arch-lightbox");
  const projDataEl = document.getElementById("archex-projects-data");
  if (lb && projDataEl) {
    let projects = [];
    try { projects = JSON.parse(projDataEl.textContent || "[]"); } catch (_e) { projects = []; }
    let idx = 0;

    const showProject = n => {
      if (!projects.length) return;
      idx = (n + projects.length) % projects.length;
      const p = projects[idx];
      const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val || ""; };
      const img = document.getElementById("lb-img");
      const avif = document.getElementById("lb-avif");
      if (avif) avif.srcset = p.avif || "";
      if (img) { img.src = p.image; img.alt = p.title; img.width = p.width || 1600; img.height = p.height || 1000; }
      set("lb-plate", `${p.plate} · ${String(idx + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}`);
      set("lb-coords", `${p.coordinates || ""} · ${p.year || ""}`);
      set("lb-subtitle", p.subtitle);
      set("lb-title", p.title);
      set("lb-summary", p.summary);
      set("lb-typology", p.typology);
      set("lb-scale", p.scale);
      set("lb-location", p.location);
      set("lb-scope", p.scope);
      set("lb-deliverables", p.deliverables);
    };

    const openLb = n => { showProject(n); lb.hidden = false; document.body.style.overflow = "hidden"; };
    const closeLb = () => { lb.hidden = true; document.body.style.overflow = ""; };

    document.querySelectorAll("[data-project-index]").forEach(btn => {
      btn.addEventListener("click", () => openLb(Number(btn.getAttribute("data-project-index")) || 0));
    });
    const c = document.getElementById("lb-close"); if (c) c.addEventListener("click", closeLb);
    const pr = document.getElementById("lb-prev"); if (pr) pr.addEventListener("click", () => showProject(idx - 1));
    const nx = document.getElementById("lb-next"); if (nx) nx.addEventListener("click", () => showProject(idx + 1));
    lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", e => {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowRight") showProject(idx + (isRTL ? -1 : 1));
      if (e.key === "ArrowLeft") showProject(idx + (isRTL ? 1 : -1));
    });
  }

  const sm = document.getElementById("service-modal");
  const svcDataEl = document.getElementById("archex-services-data");
  if (sm && svcDataEl) {
    let services = [];
    try { services = JSON.parse(svcDataEl.textContent || "[]"); } catch (_e) { services = []; }
    const closeSm = () => { sm.hidden = true; document.body.style.overflow = ""; };

    document.querySelectorAll("[data-service-modal]").forEach(btn => {
      btn.addEventListener("click", () => {
        const s = services.find(x => x.id === Number(btn.getAttribute("data-service-modal")));
        if (!s) return;
        const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v || ""; };
        set("sm-index", `DISCIPLINE · ${s.index}`);
        set("sm-title", s.title);
        set("sm-dossier", s.dossier);
        set("sm-deliverables", s.deliverables);
        const img = document.getElementById("sm-img");
        if (img) { img.src = s.image; img.alt = s.title; }
        const wa = document.getElementById("sm-wa");
        if (wa) wa.href = `${wa.getAttribute("data-wa-base") || "https://wa.me/905315865489"}?text=${encodeURIComponent("ARCHEX Briefing — " + s.title)}`;
        sm.hidden = false;
        document.body.style.overflow = "hidden";
      });
    });
    const sc = document.getElementById("sm-close"); if (sc) sc.addEventListener("click", closeSm);
    sm.addEventListener("click", e => { if (e.target === sm) closeSm(); });
    document.addEventListener("keydown", e => { if (!sm.hidden && e.key === "Escape") closeSm(); });
  }

  /* ------------------------------------------------------------------------
     9. GSAP + SCROLLTRIGGER CHOREOGRAPHY (ALWAYS ENDS AT OPACITY: 1)
     ------------------------------------------------------------------------ */
  const initGsap = () => {
    if (prefersReducedMotion || typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);
    document.querySelectorAll("[data-reveal]").forEach((el, i) => {
      gsap.fromTo(
        el,
        { y: 22, opacity: 0.25 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          delay: Math.min((i % 4) * 0.04, 0.14),
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 92%", once: true }
        }
      );
    });
  };
  if (document.readyState === "complete") initGsap();
  else window.addEventListener("load", initGsap, { once: true });

  /* ------------------------------------------------------------------------
     10. CONTACT FORM AJAX (WEB3FORMS)
     ------------------------------------------------------------------------ */
  const form = document.getElementById("superAjaxForm");
  if (form) {
    const fb = document.getElementById("form-feedback");
    const submitBtn = document.getElementById("submitBtn");
    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (!fb || !submitBtn) return;
      fb.textContent = form.getAttribute("data-msg-sending") || "Sending...";
      submitBtn.disabled = true;
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(Object.fromEntries(new FormData(form)))
        });
        const data = await res.json();
        if (res.ok && data.success !== false) {
          fb.textContent = form.getAttribute("data-msg-success") || "Received.";
          form.reset();
        } else {
          fb.textContent = data.message || form.getAttribute("data-msg-error") || "Error.";
        }
      } catch (_err) {
        fb.textContent = form.getAttribute("data-msg-error") || "Error.";
      } finally {
        submitBtn.disabled = false;
      }
    });
  }
})();
