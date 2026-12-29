/* ============================================================================
   ARCHEX FUSION RUNTIME — LIVING SOUL + ARCHITECTURAL PRECISION
   - Ambient luxury MP3 controller with animated equalizer + bulletproof
     auto-stop (visibilitychange, pagehide, blur, beforeunload, popstate)
   - Zero history.pushState / replaceState / splash-screen traps
   - Once-per-session non-blocking brass reveal via sessionStorage
   - GSAP + ScrollTrigger choreography (never stuck invisible; instant LCP)
   - Scroll progress hairline, kinetic card sheen, magnetic buttons, cursor ring
   - Blueprint-to-Reality slider, Architectural Lightbox, Service modal, AJAX form
   ============================================================================ */

(function () {
  "use strict";

  const isRTL = document.documentElement.dir === "rtl";
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. ONCE-PER-SESSION NON-BLOCKING BRASS VEIL SWEEP
     ------------------------------------------------------------------------ */
  const sessionVeil = document.getElementById("session-veil");
  if (sessionVeil) {
    try {
      const seen = sessionStorage.getItem("archex_session_revealed") === "1";
      if (!seen && !prefersReducedMotion) {
        sessionStorage.setItem("archex_session_revealed", "1");
        sessionVeil.classList.add("is-sweeping");
        setTimeout(() => sessionVeil.remove(), 650);
      } else {
        sessionVeil.remove();
      }
    } catch (_err) {
      sessionVeil.remove();
    }
  }

  /* ------------------------------------------------------------------------
     2. AMBIENT LUXURY MP3 AUDIO & BULLETPROOF AUTO-STOP
     ------------------------------------------------------------------------ */
  const audio = document.getElementById("archex-ambient-audio");
  const soundBtns = [...document.querySelectorAll("[data-sound-toggle]")];
  const volSlider = document.getElementById("ambient-vol-slider");
  let lastPauseReason = "init";

  function syncAudioUI(playing) {
    soundBtns.forEach(btn => {
      btn.classList.toggle("is-playing", playing);
      btn.setAttribute("aria-pressed", String(playing));
      const playLabel = btn.getAttribute("data-label-play") || "Play ambient sound";
      const muteLabel = btn.getAttribute("data-label-mute") || "Mute ambient sound";
      btn.setAttribute("aria-label", playing ? muteLabel : playLabel);
    });
    window.__ARCHEX_AUDIO_STATE__ = {
      playing: Boolean(playing),
      paused: audio ? audio.paused : true,
      volume: audio ? Number(audio.volume.toFixed(2)) : 0,
      lastPauseReason
    };
  }

  function forcePauseAudio(reason) {
    if (!audio) return;
    lastPauseReason = reason || "paused";
    try {
      audio.pause();
    } catch (_err) {
      // ignore
    }
    syncAudioUI(false);
  }

  if (audio) {
    const initialVol = volSlider ? Number(volSlider.value) : 0.25;
    audio.volume = Number.isFinite(initialVol) ? Math.max(0, Math.min(1, initialVol)) : 0.25;
    syncAudioUI(false);

    audio.addEventListener("play", () => syncAudioUI(true));
    audio.addEventListener("pause", () => syncAudioUI(false));
    audio.addEventListener("ended", () => syncAudioUI(false));

    soundBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        if (audio.paused) {
          lastPauseReason = "playing";
          // Optimistically show equalizer while browser resolves playback promise
          const p = audio.play();
          syncAudioUI(true);
          if (p && typeof p.catch === "function") {
            p.catch(() => {
              // Keep state truthful if playback blocked
              syncAudioUI(!audio.paused);
            });
          }
        } else {
          forcePauseAudio("user-toggle");
        }
      });
    });

    if (volSlider) {
      volSlider.addEventListener("input", e => {
        const val = Number(e.target.value);
        if (Number.isFinite(val)) {
          audio.volume = Math.max(0, Math.min(1, val));
          syncAudioUI(!audio.paused);
        }
      });
    }

    // Bulletproof auto-stop on tab switch, phone lock, minimize, or mobile Back
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) forcePauseAudio("visibilitychange");
    });
    window.addEventListener("pagehide", () => forcePauseAudio("pagehide"));
    window.addEventListener("blur", () => forcePauseAudio("blur"));
    window.addEventListener("beforeunload", () => forcePauseAudio("beforeunload"));
    window.addEventListener("popstate", () => forcePauseAudio("popstate"));
  }

  /* ------------------------------------------------------------------------
     3. HEADER SCROLL STATE & SCROLL PROGRESS HAIRLINE
     ------------------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const progressBar = document.getElementById("scroll-progress-bar");
  let scrollQueued = false;

  const updateScrollChrome = () => {
    scrollQueued = false;
    const y = window.scrollY || 0;
    if (header) header.classList.toggle("is-scrolled", y > 36);
    if (progressBar) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, y / maxScroll));
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
  };

  window.addEventListener("scroll", () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(updateScrollChrome);
  }, { passive: true });
  updateScrollChrome();

  /* ------------------------------------------------------------------------
     4. LANGUAGE DROPDOWN (PURE ANCHOR LINKS, ZERO REDIRECT LOOPS)
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".lang-switcher").forEach(switcher => {
    const trigger = switcher.querySelector(".lang-trigger");
    if (!trigger) return;

    trigger.addEventListener("click", e => {
      e.stopPropagation();
      const open = switcher.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", String(open));
    });

    document.addEventListener("click", e => {
      if (!switcher.contains(e.target)) {
        switcher.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        switcher.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. MOBILE DRAWER (NO HISTORY MUTATION, CLEAN ESC/BACK)
     ------------------------------------------------------------------------ */
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  if (mobileBtn && mobileDrawer) {
    const setDrawer = open => {
      mobileDrawer.classList.toggle("is-open", open);
      mobileDrawer.setAttribute("aria-hidden", String(!open));
      mobileBtn.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    };

    mobileBtn.addEventListener("click", () => {
      setDrawer(!mobileDrawer.classList.contains("is-open"));
    });

    mobileDrawer.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => setDrawer(false));
    });

    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && mobileDrawer.classList.contains("is-open")) {
        setDrawer(false);
        mobileBtn.focus();
      }
    });

    window.addEventListener("pageshow", () => {
      setDrawer(false);
      forcePauseAudio("pageshow-reset");
    });
  }

  /* ------------------------------------------------------------------------
     6. KINETIC MICRO-INTERACTIONS (CARD SHEEN, MAGNETIC CTA, CURSOR RING)
     ------------------------------------------------------------------------ */
  if (!isCoarsePointer && !prefersReducedMotion) {
    document.querySelectorAll(".discipline-card, .exhibition-card").forEach(card => {
      card.addEventListener("pointermove", e => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width) * 100}%`);
        card.style.setProperty("--my", `${((e.clientY - rect.top) / rect.height) * 100}%`);
      }, { passive: true });
    });

    document.querySelectorAll(".arch-btn-primary").forEach(btn => {
      btn.addEventListener("pointermove", e => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.1;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      }, { passive: true });

      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      }, { passive: true });
    });

    const ring = document.getElementById("arch-cursor-ring");
    if (ring) {
      let tx = -100, ty = -100, cx = -100, cy = -100, ringActive = false;
      const moveRing = () => {
        cx += (tx - cx) * 0.18;
        cy += (ty - cy) * 0.18;
        ring.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
        if (Math.abs(tx - cx) > 0.2 || Math.abs(ty - cy) > 0.2) {
          requestAnimationFrame(moveRing);
        } else {
          ringActive = false;
        }
      };

      window.addEventListener("pointermove", e => {
        tx = e.clientX;
        ty = e.clientY;
        ring.classList.add("is-visible");
        if (!ringActive) {
          ringActive = true;
          requestAnimationFrame(moveRing);
        }
      }, { passive: true });

      document.querySelectorAll("a, button, label, .discipline-card, .exhibition-card, input, select, textarea").forEach(el => {
        el.addEventListener("pointerenter", () => ring.classList.add("is-hover"), { passive: true });
        el.addEventListener("pointerleave", () => ring.classList.remove("is-hover"), { passive: true });
      });

      document.addEventListener("pointerleave", () => ring.classList.remove("is-visible"), { passive: true });
    }
  }

  /* ------------------------------------------------------------------------
     7. FLUID GSAP + SCROLLTRIGGER CHOREOGRAPHY (NEVER STUCK FAINT)
     ------------------------------------------------------------------------ */
  const initGsap = () => {
    if (prefersReducedMotion || typeof gsap === "undefined") return;
    // Keep hero H1 visible for instant LCP — animate gentle vertical settle only
    gsap.from(".hero-copy-wrap > *", {
      y: 16,
      duration: 0.78,
      stagger: 0.08,
      ease: "power3.out",
      clearProps: "transform"
    });

    if (typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
      document.querySelectorAll("[data-reveal]").forEach((el, idx) => {
        gsap.fromTo(
          el,
          { y: 24, opacity: 0.2 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            delay: Math.min((idx % 4) * 0.04, 0.16),
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              once: true
            }
          }
        );
      });
    }
  };

  if (document.readyState === "complete") {
    initGsap();
  } else {
    window.addEventListener("load", initGsap, { once: true });
  }

  /* ------------------------------------------------------------------------
     8. BLUEPRINT-TO-REALITY COMPARISON SLIDER (GPU clip-path, RTL + TOUCH)
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-blueprint-slider]").forEach(stage => {
    const handle = stage.querySelector("[data-blueprint-handle]");
    const readout = stage.querySelector("[data-blueprint-readout]");
    let dragging = false;
    let pendingPct = null;
    let frameQueued = false;
    let currentPct = 50;

    const applyPct = pct => {
      currentPct = Math.max(2, Math.min(98, pct));
      stage.style.setProperty("--split", `${currentPct.toFixed(2)}%`);
      if (handle) handle.setAttribute("aria-valuenow", String(Math.round(currentPct)));
      if (readout) readout.textContent = `${Math.round(currentPct)}%`;
    };

    const schedulePct = pct => {
      pendingPct = pct;
      if (frameQueued) return;
      frameQueued = true;
      requestAnimationFrame(() => {
        frameQueued = false;
        if (pendingPct !== null) {
          applyPct(pendingPct);
          pendingPct = null;
        }
      });
    };

    const pctFromClientX = clientX => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width) return 50;
      const ratio = isRTL
        ? (rect.right - clientX) / rect.width
        : (clientX - rect.left) / rect.width;
      return ratio * 100;
    };

    if (handle) {
      handle.addEventListener("pointerdown", e => {
        dragging = true;
        handle.setPointerCapture(e.pointerId);
        schedulePct(pctFromClientX(e.clientX));
      });

      handle.addEventListener("pointermove", e => {
        if (!dragging) return;
        schedulePct(pctFromClientX(e.clientX));
      });

      const stopDrag = e => {
        if (!dragging) return;
        dragging = false;
        try {
          handle.releasePointerCapture(e.pointerId);
        } catch (_err) {
          // ignore
        }
      };

      handle.addEventListener("pointerup", stopDrag);
      handle.addEventListener("pointercancel", stopDrag);

      handle.addEventListener("keydown", e => {
        const step = e.shiftKey ? 10 : 4;
        const incKey = isRTL ? "ArrowLeft" : "ArrowRight";
        const decKey = isRTL ? "ArrowRight" : "ArrowLeft";
        if (e.key === incKey) {
          e.preventDefault();
          applyPct(currentPct + step);
        } else if (e.key === decKey) {
          e.preventDefault();
          applyPct(currentPct - step);
        } else if (e.key === "Home") {
          e.preventDefault();
          applyPct(2);
        } else if (e.key === "End") {
          e.preventDefault();
          applyPct(98);
        }
      });
    }

    stage.addEventListener("click", e => {
      if (e.target === handle || (handle && handle.contains(e.target))) return;
      schedulePct(pctFromClientX(e.clientX));
    });

    applyPct(50);
  });

  /* ------------------------------------------------------------------------
     9. ARCHITECTURAL LIGHTBOX MODAL (PROJECTS DOSSIER)
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById("arch-lightbox");
  const projectsDataEl = document.getElementById("archex-projects-data");
  if (lightbox && projectsDataEl) {
    let projects = [];
    try {
      projects = JSON.parse(projectsDataEl.textContent || "[]");
    } catch (_err) {
      projects = [];
    }

    let activeIndex = 0;
    let lastTrigger = null;
    let touchStartX = 0;
    let touchStartY = 0;

    const elImg = document.getElementById("lb-img");
    const elAvif = document.getElementById("lb-avif");
    const elPlate = document.getElementById("lb-plate");
    const elTitle = document.getElementById("lb-title");
    const elSubtitle = document.getElementById("lb-subtitle");
    const elSummary = document.getElementById("lb-summary");
    const elChallenge = document.getElementById("lb-challenge");
    const elSolution = document.getElementById("lb-solution");
    const elTypology = document.getElementById("lb-typology");
    const elScale = document.getElementById("lb-scale");
    const elLocation = document.getElementById("lb-location");
    const elScope = document.getElementById("lb-scope");
    const elDeliverables = document.getElementById("lb-deliverables");
    const elCoords = document.getElementById("lb-coords");
    const elClose = document.getElementById("lb-close");
    const elPrev = document.getElementById("lb-prev");
    const elNext = document.getElementById("lb-next");

    const renderProject = idx => {
      if (!projects.length) return;
      activeIndex = (idx + projects.length) % projects.length;
      const p = projects[activeIndex];
      if (elAvif) elAvif.srcset = p.avif || "";
      if (elImg) {
        elImg.src = p.image;
        elImg.alt = p.title;
        elImg.width = p.width || 1600;
        elImg.height = p.height || 1000;
      }
      if (elPlate) elPlate.textContent = `${p.plate} · ${String(activeIndex + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}`;
      if (elCoords) elCoords.textContent = `${p.coordinates || ""} · ${p.year || ""}`;
      if (elTitle) elTitle.textContent = p.title || "";
      if (elSubtitle) elSubtitle.textContent = p.subtitle || "";
      if (elSummary) elSummary.textContent = p.summary || "";
      if (elChallenge) elChallenge.textContent = p.challenge || "";
      if (elSolution) elSolution.textContent = p.solution || "";
      if (elTypology) elTypology.textContent = p.typology || "";
      if (elScale) elScale.textContent = p.scale || "";
      if (elLocation) elLocation.textContent = p.location || "";
      if (elScope) elScope.textContent = p.scope || "";
      if (elDeliverables) elDeliverables.textContent = p.deliverables || "";
    };

    const openLightbox = (idx, triggerEl) => {
      lastTrigger = triggerEl || document.activeElement;
      renderProject(idx);
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (elClose) elClose.focus();
    };

    const closeLightbox = () => {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
    };

    document.querySelectorAll("[data-project-index]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-project-index"));
        openLightbox(Number.isNaN(idx) ? 0 : idx, btn);
      });
    });

    if (elClose) elClose.addEventListener("click", closeLightbox);
    if (elPrev) elPrev.addEventListener("click", () => renderProject(activeIndex - 1));
    if (elNext) elNext.addEventListener("click", () => renderProject(activeIndex + 1));

    lightbox.addEventListener("click", e => {
      if (e.target === lightbox) closeLightbox();
    });

    lightbox.addEventListener("touchstart", e => {
      if (!e.touches.length) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    lightbox.addEventListener("touchend", e => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (dy > 90 && Math.abs(dy) > Math.abs(dx)) {
        closeLightbox();
      } else if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy)) {
        const dir = dx < 0 ? 1 : -1;
        renderProject(activeIndex + (isRTL ? -dir : dir));
      }
    }, { passive: true });

    document.addEventListener("keydown", e => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") renderProject(activeIndex + (isRTL ? -1 : 1));
      if (e.key === "ArrowLeft") renderProject(activeIndex + (isRTL ? 1 : -1));
    });
  }

  /* ------------------------------------------------------------------------
     10. SERVICE DOSSIER MODAL (DISCIPLINES 04 — 08)
     ------------------------------------------------------------------------ */
  const serviceModal = document.getElementById("service-modal");
  const servicesDataEl = document.getElementById("archex-services-data");
  if (serviceModal && servicesDataEl) {
    let services = [];
    try {
      services = JSON.parse(servicesDataEl.textContent || "[]");
    } catch (_err) {
      services = [];
    }

    const sTitle = document.getElementById("sm-title");
    const sIndex = document.getElementById("sm-index");
    const sDossier = document.getElementById("sm-dossier");
    const sDeliverables = document.getElementById("sm-deliverables");
    const sImg = document.getElementById("sm-img");
    const sWa = document.getElementById("sm-wa");
    const sClose = document.getElementById("sm-close");
    let lastServiceTrigger = null;

    const closeService = () => {
      serviceModal.classList.remove("is-open");
      serviceModal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastServiceTrigger && typeof lastServiceTrigger.focus === "function") {
        lastServiceTrigger.focus();
      }
    };

    document.querySelectorAll("[data-service-modal]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = Number(btn.getAttribute("data-service-modal"));
        const svc = services.find(item => item.id === id);
        if (!svc) return;
        lastServiceTrigger = btn;
        if (sIndex) sIndex.textContent = `DISCIPLINE · ${svc.index}`;
        if (sTitle) sTitle.textContent = svc.title;
        if (sDossier) sDossier.textContent = svc.dossier;
        if (sDeliverables) sDeliverables.textContent = svc.deliverables;
        if (sImg) {
          sImg.src = svc.image;
          sImg.alt = svc.title;
          sImg.width = svc.width || 1600;
          sImg.height = svc.height || 1000;
        }
        if (sWa) {
          const base = sWa.getAttribute("data-wa-base") || "https://wa.me/905315865489";
          sWa.href = `${base}?text=${encodeURIComponent(`ARCHEX Briefing — ${svc.title}`)}`;
        }
        serviceModal.classList.add("is-open");
        serviceModal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        if (sClose) sClose.focus();
      });
    });

    if (sClose) sClose.addEventListener("click", closeService);
    serviceModal.addEventListener("click", e => {
      if (e.target === serviceModal) closeService();
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && serviceModal.classList.contains("is-open")) {
        closeService();
      }
    });
  }

  /* ------------------------------------------------------------------------
     11. CONTACT FORM AJAX (WEB3FORMS)
     ------------------------------------------------------------------------ */
  const form = document.getElementById("superAjaxForm");
  if (form) {
    const feedback = document.getElementById("form-feedback");
    const submitBtn = document.getElementById("submitBtn");

    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (!feedback || !submitBtn) return;

      const msgSending = form.getAttribute("data-msg-sending") || "Transmitting...";
      const msgSuccess = form.getAttribute("data-msg-success") || "Received.";
      const msgError = form.getAttribute("data-msg-error") || "Error.";

      feedback.textContent = msgSending;
      feedback.className = "mt-4 text-sm font-mono-spec text-[#C8A96E]";
      submitBtn.disabled = true;
      submitBtn.style.opacity = "0.55";

      try {
        const payload = Object.fromEntries(new FormData(form));
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok && data.success !== false) {
          feedback.textContent = msgSuccess;
          feedback.className = "mt-4 text-sm text-[#DFC48E]";
          form.reset();
        } else {
          feedback.textContent = data.message || msgError;
          feedback.className = "mt-4 text-sm text-red-400";
        }
      } catch (_err) {
        feedback.textContent = msgError;
        feedback.className = "mt-4 text-sm text-red-400";
      } finally {
        submitBtn.disabled = false;
        submitBtn.style.opacity = "1";
      }
    });
  }
})();
