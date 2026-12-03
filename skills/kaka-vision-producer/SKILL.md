---
name: kaka-vision-producer
description: End-to-end production workflow for 卡卡老师《视光小课堂》 1080x1920 30fps editorial medical short videos (Kaka Vision Video Kit v7.0 Luminous Apple Studio × Editorial 3D). Use when creating, updating, or auditing new episodes (EP27+).
---

# Kaka Vision Video Producer (v7.0 Luminous Apple Studio × Editorial 3D)

Standard operating workflow for producing 1080×1920 @ 30fps vertical optometry science short videos in `kaka-vision-video-kit` using **high-density cohesive Pixar / Octane 3D AI illustrations (zero AI video unless explicitly enabled) + vibrant sunlit multi-color Apple mesh gradients + Liquid Glass / Bento floating UI (`src/v7_kit/`) + live HTML5 Canvas optical FX + always-on half-body lip-synced Teacher Kaka & grounded sunlit studio outro**.

## 0. v7.0 Mandatory Visual Upgrades (Supersedes v5/v6 Flat Cards)
- **Use `src/v7_kit/v7_base.css` + `src/v7_kit/v7_engine.js`**:
  - **High-Vibrancy Color Harmonies**: Every episode picks a joyful, energetic sunlit mesh palette (`cobalt-coral`, `coral-sky`, `emerald-sun`, `violet-aqua`, `amber-cobalt`, `sapphire-berry`) with vivid jewel-toned gradient text accents — NEVER flat dull hospital gray or washed-out beige.
  - **Refined Apple Liquid Glass UI (ZERO Old/Tacky Popups)**: NEVER use thick 4px colored top borders (`accentTop`), NEVER use pink/red flat bordered alert strips, NEVER use clunky `×`/`✓` rectangle badges. Use translucent layered Liquid Glass squircles (`border-radius: 28px`, subtle inner specular rim + soft tinted glow), 3D-lit gradient orb medallions (`.v7-orb-icon`), saturated Apple Keynote gradient hero banners (`.v7-hero-banner`), and VisionOS floating corner pills (`.v7-float-chip`).
  - **Maximum Cohesive AI 3D Image Density**: Generate a bespoke 4:3 Pixar/Octane sunlit 3D studio illustration for EVERY visual beat (1 fresh image every 8–12s, zero text/letters/icons inside generated images) displayed prominently inside `#v7-art-frame` with 2.5D Ken Burns camera motion + live Canvas optical FX (`V7.FX.*`). Keep AI video disabled unless explicitly requested.
  - **Target Short-Video Length**: Unless the user supplies a long detailed handbook script, keep original episodes crisp at **~50–78 seconds** (5 visual beats + grounded outro).

## 1. Locked Voice & Audio Baseline (方案 01 · 活力眼科小姐姐)

- **Engine**: `edge` (`src/synthesize_voice.py`)
- **Voice**: `zh-CN-XiaoyiNeural`
- **Default Parameters**: `rate="+8%"`, `pitch="-4Hz"`, `-16 LUFS` loudness normalization, 24kHz mono WAV master.
- **BGM & SFX (`src/audio_mix_v2.py`)**: Warm felt-pad + glass-marimba + soft groove pulse (boosted ~2.2× so clearly audible and musical beneath speech, with smooth ducking `0.40`/`0.74`) plus bespoke procedural SFX (`impact`, `whoosh`, `ping`, `pop`, `chime`, `alert`, `shield`, `anchor`, `chain_1..5`).
- **Dynamic Rhythm Overrides**:
  - Fast causal chains / enumerations: progressively step `rate` from `+12%` up to `+20%` with tight `post_pause: 0.08`.
  - Memory anchor keywords (e.g., `"光学降噪"`, `"视功能"`): slow down (`rate: "-6%"`, `pitch: "-5Hz"`), paired with `sfx: "anchor"`.
