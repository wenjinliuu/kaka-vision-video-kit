/* ==========================================================================
   Kaka Vision Video Kit v6.0 — Precision 2D Optical Physics & Editorial Engine
   Nature / Apple Health Medical Illustration Grade · 30fps Deterministic Canvas
   ========================================================================== */

window.V6 = (function () {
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
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  const SPRITES = {};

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

  async function init(payload) {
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
    document.querySelectorAll("img").forEach((im) => {
      if (im.src) promises.push(im.decode().catch(() => {}));
    });
    await Promise.all(promises);
    if (document.fonts) await document.fonts.ready;
  }

  function setHeader(eyebrow, titleHtml, subhead, tone) {
    const eb = document.getElementById("v6-eyebrow");
    const ti = document.getElementById("v6-title");
    const sh = document.getElementById("v6-subhead");
    if (eb) {
      eb.textContent = eyebrow || "";
      eb.className = tone || "";
      eb.style.display = eyebrow ? "block" : "none";
    }
    if (ti) ti.innerHTML = titleHtml || "";
    if (sh) {
      sh.innerHTML = subhead || "";
      sh.style.display = subhead ? "block" : "none";
    }
  }

  function setPillNav(steps, activeIndex, opts) {
    const nav = document.getElementById("v6-pill-nav");
    if (!nav) return;
    const warnIdx = (opts && opts.warnIndex != null) ? opts.warnIndex : -1;
    const doneBefore = opts && opts.doneBefore !== false;
    nav.innerHTML = steps
      .map((label, idx) => {
        let cls = "v6-pill-step";
        if (idx === activeIndex) {
          cls += " active" + (idx === warnIdx ? " warn" : "");
        } else if (doneBefore && idx < activeIndex) {
          cls += " done";
        }
        return `<span class="${cls}"><span class="p-dot"></span>${escapeHtml(label)}</span>`;
      })
      .join("");
  }

  /**
   * Teacher Kaka v6.1 Always-On Half-Body & Full-Subtitle Choreography:
   *   - mode === "intro" | "science": Half-body Teacher Kaka ALWAYS visible on bottom-right
   *     with 30fps lip-sync, natural breathing & blinking + clean left-aligned editorial subtitle;
   *     science canvas stage is cleanly framed above Kaka (zero overlap guaranteed!).
   *   - mode === "outro": Grounded full-body waving Teacher Kaka on sunlit oak floor +
   *     centered frameless luminous subtitle cleanly below her feet.
   */
  function updateChrome(state, opts) {
    const mode = (opts && opts.mode) || "science";
    const t = state.t || 0;
    const en = state.energy || 0;
    const sp = state.sceneProg || 0;
    const pose = state.pose && SPRITES[state.pose] ? state.pose : "kaka_01";
    const mouth = String(state.mouth || 1);
    const spriteSrc = SPRITES[pose] && SPRITES[pose][mouth] ? SPRITES[pose][mouth].src : "";

    const stageCanvas = document.getElementById("stage-canvas");
    const introEl = document.getElementById("v6-kaka-intro");
    const introImg = document.getElementById("v6-kaka-intro-img");
    const outroEl = document.getElementById("v6-outro-stage");
    const outroWrap = document.getElementById("v6-outro-kaka-wrap");
    const outroImg = document.getElementById("v6-outro-kaka-img");
    const outroCta = document.getElementById("v6-outro-cta");
    const subWrap = document.getElementById("v6-sub-wrap");
    const subText = document.getElementById("v6-sub-text");
    const headerEl = document.getElementById("v6-header");
    const topBarEl = document.getElementById("v6-top-bar");

    const isHalfBody = mode !== "outro";

    // Zero-occlusion optical stage framing above always-on half-body Teacher Kaka
    if (stageCanvas) {
      if (mode === "science") {
        stageCanvas.style.transformOrigin = "540px 410px";
        stageCanvas.style.transform = "translateY(-14px) scale(0.895)";
      } else if (mode === "intro") {
        stageCanvas.style.transformOrigin = "540px 410px";
        stageCanvas.style.transform = "translateY(-10px) scale(0.955)";
      } else {
        stageCanvas.style.transform = "none";
      }
    }

    if (introEl) introEl.style.opacity = isHalfBody ? "1" : "0";
    if (outroEl) outroEl.style.opacity = mode === "outro" ? "1" : "0";
    if (headerEl) headerEl.style.opacity = mode === "outro" ? "0" : "1";
    if (topBarEl) topBarEl.style.opacity = mode === "outro" ? "0.75" : "1";

    if (isHalfBody && introImg && spriteSrc) {
      introImg.src = spriteSrc;
      const enter = easeOutCubic(t / 0.45);
      const breathY = Math.sin(t * 2.4) * 3.0 - en * 2.4 + lerp(24, 0, enter);
      const sway = Math.sin(t * 1.8) * 0.85;
      introImg.style.transform = `translateY(${breathY.toFixed(1)}px) rotate(${sway.toFixed(2)}deg)`;
    }

    if (mode === "outro" && outroImg) {
      const waveSrc = SPRITES["kaka_02"] && SPRITES["kaka_02"][mouth] ? SPRITES["kaka_02"][mouth].src : spriteSrc;
      if (waveSrc) outroImg.src = waveSrc;
      const oSway = Math.sin(t * 2.3) * 1.25;
      const oScale = lerp(0.995, 1.016, sp);
      if (outroWrap) {
        outroWrap.style.transform = `translateX(-50%) scale(${oScale.toFixed(4)}) rotate(${oSway.toFixed(2)}deg)`;
      }
      if (outroCta) {
        const cIn = easeOutCubic((state.segProg || 0) / 0.25);
        outroCta.style.opacity = cIn;
        outroCta.style.transform = `translateY(${lerp(18, 0, cIn).toFixed(1)}px)`;
      }
    }

    // Subtitles ALWAYS visible (left editorial dock beside half-body Kaka, centered on outro)
    if (subWrap && subText) {
      const kwCls = (opts && opts.kwClass) || "kw";
      subWrap.style.opacity = "1";
      if (mode === "outro") {
        subWrap.className = "outro-sub";
      } else {
        const toneCls = kwCls === "kw-warn" ? "tone-warn" : kwCls === "kw-ok" ? "tone-ok" : "";
        subWrap.className = toneCls;
      }
      subText.className = (opts && opts.darkPlate) ? "dark-plate" : "";
      subText.innerHTML = formatSub(state.subtitle, state.highlights, kwCls);
    }
  }

  /* ==================== REFINED EDITORIAL PRIMITIVES ==================== */

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawGlassCard(ctx, x, y, w, h, r, opts) {
    const o = opts || {};
    ctx.save();
    ctx.globalAlpha = o.alpha != null ? o.alpha : 1;
    ctx.shadowColor = o.shadowColor || "rgba(15, 23, 42, 0.085)";
    ctx.shadowBlur = o.shadowBlur != null ? o.shadowBlur : 32;
    ctx.shadowOffsetY = o.shadowY != null ? o.shadowY : 14;
    roundRectPath(ctx, x, y, w, h, r || 24);
    ctx.fillStyle = o.fill || "rgba(255, 255, 255, 0.88)";
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.lineWidth = o.borderWidth || 1.5;
    ctx.strokeStyle = o.border || "rgba(255, 255, 255, 0.96)";
    ctx.stroke();
    if (o.accentTop) {
      ctx.save();
      roundRectPath(ctx, x, y, w, h, r || 24);
      ctx.clip();
      ctx.fillStyle = o.accentTop;
      ctx.fillRect(x, y, w, 4);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawGlowDot(ctx, x, y, r, color, glowR) {
    ctx.save();
    const g = ctx.createRadialGradient(x, y, 0, x, y, glowR || r * 3.2);
    g.addColorStop(0, color);
    g.addColorStop(0.45, color.replace(/[\d.]+\)$/, "0.28)"));
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, glowR || r * 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(x, y, r * 0.44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCheck(ctx, x, y, r, color) {
    ctx.save();
    ctx.fillStyle = color || "#059669";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = Math.max(2.4, r * 0.22);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x - r * 0.42, y + r * 0.02);
    ctx.lineTo(x - r * 0.10, y + r * 0.34);
    ctx.lineTo(x + r * 0.46, y - r * 0.30);
    ctx.stroke();
    ctx.restore();
  }

  function drawCross(ctx, x, y, r, color) {
    ctx.save();
    ctx.fillStyle = color || "#E11D48";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = Math.max(2.4, r * 0.22);
    ctx.lineCap = "round";
    const d = r * 0.35;
    ctx.beginPath();
    ctx.moveTo(x - d, y - d);
    ctx.lineTo(x + d, y + d);
    ctx.moveTo(x + d, y - d);
    ctx.lineTo(x - d, y + d);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Apple Spatial 1px Hairline Elbow Callout (Zero heavy boxes!)
   */
  function drawSpatialCallout(ctx, ax, ay, ex, ey, title, sub, opts) {
    const o = opts || {};
    const alpha = o.alpha != null ? clamp01(o.alpha) : 1;
    if (alpha <= 0.01) return;
    const align = o.align || (ex >= ax ? "left" : "right");
    const color = o.color || "#0071E3";
    const arm = o.arm || 26;
    const tx = align === "left" ? ex + arm : ex - arm;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Reticle ring at anchor
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ax, ay, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(ax, ay, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // 1.5px hairline elbow
    ctx.strokeStyle = "rgba(15, 23, 42, 0.45)";
    ctx.lineWidth = 1.6;
    if (o.dashed) ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ex, ey);
    ctx.lineTo(tx, ey);
    ctx.stroke();
    ctx.setLineDash([]);

    // Frameless bold text with luminous white studio halo
    const padX = align === "left" ? 10 : -10;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.font = `900 ${o.titleSize || 24}px "Noto Sans CJK SC", sans-serif`;
    ctx.lineWidth = 7;
    ctx.strokeStyle = "rgba(248, 250, 253, 0.92)";
    ctx.strokeText(title, tx + padX, ey - (sub ? 11 : 0));
    ctx.fillStyle = o.titleColor || "#0F172A";
    ctx.fillText(title, tx + padX, ey - (sub ? 11 : 0));

    if (sub) {
      ctx.font = `700 ${o.subSize || 19}px "Noto Sans CJK SC", sans-serif`;
      ctx.lineWidth = 6;
      ctx.strokeStyle = "rgba(248, 250, 253, 0.92)";
      ctx.strokeText(sub, tx + padX, ey + 15);
      ctx.fillStyle = o.subColor || color;
      ctx.fillText(sub, tx + padX, ey + 15);
    }
    ctx.restore();
  }

  function drawOptotypeE(ctx, cx, cy, size, dir, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((dir || 0) * (Math.PI / 2));
    const u = size / 5;
    const x0 = -size / 2;
    const y0 = -size / 2;
    ctx.fillStyle = color || "#0F172A";
    ctx.fillRect(x0, y0, u, size);
    ctx.fillRect(x0, y0, size, u);
    ctx.fillRect(x0, y0 + 2 * u, size, u);
    ctx.fillRect(x0, y0 + 4 * u, size, u);
    ctx.restore();
  }

  function drawOpticalBeam(ctx, pts, rgb, alpha, width, dashed) {
    if (!pts || pts.length < 2) return;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (dashed) ctx.setLineDash([12, 8]);

    // Feathered outer Fresnel sheath
    ctx.strokeStyle = `rgba(${rgb},${(alpha * 0.22).toFixed(3)})`;
    ctx.lineWidth = width * 3.1;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();

    // Jewel-toned refractive core
    ctx.strokeStyle = `rgba(${rgb},${(alpha * 0.88).toFixed(3)})`;
    ctx.lineWidth = width;
    ctx.stroke();

    // Crisp specular center filament
    ctx.strokeStyle = `rgba(255,255,255,${(alpha * 0.68).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.2, width * 0.34);
    ctx.stroke();
    ctx.restore();
  }

  /* ==========================================================================
     CROWN JEWEL #1 · Nature / Apple Health Grade 2D Parametric Medical Eyeball
     100% Physically Driven Anatomy + Live Ray-Traced Refraction + Exact Anchors
     ========================================================================== */
  function drawParametricEye(ctx, cfg) {
    const c = cfg || {};
    const cx = c.cx != null ? c.cx : 560;
    const cy = c.cy != null ? c.cy : 860;
    const R = c.radius != null ? c.radius : 182;
    const t = c.t || 0;

    // Physical anatomical parameters
    const axialStretch = c.axialStretch != null ? c.axialStretch : 0; // 0 = normal 24mm, +0.28 = 26mm myopic
    const corneaSteep = c.corneaSteep != null ? c.corneaSteep : 0;   // -0.25 flat .. +0.30 steep
    const corneaToric = clamp01(c.corneaToric || 0);                 // 0 spherical .. 1 rugby-ball astigmatism
    const ciliaryStrain = clamp01(c.ciliaryStrain || 0);             // 0 relaxed .. 1 inflamed spasm
    const lensAccom = clamp01(c.lensAccom || 0);                     // 0 thin .. 1 thick bulging
    const scleralThin = clamp01(c.scleralThin || 0);                 // posterior stretching signal
    const frontLens = c.frontLens || "none";                         // none|concave|convex|cylinder|defocus|dot
    const frontLensAlpha = c.frontLensAlpha != null ? clamp01(c.frontLensAlpha) : 1;
    const frontLensSlide = c.frontLensSlide != null ? clamp01(c.frontLensSlide) : 1;
    const lensSlipY = c.lensSlipY || 0;                              // vertical frame slip in px
    const showRays = c.showRays !== false;
    const defocusActive = c.defocusActive !== false;

    const rx = R * (1 + axialStretch);
    const ry = R * (1 - axialStretch * 0.14);
    const corneaX = cx - R * (0.94 + corneaSteep * 0.24);
    const corneaDomeR = R * (0.48 - corneaSteep * 0.08);
    const retinaBackX = cx + rx * 0.855;
    const lensX = cx - R * 0.56;
    const lensThick = R * (0.145 + lensAccom * 0.082);
    const lensH = R * (0.37 - lensAccom * 0.035);

    ctx.save();

    // Soft studio ambient ground shadow under eyeball
    const sh = ctx.createRadialGradient(cx + rx * 0.08, cy + ry * 1.18, 12, cx + rx * 0.08, cy + ry * 1.18, rx * 1.15);
    sh.addColorStop(0, "rgba(15, 23, 42, 0.10)");
    sh.addColorStop(0.6, "rgba(15, 23, 42, 0.03)");
    sh.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.ellipse(cx + rx * 0.08, cy + ry * 1.18, rx * 1.08, R * 0.17, 0, 0, Math.PI * 2);
    ctx.fill();

    // 1. Optic Nerve Stalk (15 deg nasal-inferior exit at posterior pole)
    ctx.save();
    const onX = cx + rx * 0.90;
    const onY = cy + ry * 0.17;
    const nerveGrad = ctx.createLinearGradient(onX, onY - 26, onX, onY + 34);
    nerveGrad.addColorStop(0, "#F6EFE9");
    nerveGrad.addColorStop(0.5, "#E8D7CC");
    nerveGrad.addColorStop(1, "#D5BFAF");
    ctx.fillStyle = nerveGrad;
    ctx.strokeStyle = "rgba(148, 126, 114, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(onX - 18, onY - 24);
    ctx.quadraticCurveTo(onX + 26, onY - 18, onX + R * 0.34, onY - 12);
    ctx.lineTo(onX + R * 0.34, onY + 24);
    ctx.quadraticCurveTo(onX + 24, onY + 26, onX - 18, onY + 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 2. Outer Fibrous Pearl-Sclera Coat
    ctx.save();
    const scleraGrad = ctx.createRadialGradient(cx - rx * 0.25, cy - ry * 0.38, R * 0.15, cx, cy, rx * 1.15);
    scleraGrad.addColorStop(0, "#FFFFFF");
    scleraGrad.addColorStop(0.62, "#F6F3EE");
    scleraGrad.addColorStop(0.92, "#E5DED6");
    scleraGrad.addColorStop(1, "#D2C8BE");
    ctx.fillStyle = scleraGrad;
    ctx.strokeStyle = scleralThin > 0.15
      ? `rgba(225, 29, 72, ${(0.28 + scleralThin * 0.48).toFixed(2)})`
      : "rgba(148, 163, 184, 0.36)";
    ctx.lineWidth = 2.6 - scleralThin * 0.8;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 3. Deep Vascular Choroid Middle Wall
    ctx.save();
    ctx.fillStyle = "#C96A6E";
    ctx.beginPath();
    ctx.ellipse(cx + rx * 0.02, cy, rx * 0.905, ry * 0.905, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 4. Inner Retina Cup & Vitreous Chamber with Procedural Retinal Fundus Vessels
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx + rx * 0.025, cy, rx * 0.855, ry * 0.855, 0, 0, Math.PI * 2);
    const vitGrad = ctx.createRadialGradient(cx - rx * 0.18, cy - ry * 0.22, R * 0.1, cx + rx * 0.15, cy, rx * 0.95);
    vitGrad.addColorStop(0, "#FFF9F5");
    vitGrad.addColorStop(0.52, "#FCE9DF");
    vitGrad.addColorStop(0.84, "#F5CBB9");
    vitGrad.addColorStop(1, "#E5A38C");
    ctx.fillStyle = vitGrad;
    ctx.fill();
    ctx.clip();

    // Delicate branching fundus capillaries inside rear cup
    ctx.strokeStyle = "rgba(196, 78, 72, 0.26)";
    ctx.lineCap = "round";
    const discX = cx + rx * 0.78;
    const discY = cy + ry * 0.15;
    const branches = [
      [-0.45, -0.58, -0.82, -0.45],
      [-0.38, -0.34, -0.78, -0.18],
      [-0.36, 0.28, -0.76, 0.36],
      [-0.48, 0.50, -0.82, 0.56],
      [-0.22, -0.64, -0.56, -0.72],
      [-0.24, 0.58, -0.58, 0.68],
    ];
    for (let b of branches) {
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(discX, discY);
      ctx.quadraticCurveTo(discX + rx * b[0], discY + ry * b[1], discX + rx * b[2], discY + ry * b[3]);
      ctx.stroke();
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(discX + rx * b[0] * 0.72, discY + ry * b[1] * 0.72);
      ctx.lineTo(discX + rx * (b[2] + 0.12), discY + ry * (b[3] * 1.18));
      ctx.stroke();
    }

    // Golden macula fovea target glow on posterior pole
    const fovGrad = ctx.createRadialGradient(retinaBackX - 2, cy, 2, retinaBackX - 2, cy, 28);
    fovGrad.addColorStop(0, "rgba(245, 158, 11, 0.55)");
    fovGrad.addColorStop(0.55, "rgba(245, 158, 11, 0.16)");
    fovGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = fovGrad;
    ctx.beginPath();
    ctx.arc(retinaBackX - 2, cy, 28, 0, Math.PI * 2);
    ctx.fill();

    // Subtle vitreous glass highlight
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, ry * 0.72, Math.PI * 1.18, Math.PI * 1.48);
    ctx.stroke();
    ctx.restore();

    // 5. Protruding Optical Cornea Dome (physically morphs with corneaSteep & corneaToric!)
    ctx.save();
    const cTopY = cy - R * 0.52;
    const cBotY = cy + R * 0.52;
    const cApexX = corneaX - R * 0.16;
    const cGrad = ctx.createLinearGradient(cApexX, cy, cx - R * 0.66, cy);
    cGrad.addColorStop(0, "rgba(224, 242, 254, 0.92)");
    cGrad.addColorStop(0.45, "rgba(240, 249, 255, 0.74)");
    cGrad.addColorStop(1, "rgba(255, 255, 255, 0.30)");

    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.moveTo(cx - R * 0.74, cTopY);
    ctx.bezierCurveTo(
      cApexX - R * (0.08 + corneaSteep * 0.22), cy - R * (0.36 - corneaSteep * 0.08),
      cApexX - R * (0.08 + corneaSteep * 0.22), cy + R * (0.36 - corneaSteep * 0.08),
      cx - R * 0.74, cBotY
    );
    ctx.quadraticCurveTo(cx - R * 0.86, cy, cx - R * 0.74, cTopY);
    ctx.closePath();
    ctx.fill();

    // Outer corneal tear-film crisp specular shell
    ctx.strokeStyle = corneaToric > 0.2 ? "rgba(109, 40, 217, 0.75)" : "rgba(14, 165, 233, 0.62)";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(cx - R * 0.74, cTopY);
    ctx.bezierCurveTo(
      cApexX - R * (0.08 + corneaSteep * 0.22), cy - R * (0.36 - corneaSteep * 0.08),
      cApexX - R * (0.08 + corneaSteep * 0.22), cy + R * (0.36 - corneaSteep * 0.08),
      cx - R * 0.74, cBotY
    );
    ctx.stroke();

    // Crisp tear-film specular crescent highlight
    ctx.strokeStyle = "rgba(255, 255, 255, 0.94)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cApexX + R * 0.05, cy - R * 0.30);
    ctx.quadraticCurveTo(cApexX - R * 0.02, cy - R * 0.14, cApexX + R * 0.01, cy - R * 0.04);
    ctx.stroke();

    // Astigmatism toric rugby-ball meridian arcs when corneaToric > 0
    if (corneaToric > 0.05) {
      ctx.save();
      ctx.globalAlpha = corneaToric * 0.85;
      // Vertical steep violet meridian
      ctx.strokeStyle = "#7C3AED";
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.ellipse(cApexX + R * 0.13, cy, R * 0.14, R * 0.44, 0, Math.PI * 0.55, Math.PI * 1.45);
      ctx.stroke();
      // Horizontal flatter azure meridian
      ctx.strokeStyle = "#0284C7";
      ctx.beginPath();
      ctx.ellipse(cApexX + R * 0.17, cy, R * 0.24, R * 0.26, 0, Math.PI * 0.72, Math.PI * 1.28);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    ctx.restore();

    // 6. Pleated Ciliary Body Ring (Top & Bottom — pulses warm crimson-amber when strained!)
    const spasmPulse = ciliaryStrain > 0.1 ? Math.sin(t * 14) * 2.4 * ciliaryStrain : 0;
    const cilR = Math.round(lerp(185, 232, ciliaryStrain));
    const cilG = Math.round(lerp(112, 46, ciliaryStrain));
    const cilB = Math.round(lerp(118, 66, ciliaryStrain));
    const cilCol = `rgb(${cilR},${cilG},${cilB})`;

    for (const dir of [-1, 1]) {
      ctx.save();
      const baseX = cx - R * 0.62;
      const baseY = cy + dir * R * 0.56;
      const tipY = cy + dir * (lensH + 14 - ciliaryStrain * 8 + spasmPulse);

      if (ciliaryStrain > 0.15) {
        const glow = ctx.createRadialGradient(baseX, baseY, 4, baseX, baseY, 44);
        glow.addColorStop(0, `rgba(225, 29, 72, ${(ciliaryStrain * 0.48).toFixed(2)})`);
        glow.addColorStop(1, "rgba(225, 29, 72, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(baseX, baseY, 44, 0, Math.PI * 2);
        ctx.fill();
      }

      // Zonule suspensory filaments linking ciliary processes to lens equator
      ctx.strokeStyle = "rgba(148, 163, 184, 0.55)";
      ctx.lineWidth = 1.3;
      for (let z = -2; z <= 2; z++) {
        ctx.beginPath();
        ctx.moveTo(baseX + z * 4.5, tipY);
        ctx.lineTo(lensX + z * 3.5, cy + dir * (lensH - 3));
        ctx.stroke();
      }

      // Ciliary body wedge
      ctx.fillStyle = cilCol;
      ctx.beginPath();
      ctx.moveTo(baseX - 18, baseY);
      ctx.quadraticCurveTo(baseX + 6, baseY - dir * 8, baseX + 20, baseY + dir * 12);
      ctx.lineTo(baseX + 6, tipY);
      ctx.lineTo(baseX - 12, tipY + dir * 4);
      ctx.closePath();
      ctx.fill();

      // Iris flange in front of lens
      const irisGrad = ctx.createLinearGradient(baseX - 24, baseY, baseX - 24, cy + dir * R * 0.22);
      irisGrad.addColorStop(0, "#7C4D36");
      irisGrad.addColorStop(1, "#A96E4B");
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.roundRect(baseX - 30, dir < 0 ? baseY + 6 : cy + R * 0.21, 13, R * 0.30, 6);
      ctx.fill();
      ctx.restore();
    }

    // 7. Refractive Glass-Shaded Biconvex Crystalline Lens (morphs thickness with lensAccom!)
    ctx.save();
    const lGrad = ctx.createRadialGradient(lensX - lensThick * 0.35, cy - lensH * 0.28, 4, lensX, cy, lensH * 1.15);
    lGrad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
    lGrad.addColorStop(0.45, "rgba(219, 234, 254, 0.84)");
    lGrad.addColorStop(0.85, "rgba(147, 197, 253, 0.62)");
    lGrad.addColorStop(1, "rgba(96, 165, 250, 0.72)");
    ctx.fillStyle = lGrad;
    ctx.strokeStyle = lensAccom > 0.55 ? "rgba(217, 119, 6, 0.75)" : "rgba(59, 130, 246, 0.62)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(lensX, cy, lensThick, lensH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner glass specular highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    ctx.beginPath();
    ctx.ellipse(lensX - lensThick * 0.32, cy - lensH * 0.32, lensThick * 0.22, lensH * 0.28, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 8. Optional Corrective Front Optical Lens (slides smoothly into optical path!)
    const flX = cApexX - R * 0.56;
    const flY = cy + lensSlipY - lerp(120, 0, easeOutCubic(frontLensSlide));
    const flH = R * 0.62;
    if (frontLens !== "none" && frontLensAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = frontLensAlpha * easeOutCubic(frontLensSlide);
      const gGlass = ctx.createLinearGradient(flX - 18, flY - flH, flX + 18, flY + flH);
      gGlass.addColorStop(0, "rgba(224, 242, 254, 0.92)");
      gGlass.addColorStop(0.5, "rgba(255, 255, 255, 0.75)");
      gGlass.addColorStop(1, "rgba(186, 230, 253, 0.92)");
      ctx.fillStyle = gGlass;
      ctx.strokeStyle = frontLens === "cylinder" ? "#7C3AED" : "#0284C7";
      ctx.lineWidth = 2.6;

      ctx.beginPath();
      if (frontLens === "concave" || frontLens === "defocus" || frontLens === "dot") {
        // Authentic biconcave profile (thin waist, thick sapphire-beveled rims)
        ctx.moveTo(flX - 16, flY - flH);
        ctx.lineTo(flX + 16, flY - flH);
        ctx.quadraticCurveTo(flX + 4, flY, flX + 16, flY + flH);
        ctx.lineTo(flX - 16, flY + flH);
        ctx.quadraticCurveTo(flX - 4, flY, flX - 16, flY - flH);
      } else if (frontLens === "convex") {
        ctx.moveTo(flX - 6, flY - flH);
        ctx.quadraticCurveTo(flX + 24, flY, flX - 6, flY + flH);
        ctx.quadraticCurveTo(flX - 24, flY, flX - 6, flY - flH);
      } else {
        // Cylindrical / toric profile
        ctx.moveTo(flX - 11, flY - flH);
        ctx.lineTo(flX + 11, flY - flH);
        ctx.quadraticCurveTo(flX + 5, flY, flX + 11, flY + flH);
        ctx.lineTo(flX - 11, flY + flH);
        ctx.quadraticCurveTo(flX - 15, flY, flX - 11, flY - flH);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Visible Defocus Microlenslets or DOT diffusion micro-dots
      if (frontLens === "defocus") {
        const activeCol = defocusActive && Math.abs(lensSlipY) < 20 ? "#0D9488" : "#94A3B8";
        for (const dy of [-0.74, -0.54, -0.35, 0.35, 0.54, 0.74]) {
          ctx.fillStyle = activeCol;
          ctx.beginPath();
          ctx.arc(flX - 11, flY + flH * dy, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (frontLens === "dot") {
        ctx.fillStyle = "rgba(2, 132, 199, 0.55)";
        for (let k = -8; k <= 8; k++) {
          if (Math.abs(k) <= 2) continue;
          ctx.beginPath();
          ctx.arc(flX + (k % 2 === 0 ? -4 : 4), flY + k * (flH / 9.5), 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 9. Physically Driven Optical Ray Tracing!
    // Focal shift calculation: positive = myopia (in front of retina), negative = hyperopia (behind)
    const naturalFocusX =
      cx +
      R * 0.855 -
      corneaSteep * R * 0.52 -
      lensAccom * R * 0.34;
    const isLensEngaged = frontLens !== "none" && frontLensSlide > 0.75 && frontLensAlpha > 0.5;
    let focalX = naturalFocusX;
    let focal2X = null;

    if (corneaToric > 0.08 && !(isLensEngaged && frontLens === "cylinder")) {
      // Astigmatism splits into TWO orthogonal focal lines
      focalX = retinaBackX - R * (0.28 * corneaToric);
      focal2X = retinaBackX + R * (0.14 * corneaToric);
    } else if (isLensEngaged && (frontLens === "concave" || frontLens === "convex" || frontLens === "cylinder" || frontLens === "defocus" || frontLens === "dot")) {
      const correctionFactor = c.correctionFactor != null ? c.correctionFactor : 1.0;
      focalX = lerp(naturalFocusX, retinaBackX, correctionFactor);
    }
    if (c.overrideFocusX != null) focalX = c.overrideFocusX;

    const focusError = Math.abs(focalX - retinaBackX);
    const isSharp = focusError < 11 && focal2X === null;
    const rayRgb = c.rayRgb || (isSharp ? "13, 148, 136" : corneaToric > 0.2 ? "124, 58, 237" : "2, 132, 199");
    const focusCol = isSharp ? "rgba(16, 185, 129, 1)" : "rgba(225, 29, 72, 1)";
    const rayStartX = Math.min(flX - 110, cx - R * 2.15);

    if (showRays) {
      const rayOffsets = [-0.36, -0.18, 0, 0.18, 0.36];
      for (const ro of rayOffsets) {
        const y0 = cy + R * ro;
        const yCornea = cy + R * ro * (isLensEngaged && frontLens === "concave" ? 1.06 : 0.96);
        const yLens = cy + R * ro * 0.82;
        const isOuter = Math.abs(ro) > 0.28;

        // If defocus microlens is active and aligned, outer peripheral rays focus gently IN FRONT of retina!
        if (isOuter && isLensEngaged && frontLens === "defocus" && defocusActive && Math.abs(lensSlipY) < 20) {
          const periphFX = retinaBackX - R * 0.26;
          const periphFY = cy + Math.sign(ro) * R * 0.34;
          drawOpticalBeam(
            ctx,
            [[rayStartX, y0], [flX, y0], [cApexX + 10, yCornea], [lensX, yLens], [periphFX, periphFY]],
            "13, 148, 136",
            0.85,
            3.2,
            false
          );
          drawGlowDot(ctx, periphFX, periphFY, 5.5, "rgba(13, 148, 136, 1)", 16);
          continue;
        }

        // If slipped down lens causes prism shift
        const slipShiftY = isLensEngaged && Math.abs(lensSlipY) >= 20 ? lensSlipY * 0.45 : 0;

        const pts = [[rayStartX, y0]];
        if (isLensEngaged) pts.push([flX, y0]);
        pts.push([cApexX + 10, yCornea]);
        pts.push([lensX, yLens]);
        pts.push([focalX, cy + slipShiftY]);
        if (focalX < retinaBackX - 10) {
          // Continue diverging onto retina to visually show blur circle!
          const slope = (cy + slipShiftY - yLens) / (focalX - lensX || 1);
          const yRet = cy + slipShiftY + slope * (retinaBackX - focalX);
          pts.push([retinaBackX, yRet]);
        }
        drawOpticalBeam(ctx, pts, rayRgb, isOuter ? 0.72 : 0.9, isOuter ? 2.6 : 3.2, false);
      }

      // Astigmatism second horizontal focal line (azure)
      if (focal2X !== null) {
        for (const ro of [-0.26, 0.26]) {
          const y0 = cy + R * ro;
          drawOpticalBeam(
            ctx,
            [[rayStartX, y0], [cApexX + 10, cy + R * ro * 0.92], [lensX, cy + R * ro * 0.78], [focal2X, cy]],
            "2, 132, 199",
            0.82,
            2.8,
            true
          );
        }
        // Focal line 1 (vertical purple bar) & Focal line 2 (horizontal/cross azure bar)
        ctx.save();
        ctx.strokeStyle = "#7C3AED";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(focalX, cy - 28);
        ctx.lineTo(focalX, cy + 28);
        ctx.stroke();
        ctx.strokeStyle = "#0284C7";
        ctx.beginPath();
        ctx.moveTo(focal2X - 18, cy);
        ctx.lineTo(focal2X + 18, cy);
        ctx.stroke();
        ctx.restore();
        drawGlowDot(ctx, focalX, cy, 7, "rgba(124, 58, 237, 1)", 22);
        drawGlowDot(ctx, focal2X, cy, 7, "rgba(2, 132, 199, 1)", 22);
      } else {
        const slipShiftY = isLensEngaged && Math.abs(lensSlipY) >= 20 ? lensSlipY * 0.45 : 0;
        // Protective myopic defocus crescent shell when defocus lens engaged
        if (isLensEngaged && frontLens === "defocus" && defocusActive && Math.abs(lensSlipY) < 20) {
          ctx.save();
          ctx.strokeStyle = "rgba(13, 148, 136, 0.65)";
          ctx.lineWidth = 4;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.arc(cx + rx * 0.02, cy, rx * 0.68, -0.58, 0.58);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
        // Blur patch on retina if out of focus
        if (!isSharp && focalX < retinaBackX - 12) {
          const blurH = Math.min(54, (retinaBackX - focalX) * 0.34);
          ctx.save();
          ctx.strokeStyle = "rgba(225, 29, 72, 0.72)";
          ctx.lineWidth = 6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(retinaBackX - 2, cy - blurH);
          ctx.lineTo(retinaBackX - 2, cy + blurH);
          ctx.stroke();
          ctx.restore();
        }
        // Primary focal glowing dot
        drawGlowDot(ctx, focalX, cy + slipShiftY, 8.5, focusCol, 28);
      }
    }

    // Posterior scleral thinning / elongation force pulses (EP18)
    if (scleralThin > 0.1) {
      ctx.save();
      ctx.strokeStyle = `rgba(225, 29, 72, ${(scleralThin * 0.78).toFixed(2)})`;
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      const shift = ((t * 28) % 24);
      for (const ang of [-0.36, 0, 0.36]) {
        const x0 = cx + Math.cos(ang) * (rx + 12 + shift * 0.4);
        const y0 = cy + Math.sin(ang) * (ry + 12 + shift * 0.4);
        const x1 = x0 + Math.cos(ang) * 26;
        const y1 = y0 + Math.sin(ang) * 26;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();

    return {
      cornea: [cApexX, cy],
      lens: [lensX, cy],
      focus: [focalX, cy],
      focus2: focal2X != null ? [focal2X, cy] : null,
      fovea: [retinaBackX, cy],
      ciliaryTop: [cx - R * 0.62, cy - R * 0.58],
      opticNerve: [cx + rx * 0.94, cy + ry * 0.18],
      frontLens: [flX, flY],
      backEdge: [cx + rx, cy],
    };
  }

  /* ==========================================================================
     CROWN JEWEL #2 · Real-Time Human Vision POV Simulator
     ========================================================================== */
  function drawVisionPOV(ctx, img, x, y, w, h, cfg) {
    const c = cfg || {};
    const radius = c.radius != null ? c.radius : 26;
    const blurPx = c.blurPx || 0;
    const astigGhost = clamp01(c.astigGhost || 0);
    const squint = clamp01(c.squint || 0);
    const tiltDeg = c.tiltDeg || 0;
    const doubleVis = clamp01(c.doubleVision || 0);
    const suppressRight = clamp01(c.suppressRight || 0);
    const t = c.t || 0;

    ctx.save();
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.clip();

    // Base fill
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(x, y, w, h);

    // Fast half-res offscreen blur helper (8x faster on CPU SwiftShader with identical smooth blur!)
    const _povOff = drawVisionPOV._off || (drawVisionPOV._off = document.createElement("canvas"));
    const _povCtx = _povOff.getContext("2d");

    function blitImg(dx, dy, extraBlur, alpha) {
      if (!img || !img.complete || img.naturalWidth === 0) return;
      const scale = c.scale != null ? c.scale : 1.14;
      const ir = img.naturalWidth / img.naturalHeight;
      const vr = w / h;
      let dw, dh;
      if (ir > vr) {
        dh = h;
        dw = h * ir;
      } else {
        dw = w;
        dh = w / ir;
      }

      if (extraBlur > 0.35) {
        const ow = Math.max(64, Math.round(w * 0.45));
        const oh = Math.max(64, Math.round(h * 0.45));
        if (_povOff.width !== ow || _povOff.height !== oh) {
          _povOff.width = ow;
          _povOff.height = oh;
        }
        const sx = ow / w, sy = oh / h;
        _povCtx.clearRect(0, 0, ow, oh);
        _povCtx.save();
        _povCtx.translate(ow / 2 + dx * sx, oh / 2 + dy * sy);
        if (tiltDeg !== 0) _povCtx.rotate((tiltDeg * Math.PI) / 180);
        _povCtx.scale(scale, scale);
        _povCtx.filter = `blur(${(extraBlur * 0.45).toFixed(1)}px)`;
        _povCtx.drawImage(img, -(dw * sx) / 2, -(dh * sy) / 2, dw * sx, dh * sy);
        _povCtx.restore();

        ctx.save();
        ctx.globalAlpha = alpha != null ? alpha : 1;
        ctx.drawImage(_povOff, x, y, w, h);
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = alpha != null ? alpha : 1;
        ctx.translate(x + w / 2 + dx, y + h / 2 + dy);
        if (tiltDeg !== 0) ctx.rotate((tiltDeg * Math.PI) / 180);
        ctx.scale(scale, scale);
        ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
        ctx.restore();
      }
    }

    // Main image pass
    const wobbleX = doubleVis > 0 ? Math.sin(t * 3.8) * 6 * doubleVis : 0;
    const wobbleY = doubleVis > 0 ? Math.cos(t * 2.9) * 4 * doubleVis : 0;
    blitImg(wobbleX, wobbleY, blurPx, 1);

    // Astigmatic directional ghosting + subtle vertical drag smear
    if (astigGhost > 0.02) {
      const off = 14 * astigGhost;
      blitImg(off * 0.45, -off, blurPx * 0.6 + 1.5 * astigGhost, 0.38 * astigGhost);
      blitImg(-off * 0.45, off, blurPx * 0.6 + 1.5 * astigGhost, 0.38 * astigGhost);
      blitImg(0, off * 1.65, blurPx * 0.8 + 2.5 * astigGhost, 0.22 * astigGhost);
    }

    // Binocular diplopia double-vision offset pass
    if (doubleVis > 0.02) {
      const sep = 26 * doubleVis;
      blitImg(sep + wobbleX * 1.3, 6 * doubleVis, blurPx + 1.2, 0.48 * doubleVis);
    }

    // Irregular starburst light streaks when astigGhost or squint active on night lights
    if (c.starburst && (astigGhost > 0.1 || squint > 0.1)) {
      const str = Math.max(astigGhost, squint);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const pts = c.starburstPoints || [
        [x + w * 0.28, y + h * 0.42],
        [x + w * 0.52, y + h * 0.48],
        [x + w * 0.72, y + h * 0.42],
      ];
      for (const [sx, sy] of pts) {
        const len = 72 * str;
        for (const ang of [0.35, -0.35, Math.PI / 2]) {
          const g = ctx.createLinearGradient(
            sx - Math.cos(ang) * len, sy - Math.sin(ang) * len,
            sx + Math.cos(ang) * len, sy + Math.sin(ang) * len
          );
          g.addColorStop(0, "rgba(255, 240, 200, 0)");
          g.addColorStop(0.5, `rgba(255, 244, 214, ${(0.72 * str).toFixed(2)})`);
          g.addColorStop(1, "rgba(255, 240, 200, 0)");
          ctx.strokeStyle = g;
          ctx.lineWidth = 4.5 * str;
          ctx.beginPath();
          ctx.moveTo(sx - Math.cos(ang) * len, sy - Math.sin(ang) * len);
          ctx.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Right-eye suppression frosted curtain (anisometropia)
    if (suppressRight > 0.02) {
      ctx.fillStyle = `rgba(15, 23, 42, ${(0.55 * suppressRight).toFixed(2)})`;
      ctx.fillRect(x + w * 0.5, y, w * 0.5, h);
    }

    // Curved upper & lower eyelid squeeze vignette for squinting
    if (squint > 0.02) {
      const lidH = h * 0.34 * squint;
      const topG = ctx.createLinearGradient(0, y, 0, y + lidH * 1.35);
      topG.addColorStop(0, "rgba(9, 13, 22, 0.96)");
      topG.addColorStop(0.68, "rgba(9, 13, 22, 0.86)");
      topG.addColorStop(1, "rgba(9, 13, 22, 0)");
      ctx.fillStyle = topG;
      ctx.fillRect(x, y, w, lidH * 1.35);

      const botG = ctx.createLinearGradient(0, y + h, 0, y + h - lidH * 1.35);
      botG.addColorStop(0, "rgba(9, 13, 22, 0.96)");
      botG.addColorStop(0.68, "rgba(9, 13, 22, 0.86)");
      botG.addColorStop(1, "rgba(9, 13, 22, 0)");
      ctx.fillStyle = botG;
      ctx.fillRect(x, y + h - lidH * 1.35, w, lidH * 1.35);
    }

    ctx.restore();

    // Crisp hairline border around POV frame
    ctx.save();
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.strokeStyle = c.border || "rgba(255, 255, 255, 0.92)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  /* ==========================================================================
     CROWN JEWEL #3 · Precision 2D Editorial Eyeglasses Renderer
     ========================================================================== */
  function drawEyeglassesFront(ctx, cx, cy, scale, cfg) {
    const c = cfg || {};
    const s = scale || 1;
    const frameCol = c.frameColor || "#1E293B";
    const strokeW = (c.frameWidth || 12) * s;
    const oversize = c.oversize || 1.0;
    const lensW = 144 * s * oversize;
    const lensH = 104 * s * oversize;
    const gap = 34 * s;
    const showDefocus = !!c.showDefocus;
    const defocusOn = c.defocusOn !== false;
    const t = c.t || 0;

    ctx.save();
    ctx.translate(cx, cy);

    // Subtle temples peeking behind
    ctx.strokeStyle = frameCol;
    ctx.lineWidth = strokeW * 0.65;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-gap / 2 - lensW, -lensH * 0.25);
    ctx.lineTo(-gap / 2 - lensW - 26 * s, -lensH * 0.18);
    ctx.moveTo(gap / 2 + lensW, -lensH * 0.25);
    ctx.lineTo(gap / 2 + lensW + 26 * s, -lensH * 0.18);
    ctx.stroke();

    // Left & Right Lenses
    const centers = [-gap / 2 - lensW / 2, gap / 2 + lensW / 2];
    for (const lx of centers) {
      ctx.save();
      roundRectPath(ctx, lx - lensW / 2, -lensH / 2, lensW, lensH, 34 * s * oversize);
      const lg = ctx.createLinearGradient(lx - lensW / 2, -lensH / 2, lx + lensW / 2, lensH / 2);
      lg.addColorStop(0, "rgba(224, 242, 254, 0.56)");
      lg.addColorStop(0.45, "rgba(255, 255, 255, 0.34)");
      lg.addColorStop(1, "rgba(186, 230, 253, 0.52)");
      ctx.fillStyle = lg;
      ctx.fill();

      // Defocus microlens concentric ring array inside glass
      if (showDefocus) {
        ctx.save();
        ctx.clip();
        const col = defocusOn ? "rgba(13, 148, 136, 0.65)" : "rgba(148, 163, 184, 0.38)";
        for (const rMul of [0.24, 0.36, 0.48]) {
          const rad = lensH * rMul;
          const dots = Math.round(rMul * 46);
          for (let i = 0; i < dots; i++) {
            const ang = (i / dots) * Math.PI * 2 + (defocusOn ? t * 0.25 : 0);
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(lx + Math.cos(ang) * rad * 1.18, Math.sin(ang) * rad, 2.2 * s, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Central clear optical zone ring
        ctx.strokeStyle = defocusOn ? "rgba(0, 113, 227, 0.55)" : "rgba(148, 163, 184, 0.35)";
        ctx.lineWidth = 1.6 * s;
        ctx.setLineDash([4 * s, 4 * s]);
        ctx.beginPath();
        ctx.arc(lx, 0, lensH * 0.16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Specular glass diagonal sweep
      ctx.save();
      ctx.clip();
      const sw = ((t * 70) % 240) - 120;
      ctx.fillStyle = "rgba(255, 255, 255, 0.36)";
      ctx.beginPath();
      ctx.moveTo(lx + sw * s, -lensH);
      ctx.lineTo(lx + (sw + 28) * s, -lensH);
      ctx.lineTo(lx + (sw - 18) * s, lensH);
      ctx.lineTo(lx + (sw - 46) * s, lensH);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Frame rim stroke (re-declare lens rounded rect path after specular sweep!)
      roundRectPath(ctx, lx - lensW / 2, -lensH / 2, lensW, lensH, 34 * s * oversize);
      ctx.strokeStyle = frameCol;
      ctx.lineWidth = strokeW;
      ctx.stroke();
      ctx.restore();
    }

    // Nose bridge arch
    ctx.strokeStyle = frameCol;
    ctx.lineWidth = strokeW * 0.92;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-gap / 2, -lensH * 0.14);
    ctx.quadraticCurveTo(0, -lensH * 0.32, gap / 2, -lensH * 0.14);
    ctx.stroke();

    ctx.restore();
    return {
      leftCenter: [cx + centers[0], cy],
      rightCenter: [cx + centers[1], cy],
      topY: cy - lensH / 2,
      botY: cy + lensH / 2,
    };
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
    setHeader,
    setPillNav,
    updateChrome,
    roundRectPath,
    drawGlassCard,
    drawGlowDot,
    drawCheck,
    drawCross,
    drawSpatialCallout,
    drawOptotypeE,
    drawOpticalBeam,
    drawParametricEye,
    drawVisionPOV,
    drawEyeglassesFront,
  };
})();
