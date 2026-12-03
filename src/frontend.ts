/**
 * LumiOS '06 — Lumiverse Spindle Frontend
 *
 * - Launches straight from your Chat Composer bar (`registerInputBarAction`) — ZERO sidebar tabs!
 * - Optional draggable floating mini-pill (Off by default, toggleable in Control Panel)
 * - Authentic 2006 Windows XP Luna desktop shell with:
 *     1. 🌐 MySpace '06 (Profile, Online Now! badge, Profile Song, Top Friends, Bulletins & Interactive Wall)
 *     2. 💬 AIM / MSN Messenger (Casual 2006 IM + Away Message + Working "Nudge!" screen-shake)
 *     3. 📝 Notepad (Per-chat scratchpad)
 *     4. ⚙️ Control Panel (Connection Profile, 2006 Slang toggle, 4 Retro Wallpapers, MySpace Prompt Injection)
 */

const MONITOR_ICON_SVG =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
  '<rect x="2" y="3" width="20" height="14" rx="2"/>' +
  '<line x1="8" y1="21" x2="16" y2="21"/>' +
  '<line x1="12" y1="17" x2="12" y2="21"/>' +
  '</svg>';

type AppId = 'desktop' | 'myspace' | 'messenger' | 'notepad' | 'control';
type WallpaperId = 'bliss' | 'midnight' | 'pink06' | 'matrix';