- **Mandatory Pronunciation Audit**:
  Always listen to the synthesized voiceover before final rendering and use `tts_text` (separate from on-screen `subtitle`) to fix polyphones and acronyms:
  - `少长` / `别再长了` (meaning "grow") -> write `少涨` / `别再涨了` in `tts_text` so TTS reads `zhǎng` instead of `cháng`.
  - English trial acronyms (`CYPRESS`, `CATHAY`) -> use Title Case (`Cypress`, `Cathay`) in `tts_text`; `DOT 0.2` -> `D O T 零点二`; `"3.0"字样` -> `三点零字样`.
  - `ON/OFF` -> write `ON OFF` with spaces.
  - Always terminate every `tts_text` with Chinese punctuation (`，`, `。`, `？`, `！`) to prevent Edge TTS truncation.

## 2. Visual & Motion Design System (v5.0 Pixar / Apple Health 3D Art + 2.5D Cinema)

- **Canvas**: `1080 × 1920`, `30 fps`, deterministic `window.renderFrame(state)` inside `episodes/<ep_dir>/scene.html`.
- **Why 3D Art Stills + 2.5D Motion + Live Optical Canvas FX (Plan A+ Primary Standard)**:
  - Hand-coded Three.js primitive geometries (`TorusGeometry`/`SphereGeometry`/`CylinderGeometry`) look crude/plastic for real eyeglasses, eyeballs, brains, and architectural scenes, and run slowly on CPU SwiftShader.
  - **Plan A+ (Primary Daily/Weekly Standard — see `docs/PRODUCTION_ROADMAP.md`)**: Generate **high-density, vivid 9:16 Apple Health / Cinema 4D Octane / Pixar 3D hero artworks** per story beat (target **1 fresh bespoke visual every 8–15s**, typically 6–9 artworks per 90–120s episode — never let a single static visual linger across unrelated points!). Animate them with smooth 2.5D Ken Burns camera push-ins, multi-layer foreground/subject/background depth parallax where appropriate, cinematic depth rack-focus, specular light sweeps, and **millimeter-calibrated live HTML5 Canvas optical beams, reticles, depth-shift ghost overlays, and flowing neural photons**!
  - **Plan B (Optional Hero Shot Upgrade)**: For 1–2 hero narrative shots on flagship episodes, animate the Plan A+ starting artwork via Google Gemini API `veo-3.1-generate-001` (`aspect_ratio="9:16"`, Image-to-Video), pre-extract to 30fps JPEG sequence via FFmpeg into `.cache/`, and step deterministically inside `window.renderFrame(state)` underneath crisp Canvas FX & Teacher Kaka (see `docs/PRODUCTION_ROADMAP.md`).
  - **Plan C (Deferred Long-Term Backlog)**: Permanent Blender core optometry `.blend`/`.glb` prop library (eyeball, crystalline lens, defocus/DOT glasses, axial/curvature visualizers) — deferred until later scaling.
  - **SwiftShader Canvas Rule**: Always call `fxCtx.clearRect(0, 0, 1080, 1920)` AND explicitly set `fxCanvas.style.opacity = hasCanvasFx ? "1" : "0"` on non-FX scenes so headless Chromium never displays stale canvas tiles.
- **Bright, Fresh, Energetic Sunlit Palettes Only**:
  - **NEVER** use dark/navy backgrounds and **NEVER** use dull muddy gray (`#ECEFEB`).
  - Use luminous sunlit sky-white (`#edf8fe`), pale mint (`#def3ee`), warm honey-oak & morning sunlight cream, paired with crisp editorial charcoal (`#0f172a`), Optical Sky Blue (`#0ea5e9` / `#0284c7`), Fresh Teal (`#0d9488`), and Alert Coral Rose (`#f43f5e` / `#e11d48`).
- **Zero-Occlusion & Tall-Phone Safe Zones**:
  - Left/Right margins strictly `>= 92px` (protects 20:9 tall phones from horizontal edge cropping).
  - Top Masthead at `top: 154px`; bottom caption & Teacher Kaka dock cleanly above Douyin bottom title (`Y <= 1615px`).
  - **NEVER** cover central 3D hero models with floating annotation cards; stage models asymmetrically (e.g., left-staged 3D sculpture + right-column frosted glass annotations with hairline leader dots) and measure exact pixel coordinates before placing any reticle or beam.
