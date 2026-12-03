/* ==========================================================================
   Kaka Vision Video Kit v7.0 — Luminous Apple Studio × 2.5D 3D Art & Optical FX Engine
   1080 × 1920 @ 30fps Deterministic Renderer
   ========================================================================== */

window.V7 = (function () {
  const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, x) => {
    const t = clamp01((x - a) / (b - a || 1e-6));
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  const easeInOutCubic = (x) => {
    const t = clamp01(x);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  const easeOutExpo = (x) => {
    const t = clamp01(x);
    return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
  };
  const easeOutBack = (x) => {
    const t = clamp01(x);
    const c1 = 1.45;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  const SPRITES = {};
  const ARTS = {};
  let lastArtKey = null;
  let lastCardsKey = null;
  let lastHeaderKey = null;
  let lastProgKey = null;
  let activeArtH = 600;

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function formatSub(text, highlights, kwClass) {
    let html = escapeHtml(text || "");
    const cls = kwClass || "kw";
    for (const h of highlights || []) {
      if (!h) continue;
      const esc = escapeHtml(h).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      html = html.replace(new RegExp(esc, "g"), `<span class="${cls}">${escapeHtml(h)}</span>`);
    }
    return html;
  }

  async function init(payload, artMap) {
    const promises = [];
    for (const [pose, mouths] of Object.entries((payload && payload.sprites) || {})) {
      SPRITES[pose] = {};
      for (const [mId, uri] of Object.entries(mouths)) {
        const im = new Image();
        im.src = uri;
        SPRITES[pose][mId] = im;
        promises.push(im.decode().catch(() => {}));
      }
    }
    for (const [k, src] of Object.entries(artMap || {})) {
      const im = new Image();
      im.src = src;
      ARTS[k] = im;
      promises.push(im.decode().catch(() => {}));
    }
    document.querySelectorAll("img").forEach((im) => {
      if (im.src) promises.push(im.decode().catch(() => {}));
    });
    await Promise.all(promises);
    if (document.fonts) await document.fonts.ready;
  }

  function animateAmbientOrbs(t) {
    const a = document.getElementById("v7-orb-a");
    const b = document.getElementById("v7-orb-b");
    const c = document.getElementById("v7-orb-c");
    if (a) a.style.transform = `translate(${(Math.sin(t * 0.45) * 38).toFixed(1)}px, ${(Math.cos(t * 0.35) * 30).toFixed(1)}px)`;
    if (b) b.style.transform = `translate(${(Math.cos(t * 0.38) * 34).toFixed(1)}px, ${(Math.sin(t * 0.42) * 34).toFixed(1)}px)`;
    if (c) c.style.transform = `translate(${(Math.sin(t * 0.32 + 1.4) * 32).toFixed(1)}px, ${(Math.cos(t * 0.48) * 26).toFixed(1)}px)`;
  }

  function setProgress(totalSteps, activeIdx, label, tone) {
    const key = `${totalSteps}|${activeIdx}|${label}|${tone || ""}`;
    if (key === lastProgKey) return;
    lastProgKey = key;
    const pill = document.getElementById("v7-progress-pill");
    if (!pill) return;
    const maxDots = Math.min(totalSteps, 7);
    const scaledIdx = totalSteps > maxDots
      ? Math.min(maxDots - 1, Math.floor((activeIdx / Math.max(1, totalSteps - 1)) * (maxDots - 1) + 0.001))
      : activeIdx;
    let dotsHtml = '<span class="v7-prog-dots">';
    for (let i = 0; i < maxDots; i++) {
      let cls = "v7-prog-dot";
      if (i === scaledIdx) cls += " active" + (tone === "coral" ? " coral" : "");
      else if (i < scaledIdx) cls += " done";
      dotsHtml += `<span class="${cls}"></span>`;
    }
    dotsHtml += "</span>";
    const lblHtml = label ? `<span class="v7-prog-label">${escapeHtml(label)}</span>` : "";
    pill.innerHTML = dotsHtml + lblHtml;
  }

  function setHeader(eyebrow, titleHtml, subhead, tone) {
    const key = `${eyebrow}|${titleHtml}|${subhead}|${tone || ""}`;
    if (key === lastHeaderKey) return;
    lastHeaderKey = key;
    const eb = document.getElementById("v7-eyebrow");
    const ti = document.getElementById("v7-title");
    const sh = document.getElementById("v7-subhead");
    if (eb) {
      eb.textContent = eyebrow || "";
      eb.className = tone || "";
      eb.style.display = eyebrow ? "inline-flex" : "none";
    }
    if (ti) ti.innerHTML = titleHtml || "";
    if (sh) {
      sh.innerHTML = subhead || "";
      sh.style.display = subhead ? "block" : "none";
    }
  }

  /**
   * Drives the 2.5D Hero AI Artwork Viewport with Ken Burns camera motion,
   * gentle entry spring, specular highlight & optional vignette.
   */
  function setArtwork(artKey, opts) {
    const frame = document.getElementById("v7-art-frame");
    const img = document.getElementById("v7-art-img");
    const vig = document.getElementById("v7-art-vignette");
    if (!frame || !img) return;

    const o = opts || {};
    if (!artKey || !ARTS[artKey]) {
      frame.style.opacity = "0";
      return;
    }

    const rawH = o.height != null ? o.height : 560;
    // Automatically expand single-row scenes (+48px) so the 3D AI art fills the stage
    // with a crisp ~22px golden gallery rhythm above the Bento Deck (zero dead gap!)
    const h = rawH >= 540 ? Math.min(642, rawH + 52) : Math.min(520, rawH + 14);
    activeArtH = h;
    const top = o.top != null ? o.top : 0;
    frame.style.opacity = "1";
    frame.style.top = `${top}px`;
    frame.style.height = `${h}px`;

    if (artKey !== lastArtKey) {
      img.src = ARTS[artKey].src;
      lastArtKey = artKey;
    }

    const sp = clamp01(o.prog != null ? o.prog : 0.5);
    const elapsed = o.elapsed != null ? o.elapsed : 1.0;
    const enter = easeOutCubic(elapsed / 0.42);
    const z0 = o.zoomFrom != null ? o.zoomFrom : 1.02;
    const z1 = o.zoomTo != null ? o.zoomTo : 1.095;
    const zoom = lerp(z0, z1, easeInOutCubic(sp));
    const px = lerp(o.panX0 || 0, o.panX1 || 0, sp);
    const py = lerp(o.panY0 || 0, o.panY1 || 0, sp);
    const objPos = o.objectPosition || "50% 50%";

    img.style.objectPosition = objPos;
    img.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${zoom.toFixed(4)})`;

    // Subtle entrance rack-focus & gentle float lift
    const blurPx = o.rackFocus ? lerp(4.5, 0, easeOutCubic(elapsed / 0.36)) : 0;
    img.style.filter = blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : "none";
    const liftY = lerp(16, 0, enter);
    frame.style.transform = `translateY(${liftY.toFixed(1)}px) scale(${lerp(0.985, 1.0, enter).toFixed(4)})`;
    frame.style.opacity = `${clamp01(enter * 1.15).toFixed(3)}`;

    if (vig) vig.style.opacity = o.vignette ? String(o.vignette) : "0";
  }

  /**
   * Injects declarative Liquid Glass Bento Cards & animates staggered spring entrance.
   */
  function setCards(key, html, elapsed) {
    const layer = document.getElementById("v7-cards-layer");
    if (!layer) return;
    if (key !== lastCardsKey) {
      layer.innerHTML = html || "";
      lastCardsKey = key;
    }
    const items = layer.querySelectorAll("[data-stagger]");
    items.forEach((el) => {
      const delay = parseFloat(el.getAttribute("data-stagger") || "0");
      const p = easeOutCubic((elapsed - delay) / 0.34);
      const y = lerp(22, 0, p);
      const sc = lerp(0.96, 1.0, p);
      el.style.opacity = p.toFixed(3);
      el.style.transform = `translateY(${y.toFixed(1)}px) scale(${sc.toFixed(4)})`;
    });
  }

  function updateChrome(state, opts) {
    const o = opts || {};
    const mode = o.mode || "stage";
    const t = state.t || 0;
    const en = state.energy || 0;
    const sp = state.sceneProg || 0;
    const pose = state.pose && SPRITES[state.pose] ? state.pose : "kaka_01";
    const mouth = String(state.mouth || 1);
    const spriteSrc = SPRITES[pose] && SPRITES[pose][mouth] ? SPRITES[pose][mouth].src : "";

    animateAmbientOrbs(t);

    const stageEl = document.getElementById("v7-stage");
    const cardsEl = document.getElementById("v7-cards-layer");
    const headerEl = document.getElementById("v7-header");
    const topBarEl = document.getElementById("v7-top-bar");
    const hostEl = document.getElementById("v7-kaka-host");
    const hostImg = document.getElementById("v7-kaka-host-img");
    const outroEl = document.getElementById("v7-outro-stage");
    const outroWrap = document.getElementById("v7-outro-kaka-wrap");
    const outroImg = document.getElementById("v7-outro-kaka-img");
    const outroCta = document.getElementById("v7-outro-cta");
    const subDock = document.getElementById("v7-sub-dock");
    const subBadge = document.getElementById("v7-sub-badge");
    const subText = document.getElementById("v7-sub-text");
    const eqBars = document.querySelectorAll("#v7-eq span");

    const isOutro = mode === "outro";

    if (stageEl) stageEl.style.opacity = isOutro ? "0" : "1";
    if (cardsEl) cardsEl.style.opacity = isOutro ? "0" : "1";
    if (headerEl) headerEl.style.opacity = isOutro ? "0" : "1";
    if (topBarEl) topBarEl.style.opacity = isOutro ? "0.72" : "1";
    if (hostEl) hostEl.style.opacity = isOutro ? "0" : "1";
    if (outroEl) outroEl.style.opacity = isOutro ? "1" : "0";

    if (!isOutro && hostImg && spriteSrc) {
      hostImg.src = spriteSrc;
      const enter = easeOutCubic(t / 0.42);
      const breathY = Math.sin(t * 2.5) * 2.8 - en * 2.4 + lerp(22, 0, enter);
      const sway = Math.sin(t * 1.85) * 0.85;
      hostImg.style.transform = `translateY(${breathY.toFixed(1)}px) rotate(${sway.toFixed(2)}deg)`;
    }

    if (isOutro && outroImg) {
      const waveSrc = SPRITES["kaka_02"] && SPRITES["kaka_02"][mouth] ? SPRITES["kaka_02"][mouth].src : spriteSrc;
      if (waveSrc) outroImg.src = waveSrc;
      const oSway = Math.sin(t * 2.2) * 1.15;
      const oScale = lerp(0.995, 1.016, sp);
      if (outroWrap) {
        outroWrap.style.transform = `translateX(-50%) scale(${oScale.toFixed(4)}) rotate(${oSway.toFixed(2)}deg)`;
      }
      if (outroCta) {
        const cIn = easeOutCubic((state.segProg || 0) / 0.25);
        outroCta.style.opacity = cIn.toFixed(3);
        outroCta.style.transform = `translateY(${lerp(18, 0, cIn).toFixed(1)}px)`;
      }
    }

    // Audio-reactive equalizer bars inside Apple Liquid Glass subtitle dock
    if (!isOutro && eqBars.length) {
      eqBars.forEach((bar, i) => {
        const wave = 0.35 + 0.65 * Math.abs(Math.sin(t * (7.5 + i * 2.3) + i * 1.1));
        const h = 4 + (en * 11 * wave);
        bar.style.height = `${Math.max(4, Math.min(15, h)).toFixed(1)}px`;
      });
    }

    if (subDock && subText) {
      subDock.className = isOutro ? "outro-mode" : "";
      if (subBadge) {
        subBadge.className = "v7-sub-badge" + (o.badgeTone ? ` ${o.badgeTone}` : "");
      }
      const kwCls = o.kwClass || "kw";
      subText.innerHTML = formatSub(state.subtitle, state.highlights, kwCls);
    }
  }

  /* ==================== LIVE OPTICAL & MOTION FX PRIMITIVES ==================== */
  const FX = {
    clear(ctx, canvas, active) {
      ctx.clearRect(0, 0, 1080, 1920);
      if (canvas) canvas.style.opacity = active ? "1" : "0";
    },

    clipArtRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r || 38, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
      ctx.clip();
    },

    /** Silky diagonal glass light reflection sweeping across the AI art frame */
    drawSpecularSweep(ctx, rect, prog) {
      const p = clamp01(prog);
      ctx.save();
      this.clipArtRect(ctx, rect.x, rect.y, rect.w, rect.h, rect.r || 38);
      const sx = lerp(rect.x - 260, rect.x + rect.w + 260, p);
      const g = ctx.createLinearGradient(sx - 120, rect.y, sx + 120, rect.y + rect.h);
      g.addColorStop(0, "rgba(255,255,255,0)");
      g.addColorStop(0.5, "rgba(255,255,255,0.28)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      ctx.restore();
    },

    /** Luminous floating bokeh / sunlight photon particles */
    drawSunParticles(ctx, rect, t, rgbStr, count) {
      const n = count || 14;
      const rgb = rgbStr || "255, 255, 255";
      ctx.save();
      this.clipArtRect(ctx, rect.x, rect.y, rect.w, rect.h, rect.r || 38);
      for (let i = 0; i < n; i++) {
        const seed = i * 1.6180339;
        const px = rect.x + ((seed * 317 + t * (16 + (i % 4) * 7)) % rect.w);
        const py = rect.y + rect.h - ((seed * 193 + t * (22 + (i % 5) * 9)) % rect.h);
        const rad = 3.5 + (i % 4) * 2.8;
        const alpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.6 + seed * 6));
        const g = ctx.createRadialGradient(px, py, 0, px, py, rad * 2.4);
        g.addColorStop(0, `rgba(${rgb}, ${alpha.toFixed(3)})`);
        g.addColorStop(0.5, `rgba(${rgb}, ${(alpha * 0.4).toFixed(3)})`);
        g.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, rad * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    /** Precision Apple optical scanning laser line sweeping vertically or horizontally */
    drawScanBeam(ctx, rect, prog, hexColor, horizontal) {
      const p = (prog % 1 + 1) % 1;
      const col = hexColor || "#00A8FF";
      ctx.save();
      this.clipArtRect(ctx, rect.x, rect.y, rect.w, rect.h, rect.r || 38);
      if (horizontal) {
        const x = lerp(rect.x + 20, rect.x + rect.w - 20, p);
        const g = ctx.createLinearGradient(x - 110, 0, x + 16, 0);
        g.addColorStop(0, "rgba(0, 168, 255, 0)");
        g.addColorStop(0.85, col + "38");
        g.addColorStop(1, col + "CC");
        ctx.fillStyle = g;
        ctx.fillRect(x - 110, rect.y, 126, rect.h);
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x, rect.y);
        ctx.lineTo(x, rect.y + rect.h);
        ctx.stroke();
      } else {
        const y = lerp(rect.y + 24, rect.y + rect.h - 24, p);
        const g = ctx.createLinearGradient(0, y - 95, 0, y + 14);
        g.addColorStop(0, "rgba(0, 168, 255, 0)");
        g.addColorStop(0.85, col + "38");
        g.addColorStop(1, col + "CC");
        ctx.fillStyle = g;
        ctx.fillRect(rect.x, y - 95, rect.w, 109);
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(rect.x, y);
        ctx.lineTo(rect.x + rect.w, y);
        ctx.stroke();
      }
      ctx.restore();
    },

    /** Precision concentric optical focus reticle with rotating calibration ticks */
    drawFocusReticle(ctx, cx, cy, r, t, color) {
      const col = color || "#007AFF";
      ctx.save();
      ctx.translate(cx, cy);
      // Outer soft pulse ring
      const pulse = 1 + 0.08 * Math.sin(t * 3.2);
      ctx.strokeStyle = col + "55";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, r * pulse, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating segmented dashed ring
      ctx.save();
      ctx.rotate(t * 0.65);
      ctx.setLineDash([16, 12]);
      ctx.strokeStyle = col;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 4 crisp corner ticks
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) {
        const ang = (Math.PI / 2) * i;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * (r * 0.42), Math.sin(ang) * (r * 0.42));
        ctx.lineTo(Math.cos(ang) * (r * 0.60), Math.sin(ang) * (r * 0.60));
        ctx.stroke();
      }

      // Luminous center dot
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 14);
      g.addColorStop(0, "#FFFFFF");
      g.addColorStop(0.45, col);
      g.addColorStop(1, col + "00");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    /** Animated flowing optical light rays with luminous photon beads */
    drawPhotonRays(ctx, x0, y0, x1, y1, spreadY, count, t, color) {
      const col = color || "#00B4FF";
      const n = count || 5;
      ctx.save();
      for (let i = 0; i < n; i++) {
        const f = n === 1 ? 0 : (i / (n - 1) - 0.5) * 2;
        const sy = y0 + f * spreadY;
        const g = ctx.createLinearGradient(x0, sy, x1, y1);
        g.addColorStop(0, col + "18");
        g.addColorStop(0.5, col + "AA");
        g.addColorStop(1, "#FFFFFFEE");
        ctx.strokeStyle = g;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(x0, sy);
        ctx.lineTo(x1, y1);
        ctx.stroke();

        // Flowing photon dot along beam
        const bp = ((t * 0.85 + i * 0.19) % 1 + 1) % 1;
        const bx = lerp(x0, x1, bp);
        const by = lerp(sy, y1, bp);
        const bg = ctx.createRadialGradient(bx, by, 0, bx, by, 10);
        bg.addColorStop(0, "#FFFFFF");
        bg.addColorStop(0.5, col);
        bg.addColorStop(1, col + "00");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(bx, by, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    /** Apple Watch Activity Ring style floating circular progress arc */
    drawActivityRing(ctx, cx, cy, r, frac, colorA, colorB, centerText, subText) {
      ctx.save();
      // Frosted circular medallion backing
      ctx.shadowColor = "rgba(15, 23, 42, 0.14)";
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.beginPath();
      ctx.arc(cx, cy, r + 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = "transparent";

      // Track ring
      ctx.strokeStyle = "rgba(15, 23, 42, 0.08)";
      ctx.lineWidth = 13;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Vibrant gradient active arc
      const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      g.addColorStop(0, colorA || "#007AFF");
      g.addColorStop(1, colorB || "#00D2B8");
      ctx.strokeStyle = g;
      ctx.lineWidth = 13;
      ctx.lineCap = "round";
      const startA = -Math.PI / 2;
      const endA = startA + Math.PI * 2 * clamp01(frac);
      ctx.beginPath();
      ctx.arc(cx, cy, r, startA, endA);
      ctx.stroke();

      // Center bold numerals (auto-fit long strings like "30~60%" or "2h/天")
      if (centerText) {
        const fs = centerText.length >= 6 ? 21 : centerText.length >= 5 ? 24 : 29;
        ctx.fillStyle = "#0B1221";
        ctx.font = `900 ${fs}px "Noto Sans CJK SC", "SF Pro Display", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(centerText, cx, cy - (subText ? 9 : 0));
      }
      if (subText) {
        ctx.fillStyle = "#64748B";
        ctx.font = '700 15px "Noto Sans CJK SC", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(subText, cx, cy + 19);
      }
      ctx.restore();
    },

    /** Red-Green Duochrome Optical Balance Target Overlay (for EP27 Optometry) */
    drawDuochromeBadge(ctx, cx, cy, w, h, t) {
      ctx.save();
      const x = cx - w / 2;
      const y = cy - h / 2;
      ctx.shadowColor = "rgba(15, 23, 42, 0.16)";
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      const rr = 22;
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.fill();
      ctx.shadowColor = "transparent";

      ctx.save();
      ctx.clip();
      // Left vibrant red half
      ctx.fillStyle = "#EF4444";
      ctx.fillRect(x + 6, y + 6, w / 2 - 6, h - 12);
      // Right vibrant green half
      ctx.fillStyle = "#10B981";
      ctx.fillRect(x + w / 2, y + 6, w / 2 - 6, h - 12);
      ctx.restore();

      // Crisp black optotype rings/digits equal clarity
      const pulse = 1 + 0.04 * Math.sin(t * 4.0);
      ctx.fillStyle = "#0B1221";
      ctx.font = `900 ${(28 * pulse).toFixed(1)}px "SF Pro Display", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("8  3", x + w * 0.25, cy + 1);
      ctx.fillText("8  3", x + w * 0.75, cy + 1);

      // Center crisp equals indicator
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(cx, cy, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0B1221";
      ctx.font = '900 18px sans-serif';
      ctx.fillText("=", cx, cy + 1);
      ctx.restore();
    },
  };

  function getArtRect() {
    return { x: 88, y: 404, w: 904, h: activeArtH, r: 38 };
  }

  return {
    clamp01,
    lerp,
    smoothstep,
    easeOutCubic,
    easeInOutCubic,
    easeOutExpo,
    easeOutBack,
    init,
    setProgress,
    setHeader,
    setArtwork,
    getArtRect,
    setCards,
    updateChrome,
    FX,
  };
})();