const STYLE_CSS = `
/* ---------- Optional Floating Mini-Pill ---------- */
#rpc06_pill {
  position: fixed !important;
  z-index: 3540 !important;
  display: inline-flex !important;
  align-items: center !important;
  gap: 5px !important;
  height: 26px !important;
  padding: 0 9px 0 7px !important;
  border-radius: 6px !important;
  background: linear-gradient(180deg, #3b82f6 0%, #1d4ed8 55%, #1e40af 100%) !important;
  border: 1px solid #93c5fd !important;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.4) !important;
  color: #fff !important;
  font-family: Tahoma, Verdana, "Segoe UI", sans-serif !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.5) !important;
  cursor: pointer !important;
  user-select: none !important;
  -webkit-user-select: none !important;
  touch-action: none !important;
}
#rpc06_pill[hidden] { display: none !important; }

/* ---------- Fullscreen CRT Monitor Overlay ---------- */
#rpc06_overlay {
  position: fixed !important;
  inset: 0 !important;
  z-index: 41200 !important;
  background: rgba(5, 8, 16, 0.78) !important;
  backdrop-filter: blur(8px) !important;
  -webkit-backdrop-filter: blur(8px) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 14px !important;
  box-sizing: border-box !important;
  font-family: Tahoma, Verdana, Arial, sans-serif !important;
  opacity: 0 !important;
  pointer-events: none !important;
  transition: opacity 0.2s ease !important;
}
#rpc06_overlay.open {
  opacity: 1 !important;
  pointer-events: auto !important;
}
#rpc06_overlay *, #rpc06_overlay *::before, #rpc06_overlay *::after {
  box-sizing: border-box !important;
  margin: 0;
  padding: 0;
}

#rpc06_overlay .pc-shell {
  width: 100% !important;
  max-width: 520px !important;
  height: 88dvh !important;
  max-height: 760px !important;
  display: flex !important;
  flex-direction: column !important;
  border-radius: 12px !important;
  overflow: hidden !important;
  border: 2px solid #0b3c9e !important;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.78), inset 0 0 0 1px rgba(255, 255, 255, 0.25) !important;
  transform: translateY(16px) scale(0.98) !important;
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1) !important;
}
#rpc06_overlay.open .pc-shell {
  transform: translateY(0) scale(1) !important;
}
@media (max-width: 600px) {
  #rpc06_overlay { padding: 0 !important; align-items: flex-end !important; }
  #rpc06_overlay .pc-shell {
    max-width: 100% !important;
    height: 92dvh !important;
    max-height: 92dvh !important;
    border-radius: 14px 14px 0 0 !important;
    border-bottom: 0 !important;
    padding-bottom: env(safe-area-inset-bottom, 0px) !important;
  }
}

/* Nudge Screen-Shake Animation */
@keyframes pc-nudge-shake {
  0%, 100% { transform: translate(0, 0); }
  15% { transform: translate(-7px, 4px); }
  30% { transform: translate(7px, -4px); }
  45% { transform: translate(-6px, -3px); }
  60% { transform: translate(6px, 3px); }
  75% { transform: translate(-4px, 2px); }
}
#rpc06_overlay .pc-shell.nudged {
  animation: pc-nudge-shake 0.42s ease-in-out !important;
}

/* ---------- 4 Nostalgic 2006 Wallpapers ---------- */
#rpc06_overlay .pc-screen {
  position: relative !important;
  flex: 1 !important;
  min-height: 0 !important;
  overflow: hidden !important;
  display: flex !important;
  flex-direction: column !important;
}
#rpc06_overlay .pc-screen[data-wp="bliss"] {
  background:
    radial-gradient(ellipse 140% 55% at 50% 108%, #4ea832 0%, #3d8c27 42%, transparent 43%),
    radial-gradient(ellipse 90% 45% at 15% 102%, #62bd3e 0%, #489e2e 45%, transparent 46%),
    radial-gradient(circle at 22% 24%, rgba(255, 255, 255, 0.72) 0%, transparent 18%),
    radial-gradient(circle at 74% 18%, rgba(255, 255, 255, 0.65) 0%, transparent 22%),
    linear-gradient(180deg, #2b7de9 0%, #6cb5f5 48%, #b9dcfb 68%, #489e2e 69%) !important;
}
#rpc06_overlay .pc-screen[data-wp="midnight"] {
  background:
    radial-gradient(circle at 80% 18%, rgba(255, 240, 190, 0.25) 0%, transparent 24%),
    linear-gradient(180deg, #0b1530 0%, #152b5c 55%, #1d3b75 100%) !important;
}
#rpc06_overlay .pc-screen[data-wp="pink06"] {
  background:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.14) 0, rgba(255, 255, 255, 0.14) 10px, transparent 10px, transparent 20px),
    linear-gradient(160deg, #ff7eb9 0%, #ff65a3 48%, #c084fc 100%) !important;
}
#rpc06_overlay .pc-screen[data-wp="matrix"] {
  background:
    linear-gradient(rgba(16, 185, 129, 0.1) 1px, transparent 1px),
    linear-gradient(90deg, rgba(16, 185, 129, 0.1) 1px, transparent 1px),
    linear-gradient(180deg, #030b06 0%, #071b10 100%) !important;
  background-size: 20px 20px, 20px 20px, 100% 100% !important;
}

/* Desktop Icons Grid */
#rpc06_overlay .pc-desktop {
  flex: 1 !important;
  padding: 18px 16px !important;
  display: grid !important;
  grid-template-columns: repeat(2, 92px) !important;
  align-content: start !important;
  gap: 16px 12px !important;
}
#rpc06_overlay .pc-icon {
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  gap: 5px !important;
  padding: 8px 4px !important;
  border-radius: 6px !important;
  border: 1px solid transparent !important;
  background: transparent !important;
  color: #fff !important;
  cursor: pointer !important;
  text-align: center !important;
  transition: background 0.14s ease, border-color 0.14s ease !important;
}
#rpc06_overlay .pc-icon:hover, #rpc06_overlay .pc-icon:active {
  background: rgba(11, 97, 255, 0.34) !important;
  border-color: rgba(173, 214, 255, 0.72) !important;
}
#rpc06_overlay .pc-icon-glyph {
  width: 44px !important;
  height: 44px !important;
  border-radius: 10px !important;
  display: grid !important;
  place-items: center !important;
  font-size: 24px !important;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(220, 232, 248, 0.88)) !important;
  border: 1px solid rgba(0, 0, 0, 0.25) !important;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.38) !important;
}
#rpc06_overlay .pc-icon-lbl {
  font-size: 11px !important;
  font-weight: 700 !important;
  line-height: 1.2 !important;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.92), 0 0 6px rgba(0, 0, 0, 0.8) !important;
}

/* Sticky Note on Desktop */
#rpc06_overlay .pc-sticky {
  position: absolute !important;
  right: 14px !important;
  top: 18px !important;
  width: 158px !important;
  background: #fef08a !important;
  color: #3f3412 !important;
  padding: 10px 11px !important;
  border: 1px solid #d4b830 !important;
  box-shadow: 2px 4px 12px rgba(0, 0, 0, 0.35) !important;
  font-size: 11px !important;
  line-height: 1.35 !important;
  transform: rotate(1.5deg) !important;
}
#rpc06_overlay .pc-sticky b {
  display: block !important;
  font-size: 10.5px !important;
  margin-bottom: 4px !important;
  border-bottom: 1px dashed rgba(0, 0, 0, 0.2) !important;
  padding-bottom: 2px !important;
}

/* ---------- Classic XP Luna Application Window ---------- */
#rpc06_overlay .pc-win {
  position: absolute !important;
  inset: 6px !important;
  display: flex !important;
  flex-direction: column !important;
  border-radius: 8px 8px 4px 4px !important;
  border: 2px solid #0054e3 !important;
  background: #ece9d8 !important;
  color: #111 !important;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.55) !important;
  overflow: hidden !important;
  z-index: 5 !important;
}
#rpc06_overlay .pc-win-bar {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
  padding: 5px 8px !important;
  background: linear-gradient(180deg, #0997ff 0%, #0053ee 14%, #0050ee 84%, #06f 100%) !important;
  color: #fff !important;
  flex: none !important;
}
#rpc06_overlay .pc-win-title {
  display: flex !important;
  align-items: center !important;
  gap: 6px !important;
  font-size: 12px !important;
  font-weight: 700 !important;
  text-shadow: 1px 1px 1px rgba(0, 0, 0, 0.55) !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}
#rpc06_overlay .pc-win-btns {
  display: flex !important;
  gap: 4px !important;
  flex: none !important;
}
#rpc06_overlay .pc-win-btn {
  width: 21px !important;
  height: 21px !important;
  border-radius: 3px !important;
  border: 1px solid #fff !important;
  background: linear-gradient(180deg, #3c8eff 0%, #1c5ed6 100%) !important;
  color: #fff !important;
  font-size: 11px !important;
  font-weight: 800 !important;
  display: grid !important;
  place-items: center !important;
  cursor: pointer !important;
  line-height: 1 !important;
}
#rpc06_overlay .pc-win-btn.red {
  background: linear-gradient(180deg, #f07b63 0%, #d4371d 100%) !important;
}

#rpc06_overlay .pc-win-body {
  flex: 1 !important;
  min-height: 0 !important;
  overflow-y: auto !important;
  -webkit-overflow-scrolling: touch !important;
  background: #ece9d8 !important;
  color: #111 !important;
}

/* Classic XP Button */
#rpc06_overlay .xp-btn {
  padding: 5px 11px !important;
  border-radius: 3px !important;
  border: 1px solid #003c74 !important;
  background: linear-gradient(180deg, #fff 0%, #ecebe6 55%, #d8d5c9 100%) !important;
  color: #111 !important;
  font-family: Tahoma, Verdana, sans-serif !important;
  font-size: 11.5px !important;
  font-weight: 700 !important;
  cursor: pointer !important;
  box-shadow: inset 0 1px 0 #fff !important;
}
#rpc06_overlay .xp-btn:active:not(:disabled) {
  background: linear-gradient(180deg, #d8d5c9 0%, #ecebe6 100%) !important;
}
#rpc06_overlay .xp-btn:disabled { opacity: 0.5 !important; cursor: wait !important; }
#rpc06_overlay .xp-btn.blue {
  background: linear-gradient(180deg, #3a7be0 0%, #1a54b8 100%) !important;
  color: #fff !important;
  border-color: #0e357d !important;
}

/* ---------- Internet Explorer + Authentic 2006 MySpace ---------- */
#rpc06_overlay .ie-addr {
  display: flex !important;
  align-items: center !important;
  gap: 6px !important;
  padding: 5px 8px !important;
  background: #ece9d8 !important;
  border-bottom: 1px solid #aca899 !important;
  font-size: 11px !important;
}
#rpc06_overlay .ie-url {
  flex: 1 !important;
  background: #fff !important;
  border: 1px solid #7f9db9 !important;
  padding: 3px 6px !important;
  font-size: 11px !important;
  color: #111 !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}
#rpc06_overlay .ms-page {
  background: #e5e5e5 !important;
  min-height: 100% !important;
  font-family: Verdana, Arial, Helvetica, sans-serif !important;
  font-size: 11px !important;
  color: #000 !important;
  padding-bottom: 16px !important;
}
#rpc06_overlay .ms-nav {
  background: #003399 !important;
  color: #fff !important;
  padding: 7px 10px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
}
#rpc06_overlay .ms-logo {
  font-size: 14px !important;
  font-weight: 800 !important;
  letter-spacing: -0.02em !important;
}
#rpc06_overlay .ms-logo span {
  font-weight: 400 !important;
  font-size: 10px !important;
  opacity: 0.85 !important;
  margin-left: 4px !important;
}
#rpc06_overlay .ms-subnav {
  background: #6698cb !important;
  color: #fff !important;
  padding: 4px 10px !important;
  font-size: 10px !important;
  display: flex !important;
  gap: 10px !important;
  flex-wrap: wrap !important;
}
#rpc06_overlay .ms-wrap {
  background: #fff !important;
  margin: 8px !important;
  border: 1px solid #b5b5b5 !important;
  padding: 10px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 10px !important;
}
#rpc06_overlay .ms-hero {
  display: flex !important;
  gap: 10px !important;
  align-items: flex-start !important;
}
#rpc06_overlay .ms-pic {
  width: 88px !important;
  height: 108px !important;
  min-width: 88px !important;
  max-width: 88px !important;
  object-fit: cover !important;
  object-position: center 15% !important;
  border: 1px solid #003399 !important;
  background: #dbeafe !important;
  display: block !important;
}
#rpc06_overlay .ms-pic-ph {
  display: grid !important;
  place-items: center !important;
  font-size: 28px !important;
  font-weight: 800 !important;
  color: #003399 !important;
}
#rpc06_overlay .ms-info {
  flex: 1 !important;
  min-width: 0 !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 4px !important;
}
#rpc06_overlay .ms-name {
  font-size: 15px !important;
  font-weight: 800 !important;
  color: #000 !important;
}
#rpc06_overlay .ms-online {
  display: inline-flex !important;
  align-items: center !important;
  gap: 4px !important;
  font-size: 10px !important;
  font-weight: 800 !important;
  color: #15803d !important;
  background: #dcfce7 !important;
  border: 1px solid #86efac !important;
  padding: 1px 6px !important;
  width: fit-content !important;
}
#rpc06_overlay .ms-online i {
  width: 6px !important;
  height: 6px !important;
  border-radius: 50% !important;
  background: #22c55e !important;
  display: inline-block !important;
}
#rpc06_overlay .ms-status {
  font-style: italic !important;
  color: #333 !important;
  line-height: 1.35 !important;
}
#rpc06_overlay .ms-mood {
  font-size: 11px !important;
  color: #222 !important;
}
#rpc06_overlay .ms-mood b { color: #003399 !important; }

/* Retro Profile Song Player */
#rpc06_overlay .ms-player {
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  padding: 6px 8px !important;
  background: linear-gradient(180deg, #3f3f46 0%, #18181b 100%) !important;
  border: 1px solid #000 !important;
  border-radius: 4px !important;
  color: #bef264 !important;
  font-family: "Courier New", monospace !important;
  font-size: 11px !important;
}
#rpc06_overlay .ms-play-dot {
  width: 22px !important;
  height: 22px !important;
  border-radius: 3px !important;
  background: linear-gradient(180deg, #d4d4d8, #71717a) !important;
  color: #111 !important;
  display: grid !important;
  place-items: center !important;
  font-size: 10px !important;
  font-weight: 800 !important;
  flex: none !important;
}
#rpc06_overlay .ms-song-txt {
  flex: 1 !important;
  min-width: 0 !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}

/* MySpace Classic Orange / Blue Boxes */
#rpc06_overlay .ms-box {
  border: 1px solid #6698cb !important;
  background: #fff !important;
}
#rpc06_overlay .ms-box.orange {
  border-color: #ffcc99 !important;
}
#rpc06_overlay .ms-box-head {
  background: #6698cb !important;
  color: #fff !important;
  font-weight: 800 !important;
  font-size: 11px !important;
  padding: 4px 8px !important;
  display: flex !important;
  justify-content: space-between !important;
  align-items: center !important;
}
#rpc06_overlay .ms-box.orange .ms-box-head {
  background: #ffcc99 !important;
  color: #ff6600 !important;
}
#rpc06_overlay .ms-box-body {
  padding: 8px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 8px !important;
  line-height: 1.45 !important;
}

/* Top Friends Grid */
#rpc06_overlay .ms-friends {
  display: grid !important;
  grid-template-columns: repeat(4, 1fr) !important;
  gap: 6px !important;
}
#rpc06_overlay .ms-friend {
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  gap: 3px !important;
  text-align: center !important;
}
#rpc06_overlay .ms-friend img,
#rpc06_overlay .ms-friend .ms-fr-ph {
  width: 52px !important;
  height: 52px !important;
  min-width: 52px !important;
  max-width: 52px !important;
  object-fit: cover !important;
  object-position: center 15% !important;
  border: 1px solid #003399 !important;
  background: #e0ecff !important;
  display: block !important;
}
#rpc06_overlay .ms-friend .ms-fr-ph {
  display: grid !important;
  place-items: center !important;
  font-weight: 800 !important;
  color: #003399 !important;
}
#rpc06_overlay .ms-friend span {
  font-size: 10px !important;
  font-weight: 700 !important;
  color: #003399 !important;
  max-width: 64px !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}

/* Bulletins & Wall Comments */
#rpc06_overlay .ms-bul {
  padding: 6px 8px !important;
  background: #f8fafc !important;
  border-left: 3px solid #ff6600 !important;
}
#rpc06_overlay .ms-bul-subj {
  font-weight: 800 !important;
  color: #003399 !important;
  margin-bottom: 2px !important;
}
#rpc06_overlay .ms-bul-date {
  font-size: 9.5px !important;
  color: #666 !important;
  margin-bottom: 4px !important;
}
#rpc06_overlay .ms-comment {
  display: grid !important;
  grid-template-columns: 76px 1fr !important;
  gap: 8px !important;
  border: 1px solid #b1d0f0 !important;
  background: #d5e8fb !important;
  padding: 6px !important;
}
#rpc06_overlay .ms-comment-who {
  font-weight: 800 !important;
  color: #003399 !important;
  font-size: 10.5px !important;
  word-break: break-word !important;
}
#rpc06_overlay .ms-comment-body {
  background: #f5faff !important;
  padding: 6px !important;
  border: 1px solid #c5def7 !important;
  line-height: 1.4 !important;
}
#rpc06_overlay .ms-comment-ts {
  font-size: 9.5px !important;
  color: #666 !important;
  margin-bottom: 3px !important;
}
#rpc06_overlay .ms-post-row {
  display: flex !important;
  gap: 6px !important;
}
#rpc06_overlay .ms-input {
  flex: 1 !important;
  padding: 6px 8px !important;
  border: 1px solid #7f9db9 !important;
  background: #fff !important;
  color: #111 !important;
  font-family: Verdana, sans-serif !important;
  font-size: 11px !important;
}

/* ---------- AIM / MSN Messenger App ---------- */
#rpc06_overlay .im-wrap {
  display: flex !important;
  flex-direction: column !important;
  height: 100% !important;
  background: #eef3fa !important;
}
#rpc06_overlay .im-away {
  padding: 7px 10px !important;
  background: #fff9db !important;
  border-bottom: 1px solid #e6d38a !important;
  font-size: 11px !important;
  color: #5c4b14 !important;
}
#rpc06_overlay .im-log {
  flex: 1 !important;
  overflow-y: auto !important;
  padding: 10px !important;
  background: #fff !important;
  border-bottom: 1px solid #b8c9e0 !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 7px !important;
  font-size: 12px !important;
}
#rpc06_overlay .im-line { line-height: 1.4 !important; }
#rpc06_overlay .im-sender { font-weight: 800 !important; margin-right: 4px !important; }
#rpc06_overlay .im-sender.u { color: #b91c1c !important; }
#rpc06_overlay .im-sender.c { color: #1d4ed8 !important; }
#rpc06_overlay .im-nudge-line {
  font-style: italic !important;
  color: #d97706 !important;
  font-weight: 700 !important;
}
#rpc06_overlay .im-bar {
  padding: 8px !important;
  display: flex !important;
  gap: 6px !important;
  background: #ece9d8 !important;
}

/* ---------- Notepad App ---------- */
#rpc06_overlay .np-wrap {
  display: flex !important;
  flex-direction: column !important;
  height: 100% !important;
}
#rpc06_overlay .np-menu {
  display: flex !important;
  justify-content: space-between !important;
  align-items: center !important;
  padding: 4px 8px !important;
  background: #ece9d8 !important;
  border-bottom: 1px solid #aca899 !important;
  font-size: 11px !important;
}
#rpc06_overlay .np-area {
  flex: 1 !important;
  width: 100% !important;
  border: 0 !important;
  outline: none !important;
  resize: none !important;
  padding: 10px !important;
  background: #fff !important;
  color: #111 !important;
  font-family: "Courier New", Courier, monospace !important;
  font-size: 12.5px !important;
  line-height: 1.45 !important;
}

/* ---------- Control Panel App ---------- */
#rpc06_overlay .cp-wrap {
  padding: 12px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 12px !important;
  font-size: 11.5px !important;
}
#rpc06_overlay .cp-group {
  background: #fff !important;
  border: 1px solid #b5b2a4 !important;
  border-radius: 4px !important;
  padding: 10px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 8px !important;
}
#rpc06_overlay .cp-title {
  font-weight: 800 !important;
  font-size: 11.5px !important;
  color: #003399 !important;
  border-bottom: 1px solid #e5e5e5 !important;
  padding-bottom: 4px !important;
}
#rpc06_overlay .cp-select {
  width: 100% !important;
  padding: 5px 6px !important;
  border: 1px solid #7f9db9 !important;
  background: #fff !important;
  color: #111 !important;
  font-size: 11.5px !important;
}
#rpc06_overlay .cp-row {
  display: flex !important;
  gap: 6px !important;
  flex-wrap: wrap !important;
}
#rpc06_overlay .cp-err {
  padding: 8px 10px !important;
  background: #fee2e2 !important;
  border: 1px solid #ef4444 !important;
  color: #991b1b !important;
  font-size: 11px !important;
}

/* ---------- XP Taskbar & Start Menu ---------- */
#rpc06_overlay .pc-taskbar {
  height: 36px !important;
  flex: none !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  background: linear-gradient(180deg, #3168d5 0%, #245edb 12%, #1941a5 100%) !important;
  border-top: 1px solid #5ea0ff !important;
  padding-right: 10px !important;
  color: #fff !important;
  position: relative !important;
  z-index: 10 !important;
}
#rpc06_overlay .pc-start {
  height: 100% !important;
  padding: 0 14px 0 10px !important;
  border: 0 !important;
  border-radius: 0 12px 12px 0 !important;
  background: linear-gradient(180deg, #52b747 0%, #3a9630 50%, #2b7b23 100%) !important;
  color: #fff !important;
  font-family: Tahoma, sans-serif !important;
  font-size: 13px !important;
  font-weight: 800 !important;
  font-style: italic !important;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5) !important;
  cursor: pointer !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 2px 0 6px rgba(0, 0, 0, 0.3) !important;
  display: flex !important;
  align-items: center !important;
  gap: 5px !important;
}
#rpc06_overlay .pc-task-mid {
  flex: 1 !important;
  display: flex !important;
  align-items: center !important;
  gap: 5px !important;
  padding: 0 8px !important;
  min-width: 0 !important;
}
#rpc06_overlay .pc-task-item {
  padding: 4px 10px !important;
  border-radius: 3px !important;
  border: 1px solid rgba(255, 255, 255, 0.25) !important;
  background: rgba(255, 255, 255, 0.16) !important;
  color: #fff !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  cursor: pointer !important;
}
#rpc06_overlay .pc-tray {
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  padding-left: 8px !important;
  border-left: 1px solid rgba(255, 255, 255, 0.22) !important;
}
#rpc06_overlay .pc-power {
  background: linear-gradient(180deg, #f07b63 0%, #c9331a 100%) !important;
  border: 1px solid #fff !important;
  color: #fff !important;
  border-radius: 3px !important;
  padding: 2px 7px !important;
  font-size: 10.5px !important;
  font-weight: 800 !important;
  cursor: pointer !important;
}

#rpc06_overlay .pc-start-menu {
  position: absolute !important;
  left: 4px !important;
  bottom: 40px !important;
  width: 210px !important;
  border-radius: 8px 8px 0 0 !important;
  border: 2px solid #0054e3 !important;
  background: #fff !important;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55) !important;
  overflow: hidden !important;
  z-index: 20 !important;
  display: none !important;
}
#rpc06_overlay .pc-start-menu.open { display: block !important; }
#rpc06_overlay .pc-sm-head {
  padding: 9px 10px !important;
  background: linear-gradient(180deg, #245edb, #1941a5) !important;
  color: #fff !important;
  font-weight: 800 !important;
  font-size: 12px !important;
}
#rpc06_overlay .pc-sm-list {
  display: flex !important;
  flex-direction: column !important;
  padding: 4px !important;
}
#rpc06_overlay .pc-sm-item {
  text-align: left !important;
  border: 0 !important;
  background: transparent !important;
  color: #111 !important;
  padding: 7px 8px !important;
  border-radius: 4px !important;
  font-size: 11.5px !important;
  font-weight: 700 !important;
  cursor: pointer !important;
}
#rpc06_overlay .pc-sm-item:hover {
  background: #316ac5 !important;
  color: #fff !important;
}
`;

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c));