- **Teacher Kaka Choreography & Grounded Perspective**:
  - **Opening & Summary scenes**: Half-body lip-synced Teacher Kaka (`right: 86px; top: 1244px; width: 392px;` with soft bottom mask fade) + frosted editorial caption on the left.
  - **Full-Bleed Visual / Science Demo scenes**: Compact **192px Animated-Mouth Circular Teacher Kaka Dock** (`right: 92px; top: 1412px;`) using per-pose `POSE_MOUTH_RIG` offsets so her smiling face & 30fps lip-synced mouth stay pixel-locked dead-center across pose changes, accented with live audio-reactive equalizer bars (`卡卡讲解中`) and a soft voice-pulse halo.
  - **Full-Body Standing Outro**: NEVER float full-body Teacher Kaka in mid-air against a wall! Measure the background's actual floor/baseboard Y coordinate (e.g., `Y = 1450px` on `bg_minimalist_vision_loft.jpg`), plant her sneakers solidly on the wood floor plane (`Y ≈ 1560px`), render realistic **dual-layer floor contact + directional window-light cast shadows** beneath her shoes, and anchor standing sway at `transform-origin: 50% 98%`.
- **Fresh Per-Episode Backgrounds**: Never recycle old clinic backgrounds for new episodes; generate fresh sunlit architectural scenes matched to the episode's theme.
- **0.0px Mouth Rig**: Never manually overlay mouths in HTML/CSS; `src/web_render_v2.py` pre-bakes 0.0px offscreen-calibrated sprites (`682×1024`) from `POSE_MOUTH_RIG` into `.cache/kaka_sprites_v2/`.

## 3. Production & Quality Gate Commands

```bash
# Step 1: Synthesize voiceover & exact timeline
.venv/bin/python -m src.synthesize_voice \
  --script episodes/<ep_dir>/script.json \
  --out-dir audio/<prefix>

# Step 2: Render all key beats + contact sheet (MANDATORY FULL-RES VISUAL AUDIT)
.venv/bin/python -m src.web_render_v2 \
  --scene episodes/<ep_dir>/scene.html \
  --audio-dir audio/<prefix> \
  --prefix <prefix> \
  --out-dir output/<prefix> \
  --keyframes

# Step 3: Full 30fps 4-worker render + zero-NAL-error check + <20MB pure HTML export
.venv/bin/python -m src.web_render_v2 \
  --scene episodes/<ep_dir>/scene.html \
  --audio-dir audio/<prefix> \
  --prefix <prefix> \
  --out-dir output/<prefix> \
  --title "<Episode Page Title>" \
  --fps 30 \
  --workers 4
```

## 4. Delivery Rules & Mandatory Pre-Delivery Checklist

- **ZERO Large Files or Releases on GitHub**: NEVER upload `.mp4` or Pure HTML Releases to GitHub! GitHub (`wenjinliuu/kaka-vision-video-kit` `main`) stores ONLY lightweight source code, scripts, `scene.html`, and compressed episode hero JPGs.
- **Direct Google Drive Delivery via `rclone`**: Upload finished MP4 & Pure HTML directly to `gdrive:kaka-vision-video-kit/episodes_1080p_mp4/` (`rclone copyto ...`), and move superseded Drive versions to Trash via `rclone deletefile` (Google Drive backend defaults to `--drive-use-trash=true`).
- **Checklist**:
  - [ ] Audio audited by ear: zero polyphone errors, zero truncated segments, smooth BGM ducking, tasteful SFX.
  - [ ] Every keyframe visually audited at full 1080×1920 resolution: zero text clipping, zero card/subject overlap, zero stale canvas artifacts, grounded outro stance.
  - [ ] `ffmpeg -v error -i <mp4> -f null -` passes with zero errors.
  - [ ] Pure video HTML exported under 20 MB for one-tap mobile/browser playback.
  - [ ] Clean code committed & pushed to GitHub `main` (ZERO Releases); finished `.mp4` + `.html` verified in Google Drive `episodes_1080p_mp4/`.