function formatClock(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatStamp(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

const POS_KEY = 'rpc06_pill_pos_v1';
const HIDE_KEY = 'rpc06_pill_hidden_v1';

export function setup(ctx: any) {
  document.getElementById('rpc06_styles')?.remove();
  const styleEl = document.createElement('style');
  styleEl.id = 'rpc06_styles';
  styleEl.textContent = STYLE_CSS;
  document.head.appendChild(styleEl);

  let seq = 0;
  const pending = new Map<string, { resolve: (v: any) => void; reject: (e: Error) => void }>();

  const unsubBackend = ctx.onBackendMessage((msg: any) => {
    if (!msg || msg.type !== 'rpc06_res' || !msg.reqId) return;
    const entry = pending.get(msg.reqId);
    if (!entry) return;
    pending.delete(msg.reqId);
    if (msg.ok) entry.resolve(msg.data);
    else entry.reject(new Error(msg.error || 'Request failed'));
  });

  function rpc(type: string, payload: Record<string, unknown> = {}, timeoutMs = 20000): Promise<any> {
    const reqId = `rpc06_${Date.now()}_${++seq}`;
    return new Promise((resolve, reject) => {
      const timer = timeoutMs > 0
        ? setTimeout(() => {
            pending.delete(reqId);
            reject(new Error(`Timeout on ${type}`));
          }, timeoutMs)
        : null;
      pending.set(reqId, {
        resolve: (v) => { if (timer) clearTimeout(timer); resolve(v); },
        reject: (e) => { if (timer) clearTimeout(timer); reject(e); },
      });
      ctx.sendToBackend({ type, reqId, ...payload });
    });
  }

  // ---------- Register Native Composer Action (ZERO Sidebar Tabs!) ----------
  let composerAction: any = null;
  let unsubActionClick: (() => void) | null = null;
  if (typeof ctx.ui?.registerInputBarAction === 'function') {
    composerAction = ctx.ui.registerInputBarAction({
      id: 'lumios_06',
      label: "LumiOS '06 (MySpace PC)",
      iconSvg: MONITOR_ICON_SVG,
      enabled: true,
    });
    const u = composerAction.onClick?.(() => openPC());
    if (typeof u === 'function') unsubActionClick = u;
  }

  // ---------- Optional Floating Mini-Pill (Default Off) ----------
  document.getElementById('rpc06_pill')?.remove();
  const pill = document.createElement('button');
  pill.id = 'rpc06_pill';
  pill.type = 'button';
  pill.title = "Open LumiOS '06";
  pill.innerHTML = `<span>🖥️</span><span>PC '06</span>`;
  let pillHidden = true;
  try { if (localStorage.getItem(HIDE_KEY) === '0') pillHidden = false; } catch {}
  pill.hidden = pillHidden;
  document.body.appendChild(pill);

  let pillPos: { x: number; y: number } | null = null;
  try {
    const raw = localStorage.getItem(POS_KEY);
    if (raw) pillPos = JSON.parse(raw);
  } catch {}

  function placePill() {
    const w = pill.offsetWidth || 78;
    const h = pill.offsetHeight || 26;
    const x = pillPos ? pillPos.x : innerWidth - w - 12;
    const y = pillPos ? pillPos.y : Math.round(innerHeight * 0.7);
    pill.style.left = Math.max(8, Math.min(innerWidth - w - 8, x)) + 'px';
    pill.style.top = Math.max(8, Math.min(innerHeight - h - 8, y)) + 'px';
  }
  placePill();
  const onResize = () => placePill();
  window.addEventListener('resize', onResize);

  let drag: { dx: number; dy: number; x: number; y: number } | null = null;
  let moved = false;
  pill.addEventListener('pointerdown', (e) => {
    drag = { dx: e.clientX - pill.offsetLeft, dy: e.clientY - pill.offsetTop, x: e.clientX, y: e.clientY };
    moved = false;
    pill.setPointerCapture(e.pointerId);
  });
  pill.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) moved = true;
    if (moved) {
      pillPos = { x: e.clientX - drag.dx, y: e.clientY - drag.dy };
      placePill();
    }
  });
  pill.addEventListener('pointerup', () => {
    if (drag && moved && pillPos) {
      try { localStorage.setItem(POS_KEY, JSON.stringify(pillPos)); } catch {}
    }
    drag = null;
  });
  pill.addEventListener('pointercancel', () => { drag = null; });
  pill.addEventListener('click', () => { if (!moved) openPC(); });

  // ---------- App State ----------
  let isOpen = false;
  let activeApp: AppId = 'desktop';
  let startMenuOpen = false;
  let currentChatId: string | null = null;
  let info: any = null;
  let connections: any[] = [];
  let settings = { connectionId: '', slangMode: 'y2k' as 'y2k' | 'natural', wallpaper: 'bliss' as WallpaperId };
  let data: any = {
    profile: { mood: 'contemplative', status: 'online', songTitle: 'Welcome to the Black Parade', songArtist: 'My Chemical Romance', aboutMe: '', awayMsg: 'brb', updatedAt: 0 },
    bulletins: [],
    wall: [],
    im: [],
    notes: '',
    injectEnabled: false,
  };
  let busy = false;
  let errText = '';
  let notesSaveTimer: ReturnType<typeof setTimeout> | null = null;

  // ---------- Persistent Monitor Shell ----------
  document.getElementById('rpc06_overlay')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'rpc06_overlay';
  overlay.innerHTML = `
    <div class="pc-shell" id="pc_shell">
      <div class="pc-screen" id="pc_screen" data-wp="bliss">
        <div class="pc-desktop" id="pc_desktop">
          <button type="button" class="pc-icon" data-open="myspace">
            <span class="pc-icon-glyph">🌐</span>
            <span class="pc-icon-lbl">MySpace '06</span>
          </button>
          <button type="button" class="pc-icon" data-open="messenger">
            <span class="pc-icon-glyph">💬</span>
            <span class="pc-icon-lbl">Messenger</span>
          </button>
          <button type="button" class="pc-icon" data-open="notepad">
            <span class="pc-icon-glyph">📝</span>
            <span class="pc-icon-lbl">Notepad</span>
          </button>
          <button type="button" class="pc-icon" data-open="control">
            <span class="pc-icon-glyph">⚙️</span>
            <span class="pc-icon-lbl">Control Panel</span>
          </button>
        </div>
        <div class="pc-sticky" id="pc_sticky">
          <b>📌 LumiOS '06</b>
          <span id="pc_sticky_txt">Open a chat, then double-check MySpace for new bulletins!</span>
        </div>
        <div id="pc_win_mount"></div>
      </div>

      <div class="pc-start-menu" id="pc_start_menu">
        <div class="pc-sm-head" id="pc_sm_head">LumiOS '06 User</div>
        <div class="pc-sm-list">
          <button type="button" class="pc-sm-item" data-open="myspace">🌐 MySpace '06</button>
          <button type="button" class="pc-sm-item" data-open="messenger">💬 AIM / MSN Messenger</button>
          <button type="button" class="pc-sm-item" data-open="notepad">📝 Notepad</button>
          <button type="button" class="pc-sm-item" data-open="control">⚙️ Control Panel</button>
          <button type="button" class="pc-sm-item" data-act="desktop">🖥️ Show Desktop</button>
          <button type="button" class="pc-sm-item" data-act="close" style="color:#b91c1c;">⏻ Shut Down PC</button>
        </div>
      </div>

      <div class="pc-taskbar">
        <button type="button" class="pc-start" data-act="toggleStart"><span>⊞</span><span>start</span></button>
        <div class="pc-task-mid" id="pc_task_mid"></div>
        <div class="pc-tray">
          <span id="pc_clock">${formatClock()}</span>
          <button type="button" class="pc-power" data-act="close" title="Close PC">✕</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const shellEl = overlay.querySelector('#pc_shell') as HTMLElement;
  const screenEl = overlay.querySelector('#pc_screen') as HTMLElement;
  const stickyTxtEl = overlay.querySelector('#pc_sticky_txt') as HTMLElement;
  const winMountEl = overlay.querySelector('#pc_win_mount') as HTMLElement;
  const startMenuEl = overlay.querySelector('#pc_start_menu') as HTMLElement;
  const smHeadEl = overlay.querySelector('#pc_sm_head') as HTMLElement;
  const taskMidEl = overlay.querySelector('#pc_task_mid') as HTMLElement;
  const clockEl = overlay.querySelector('#pc_clock') as HTMLElement;

  const clockTimer = setInterval(() => {
    clockEl.textContent = formatClock();
  }, 15_000);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closePC();
  });
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && isOpen) {
      if (startMenuOpen) { startMenuOpen = false; startMenuEl.classList.remove('open'); }
      else if (activeApp !== 'desktop') { activeApp = 'desktop'; renderWindow(); }
      else closePC();
    }
  };
  window.addEventListener('keydown', onKeyDown);

  function detectChatId(): string | null {
    const m = location.pathname.match(/\/chats?\/([a-zA-Z0-9_-]+)/);
    return m ? m[1] : null;
  }

  function triggerNudgeShake() {
    shellEl.classList.remove('nudged');
    void shellEl.offsetWidth;
    shellEl.classList.add('nudged');
    setTimeout(() => shellEl.classList.remove('nudged'), 460);
  }

  function renderMySpaceHtml(): string {
    const charName = info?.characterName || 'Character';
    const slug = charName.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'profile';
    const p = data.profile || {};
    const picHtml = info?.characterImageId
      ? `<img class="ms-pic" src="/api/v1/images/${encodeURIComponent(info.characterImageId)}" alt="" />`
      : `<div class="ms-pic ms-pic-ph">${esc(charName.slice(0, 1).toUpperCase())}</div>`;

    const friendsHtml = (info?.topFriends || []).length
      ? `<div class="ms-friends">${info.topFriends.map((f: any) => `
          <div class="ms-friend">
            ${f.imageId
              ? `<img src="/api/v1/images/${encodeURIComponent(f.imageId)}" alt="" loading="lazy" />`
              : `<div class="ms-fr-ph">${esc(f.name.slice(0, 1).toUpperCase())}</div>`}
            <span>${esc(f.name)}</span>
          </div>
        `).join('')}</div>`
      : `<div style="color:#666;font-style:italic;">Add more characters to Lumiverse to populate Top Friends!</div>`;

    const bulletinsHtml = (data.bulletins || []).length
      ? data.bulletins.slice(0, 5).map((b: any) => `
          <div class="ms-bul">
            <div class="ms-bul-subj">${esc(b.subject)}</div>
            <div class="ms-bul-date">Posted ${esc(formatStamp(b.createdAt))}</div>
            <div>${esc(b.body)}</div>
          </div>
        `).join('')
      : `<div style="color:#666;font-style:italic;">No bulletins yet. Hit <b>Refresh MySpace</b> above to see what ${esc(charName)} vagueposts after your scene!</div>`;

    const wallHtml = (data.wall || []).length
      ? data.wall.slice(0, 12).map((w: any) => `
          <div class="ms-comment">
            <div class="ms-comment-who">${esc(w.author)}</div>
            <div class="ms-comment-body">
              <div class="ms-comment-ts">${esc(formatStamp(w.createdAt))}</div>
              <div>${esc(w.text)}</div>
            </div>
          </div>
        `).join('')
      : `<div style="color:#666;font-style:italic;">No wall comments yet. Drop a comment below!</div>`;

    return `
      <div class="ie-addr">
        <b>Address</b>
        <div class="ie-url">http://www.myspace.com/${esc(slug)}</div>
        <button type="button" class="xp-btn blue" data-act="syncMySpace" ${busy || !currentChatId ? 'disabled' : ''}>
          ${busy ? 'Loading…' : '↻ Refresh'}
        </button>
      </div>
      <div class="ms-page">
        <div class="ms-nav">
          <div class="ms-logo">MySpace.com<span>a place for friends</span></div>
          <div style="font-size:10px;">${data.injectEnabled ? '📌 RP Sync ON' : 'Private Mode'}</div>
        </div>
        <div class="ms-subnav">
          <span>Home</span><span>Browse</span><span>Bulletins (${(data.bulletins || []).length})</span><span>Friends</span><span>Music</span>
        </div>

        <div class="ms-wrap">
          ${errText ? `<div class="cp-err">${esc(errText)}</div>` : ''}
          ${!currentChatId ? `<div class="cp-err">Open a roleplay chat in Lumiverse to view that character's MySpace page!</div>` : ''}

          <div class="ms-hero">
            ${picHtml}
            <div class="ms-info">
              <div class="ms-name">${esc(charName)}</div>
              <div class="ms-online"><i></i> ONLINE NOW!</div>
              <div class="ms-status">“${esc(p.status || `${charName} is online`)}”</div>
              <div class="ms-mood"><b>Mood:</b> ${esc(p.mood || 'restless')}</div>
              <div style="font-size:10px;color:#555;margin-top:2px;">Last Login: ${p.updatedAt ? esc(formatStamp(p.updatedAt)) : 'Today'}</div>
            </div>
          </div>

          <div class="ms-player">
            <div class="ms-play-dot">▶</div>
            <div class="ms-song-txt">♪ ${esc(p.songTitle || 'Welcome to the Black Parade')} — ${esc(p.songArtist || 'My Chemical Romance')}</div>
          </div>

          ${p.aboutMe ? `
            <div class="ms-box orange">
              <div class="ms-box-head"><span>${esc(charName)}'s Blurbs</span></div>
              <div class="ms-box-body">
                <div><b style="color:#ff6600;">About me:</b><br/>${esc(p.aboutMe)}</div>
              </div>
            </div>
          ` : ''}

          <div class="ms-box orange">
            <div class="ms-box-head">
              <span>${esc(charName)}'s Bulletins</span>
              <span style="font-weight:400;">vagueposts</span>
            </div>
            <div class="ms-box-body">${bulletinsHtml}</div>
          </div>

          <div class="ms-box">
            <div class="ms-box-head">
              <span>${esc(charName)}'s Friend Space</span>
              <span style="font-weight:400;">Top Friends</span>
            </div>
            <div class="ms-box-body">${friendsHtml}</div>
          </div>

          <div class="ms-box orange">
            <div class="ms-box-head">
              <span>${esc(charName)}'s Friends Comments</span>
              <span style="font-weight:400;">${(data.wall || []).length} total</span>
            </div>
            <div class="ms-box-body">
              <div class="ms-post-row">
                <input type="text" class="ms-input" id="ms_wall_input" maxlength="320" placeholder="Leave a comment on ${esc(charName)}'s wall…" ${!currentChatId ? 'disabled' : ''} />
                <button type="button" class="xp-btn blue" data-act="postWall" ${busy || !currentChatId ? 'disabled' : ''}>Post</button>
              </div>
              ${wallHtml}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderMessengerHtml(): string {
    const charName = info?.characterName || 'Character';
    const imLines = (data.im || []).length
      ? data.im.map((m: any) =>
          m.isNudge
            ? `<div class="im-line im-nudge-line">— ${esc(m.sender)} just sent a Nudge! —</div>`
            : `<div class="im-line"><span class="im-sender ${m.isUser ? 'u' : 'c'}">${esc(m.sender)}:</span>${esc(m.text)}</div>`
        ).join('')
      : `<div style="color:#666;font-style:italic;font-size:11.5px;">Start an instant message chat with ${esc(charName)}—or hit <b>Nudge!</b> to shake their screen.</div>`;

    return `
      <div class="im-wrap">
        <div class="im-away">
          <b>Away Message:</b> ${esc(data.profile?.awayMsg || 'brb, don\'t wait up.')}
        </div>
        ${errText ? `<div class="cp-err" style="margin:6px;">${esc(errText)}</div>` : ''}
        <div class="im-log" id="im_log">${imLines}</div>
        <div class="im-bar">
          <input type="text" class="ms-input" id="im_input" maxlength="280" placeholder="Send an IM to ${esc(charName)}…" ${!currentChatId ? 'disabled' : ''} />
          <button type="button" class="xp-btn" data-act="nudge" ${busy || !currentChatId ? 'disabled' : ''} title="Send MSN Nudge!">🔔 Nudge</button>
          <button type="button" class="xp-btn blue" data-act="sendIm" ${busy || !currentChatId ? 'disabled' : ''}>Send</button>
        </div>
      </div>
    `;
  }

  function renderNotepadHtml(): string {
    const charName = info?.characterName || 'scratchpad';
    return `
      <div class="np-wrap">
        <div class="np-menu">
          <span><b>${esc(charName.toLowerCase().replace(/\s+/g, '_'))}_notes.txt</b></span>
          <span id="np_status" style="color:#555;">Auto-saved per chat</span>
        </div>
        <textarea class="np-area" id="np_area" placeholder="Jot down OOC notes, plot ideas, or favorite quotes here…">${esc(data.notes || '')}</textarea>
      </div>
    `;
  }

  function renderControlPanelHtml(): string {
    const connOpts = !connections.length
      ? `<div class="cp-err">No Lumiverse connections found. Add one in Lumiverse Settings → Connections first.</div>`
      : `
        <select class="cp-select" id="cp_conn">
          <option value="" ${!settings.connectionId ? 'selected' : ''}>Active / Default Connection</option>
          ${connections.map((c: any) => {
            const sub = c.provider && c.model ? ` (${c.provider} / ${c.model})` : c.model ? ` (${c.model})` : '';
            return `<option value="${esc(c.id)}" ${settings.connectionId === c.id ? 'selected' : ''}>${esc(c.name + sub)}${c.isDefault ? ' ★' : ''}</option>`;
          }).join('')}
        </select>
      `;

    const wps: Array<{ id: WallpaperId; label: string }> = [
      { id: 'bliss', label: '🌿 Bliss Hill' },
      { id: 'midnight', label: '🌌 XP Midnight' },
      { id: 'pink06', label: '💖 Y2K Pink' },
      { id: 'matrix', label: '🟩 Matrix Grid' },
    ];

    return `
      <div class="cp-wrap">
        <div class="cp-group">
          <div class="cp-title">🌐 Connection Profile (AI Model)</div>
          ${connOpts}
        </div>

        <div class="cp-group">
          <div class="cp-title">💬 2006 Internet Vibe</div>
          <div class="cp-row">
            <button type="button" class="xp-btn ${settings.slangMode === 'y2k' ? 'blue' : ''}" data-slang="y2k">Authentic '06 Slang</button>
            <button type="button" class="xp-btn ${settings.slangMode === 'natural' ? 'blue' : ''}" data-slang="natural">Natural In-Character</button>
          </div>
        </div>

        <div class="cp-group">
          <div class="cp-title">🖼️ Desktop Wallpaper</div>
          <div class="cp-row">
            ${wps.map((w) => `<button type="button" class="xp-btn ${settings.wallpaper === w.id ? 'blue' : ''}" data-wp-pick="${w.id}">${w.label}</button>`).join('')}
          </div>
        </div>

        <div class="cp-group">
          <div class="cp-title">📌 MySpace Prompt Injection (This Chat)</div>
          <div style="color:#444;line-height:1.4;">When ON, the character remembers their latest MySpace bulletin & wall comments if you bring them up in the main RP.</div>
          <div class="cp-row">
            <button type="button" class="xp-btn ${data.injectEnabled ? 'blue' : ''}" data-act="toggleInject" ${!currentChatId ? 'disabled' : ''}>
              ${data.injectEnabled ? 'Injection: ON ✓' : 'Injection: OFF'}
            </button>
            <button type="button" class="xp-btn" data-act="clearIm" ${!currentChatId ? 'disabled' : ''}>Clear IM History</button>
          </div>
        </div>

        <div class="cp-group">
          <div class="cp-title">🖥️ Floating Pill</div>
          <div class="cp-row">
            <button type="button" class="xp-btn ${!pillHidden ? 'blue' : ''}" data-act="togglePill">
              ${pillHidden ? 'Show Floating Pill' : 'Hide Floating Pill'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderWindow() {
    screenEl.dataset.wp = settings.wallpaper;
    smHeadEl.textContent = info?.userName ? `${info.userName}'s PC ('06)` : "LumiOS '06";
    stickyTxtEl.textContent = info?.characterName
      ? `${info.characterName} is online! Check MySpace or send an IM.`
      : 'Open a chat to view their MySpace & Messenger.';

    startMenuEl.classList.toggle('open', startMenuOpen);

    if (activeApp === 'desktop') {
      winMountEl.innerHTML = '';
      taskMidEl.innerHTML = '';
      return;
    }

    const titles: Record<Exclude<AppId, 'desktop'>, string> = {
      myspace: `🌐 MySpace.com — ${info?.characterName || 'Profile'} — Internet Explorer`,
      messenger: `💬 Messenger — ${info?.characterName || 'Buddy'}`,
      notepad: `📝 Notepad`,
      control: `⚙️ Control Panel`,
    };

    const bodyHtml =
      activeApp === 'myspace'
        ? renderMySpaceHtml()
        : activeApp === 'messenger'
          ? renderMessengerHtml()
          : activeApp === 'notepad'
            ? renderNotepadHtml()
            : renderControlPanelHtml();

    winMountEl.innerHTML = `
      <div class="pc-win">
        <div class="pc-win-bar">
          <div class="pc-win-title">${esc(titles[activeApp])}</div>
          <div class="pc-win-btns">
            <button type="button" class="pc-win-btn" data-act="desktop" title="Minimize to Desktop">_</button>
            <button type="button" class="pc-win-btn red" data-act="desktop" title="Close Window">✕</button>
          </div>
        </div>
        <div class="pc-win-body">${bodyHtml}</div>
      </div>
    `;

    const shortLbl: Record<Exclude<AppId, 'desktop'>, string> = {
      myspace: "🌐 MySpace '06",
      messenger: '💬 Messenger',
      notepad: '📝 Notepad',
      control: '⚙️ Control Panel',
    };
    taskMidEl.innerHTML = `<button type="button" class="pc-task-item" data-act="desktop">${shortLbl[activeApp]}</button>`;

    if (activeApp === 'messenger') {
      const log = winMountEl.querySelector('#im_log');
      if (log) log.scrollTop = log.scrollHeight;
    }
  }

  async function loadPC() {
    if (!currentChatId) currentChatId = detectChatId();
    try {
      const res = await rpc('rpc06_load', { chatId: currentChatId || '' }, 15000);
      connections = Array.isArray(res?.connections) ? res.connections : [];
      if (res?.settings) settings = { ...settings, ...res.settings };
      info = res?.info || null;
      if (res?.data) data = res.data;
      errText = '';
    } catch (err: any) {
      errText = err?.message || String(err);
    }
    renderWindow();
  }

  function openPC() {
    isOpen = true;
    startMenuOpen = false;
    overlay.classList.add('open');
    renderWindow();
    void loadPC();
  }

  function closePC() {
    isOpen = false;
    startMenuOpen = false;
    overlay.classList.remove('open');
  }

  // ---------- Event Delegation ----------
  overlay.addEventListener('click', async (e) => {
    const target = e.target as HTMLElement;

    const openBtn = target?.closest?.('[data-open]') as HTMLElement | null;
    if (openBtn) {
      activeApp = openBtn.dataset.open as AppId;
      startMenuOpen = false;
      errText = '';
      renderWindow();
      return;
    }

    const slangBtn = target?.closest?.('[data-slang]') as HTMLElement | null;
    if (slangBtn) {
      const slangMode = slangBtn.dataset.slang === 'natural' ? 'natural' : 'y2k';
      settings.slangMode = slangMode;
      renderWindow();
      await rpc('rpc06_save_settings', { settings: { slangMode } }).catch(() => {});
      return;
    }

    const wpBtn = target?.closest?.('[data-wp-pick]') as HTMLElement | null;
    if (wpBtn) {
      const wallpaper = wpBtn.dataset.wpPick as WallpaperId;
      settings.wallpaper = wallpaper;
      renderWindow();
      await rpc('rpc06_save_settings', { settings: { wallpaper } }).catch(() => {});
      return;
    }

    const actBtn = target?.closest?.('[data-act]') as HTMLElement | null;
    if (!actBtn) return;
    const act = actBtn.dataset.act;

    if (act === 'close') {
      closePC();
    } else if (act === 'desktop') {
      activeApp = 'desktop';
      startMenuOpen = false;
      renderWindow();
    } else if (act === 'toggleStart') {
      startMenuOpen = !startMenuOpen;
      startMenuEl.classList.toggle('open', startMenuOpen);
    } else if (act === 'togglePill') {
      pillHidden = !pillHidden;
      pill.hidden = pillHidden;
      try { localStorage.setItem(HIDE_KEY, pillHidden ? '1' : '0'); } catch {}
      if (!pillHidden) placePill();
      renderWindow();
    } else if (act === 'toggleInject' && currentChatId) {
      data.injectEnabled = !data.injectEnabled;
      renderWindow();
      await rpc('rpc06_set_inject', { chatId: currentChatId, injectEnabled: data.injectEnabled }).catch(() => {});
    } else if (act === 'clearIm' && currentChatId) {
      const res = await rpc('rpc06_clear_im', { chatId: currentChatId }).catch(() => null);
      if (res?.data) data = res.data;
      renderWindow();
    } else if (act === 'syncMySpace' && currentChatId && !busy) {
      busy = true;
      errText = '';
      renderWindow();
      try {
        const res = await rpc('rpc06_myspace_sync', { chatId: currentChatId }, 0);
        if (res?.data) data = res.data;
      } catch (err: any) {
        errText = err?.message || String(err);
      } finally {
        busy = false;
        renderWindow();
      }
    } else if (act === 'postWall' && currentChatId && !busy) {
      const inp = winMountEl.querySelector('#ms_wall_input') as HTMLInputElement | null;
      const text = inp?.value?.trim();
      if (!text) return;
      busy = true;
      errText = '';
      renderWindow();
      try {
        const res = await rpc('rpc06_wall_post', { chatId: currentChatId, text }, 0);
        if (res?.data) data = res.data;
      } catch (err: any) {
        errText = err?.message || String(err);
      } finally {
        busy = false;
        renderWindow();
      }
    } else if ((act === 'sendIm' || act === 'nudge') && currentChatId && !busy) {
      const isNudge = act === 'nudge';
      const inp = winMountEl.querySelector('#im_input') as HTMLInputElement | null;
      const text = isNudge ? '' : inp?.value?.trim() || '';
      if (!isNudge && !text) return;
      if (isNudge) triggerNudgeShake();
      busy = true;
      errText = '';
      renderWindow();
      try {
        const res = await rpc('rpc06_im_send', { chatId: currentChatId, text, isNudge }, 0);
        if (res?.data) data = res.data;
      } catch (err: any) {
        errText = err?.message || String(err);
      } finally {
        busy = false;
        renderWindow();
      }
    }
  });

  overlay.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key !== 'Enter') return;
    const target = e.target as HTMLElement;
    if (target?.id === 'ms_wall_input') {
      e.preventDefault();
      (winMountEl.querySelector('[data-act="postWall"]') as HTMLElement | null)?.click();
    } else if (target?.id === 'im_input') {
      e.preventDefault();
      (winMountEl.querySelector('[data-act="sendIm"]') as HTMLElement | null)?.click();
    }
  });

  overlay.addEventListener('change', (e: Event) => {
    const target = e.target as HTMLElement;
    if (target?.id === 'cp_conn') {
      const connectionId = (target as HTMLSelectElement).value;
      settings.connectionId = connectionId;
      void rpc('rpc06_save_settings', { settings: { connectionId } }).catch(() => {});
    }
  });

  overlay.addEventListener('input', (e: Event) => {
    const target = e.target as HTMLElement;
    if (target?.id === 'np_area' && currentChatId) {
      data.notes = (target as HTMLTextAreaElement).value;
      const st = winMountEl.querySelector('#np_status');
      if (st) st.textContent = 'Saving…';
      if (notesSaveTimer) clearTimeout(notesSaveTimer);
      notesSaveTimer = setTimeout(() => {
        void rpc('rpc06_save_notes', { chatId: currentChatId, notes: data.notes })
          .then(() => {
            const s = winMountEl.querySelector('#np_status');
            if (s) s.textContent = 'Saved ✓';
          })
          .catch(() => {});
      }, 450);
    }
  });

  const unsubs: Array<() => void> = [];
  if (typeof ctx.events?.on === 'function') {
    const u = ctx.events.on('CHAT_SWITCHED', (p: any) => {
      currentChatId = p?.chatId || null;
      errText = '';
      if (currentChatId) void loadPC();
      else { info = null; renderWindow(); }
    });
    if (typeof u === 'function') unsubs.push(u);
  }

  currentChatId = detectChatId();
  if (currentChatId) void loadPC();

  return () => {
    clearInterval(clockTimer);
    if (notesSaveTimer) clearTimeout(notesSaveTimer);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('keydown', onKeyDown);
    unsubBackend?.();
    unsubActionClick?.();
    composerAction?.destroy?.();
    for (const [, entry] of pending) entry.reject(new Error('Extension unloaded'));
    pending.clear();
    pill.remove();
    overlay.remove();
    styleEl.remove();
  };
}
