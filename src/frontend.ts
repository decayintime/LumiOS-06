/**
 * LumiOS '06 (v2.3.2) — Lumiverse Spindle Frontend (Freeze & Performance Fix)
 *
 * - Converts base64 images to lightweight `blob:` URLs in memory so `innerHTML` and CSS
 *   never stall mobile browsers with multi-hundred-KB data URIs
 * - Lazy-loads the character library only when you open Edit Top Friends / Group Room
 * - Deduplicates overlapping `loadPC()` calls and wraps rendering in `try/catch`
 *   so the screen can never freeze or get stuck
 */

const PC_ICON_SVG =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
  '<rect x="2" y="3" width="20" height="14" rx="2"/>' +
  '<line x1="8" y1="21" x2="16" y2="21"/>' +
  '<line x1="12" y1="17" x2="12" y2="21"/>' +
  '</svg>';

const PC_PILL_SVG =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="display:block">' +
  '<rect x="2.5" y="3.5" width="19" height="13" rx="2" fill="rgba(255,255,255,0.16)"/>' +
  '<line x1="8" y1="20.5" x2="16" y2="20.5"/>' +
  '<line x1="12" y1="16.5" x2="12" y2="20.5"/>' +
  '</svg>';

type AppId = 'desktop' | 'myspace' | 'messenger' | 'winamp' | 'eightball' | 'notepad' | 'control';
type MySpaceTab = 'bot' | 'my' | 'inbox' | 'group';
type WallpaperId = 'bliss' | 'midnight' | 'pink06' | 'matrix' | 'custom';
type MySpaceTheme =
  | 'classic' | 'scene' | 'y2k' | 'goth' | 'pastel' | 'cyber' | 'mcbling' | 'grunge' | 'vapor' | 'coquette';
type MySpaceFont = 'verdana' | 'comic' | 'mono' | 'serif' | 'impact';
type MySpaceBorder = 'solid' | 'dashed' | 'dotted' | 'double' | 'groove';

interface TrackItem {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  notes: number[];
  wave: OscillatorType;
  audioUrl?: string;
}

const MS_THEMES: Array<{ id: MySpaceTheme; label: string }> = [
  { id: 'classic', label: 'Classic Blue' },
  { id: 'scene', label: 'Scene / Emo' },
  { id: 'y2k', label: 'Y2K Glitter' },
  { id: 'mcbling', label: 'McBling Pink' },
  { id: 'goth', label: 'Gothic' },
  { id: 'coquette', label: 'Coquette' },
  { id: 'pastel', label: 'Pastel' },
  { id: 'vapor', label: 'Vaporwave' },
  { id: 'grunge', label: 'Grunge' },
  { id: 'cyber', label: 'Cyber' },
];

const MS_FONTS: Array<{ id: MySpaceFont; label: string; stack: string }> = [
  { id: 'verdana', label: 'Verdana', stack: 'Verdana, Tahoma, sans-serif' },
  { id: 'comic', label: 'Comic', stack: '"Comic Sans MS", "Chalkboard SE", cursive' },
  { id: 'mono', label: 'Pixel Mono', stack: '"Courier New", Consolas, monospace' },
  { id: 'serif', label: 'Goth Serif', stack: 'Georgia, "Times New Roman", serif' },
  { id: 'impact', label: 'Bold 06', stack: 'Impact, "Arial Black", sans-serif' },
];

const MS_BORDERS: Array<{ id: MySpaceBorder; label: string }> = [
  { id: 'solid', label: 'Solid' },
  { id: 'dashed', label: 'Dashed' },
  { id: 'dotted', label: 'Dotted' },
  { id: 'double', label: 'Double' },
  { id: 'groove', label: '3D Groove' },
];

const BLINKIES: Array<{ id: string; label: string; bg: string; color: string }> = [
  { id: '2006_vibes', label: '★ 2006 VIBES ★', bg: 'linear-gradient(90deg,#003399,#3b82f6)', color: '#fff' },
  { id: 'music_life', label: '♫ MUSIC = LIFE ♫', bg: 'linear-gradient(90deg,#111,#db2777)', color: '#fbcfe8' },
  { id: 'scene_kid', label: 'xX_RAWWR_Xx', bg: 'linear-gradient(90deg,#18181b,#a855f7)', color: '#e9d5ff' },
  { id: 'heart_u', label: '♥ ADD ME <3 ♥', bg: 'linear-gradient(90deg,#ec4899,#f9a8d4)', color: '#3b0724' },
  { id: 'no_drama', label: '✖ NO DRAMA ✖', bg: 'linear-gradient(90deg,#991b1b,#dc2626)', color: '#fee2e2' },
  { id: 'night_owl', label: '☾ UP ALL NIGHT ☽', bg: 'linear-gradient(90deg,#0f172a,#312e81)', color: '#c7d2fe' },
  { id: 'brb_crying', label: '☂ BRB CRYING ☂', bg: 'linear-gradient(90deg,#334155,#64748b)', color: '#f1f5f9' },
  { id: 'best_friends', label: '★ TOP 8 VIP ★', bg: 'linear-gradient(90deg,#b45309,#f59e0b)', color: '#fffbeb' },
];

const RANDOM_06_FRIENDS = [
  { name: 'Tom', emoji: '👨‍💻' },
  { name: 'xX_Raven_Xx', emoji: '🖤' },
  { name: 'sk8r_kai06', emoji: '🛹' },
  { name: 'glitter.angel', emoji: '✨' },
  { name: 'emo_kid_91', emoji: '🎸' },
  { name: 'cherry.soda', emoji: '🍒' },
  { name: 'DJ_Kuro', emoji: '🎧' },
  { name: 'pixel.bunny', emoji: '🐰' },
];

const DEFAULT_PLAYLIST: TrackItem[] = [
  { id: 't1', title: 'Welcome to the Black Parade', artist: 'My Chemical Romance', bpm: 112, notes: [587.33, 554.37, 493.88, 392.0, 440.0, 493.88, 440.0, 392.0], wave: 'triangle' },
  { id: 't2', title: 'Mr. Brightside', artist: 'The Killers', bpm: 148, notes: [554.37, 554.37, 493.88, 440.0, 369.99, 440.0, 493.88, 440.0], wave: 'sawtooth' },
  { id: 't3', title: 'Decode', artist: 'Paramore', bpm: 120, notes: [329.63, 392.0, 440.0, 493.88, 440.0, 392.0, 369.99, 329.63], wave: 'square' },
  { id: 't4', title: 'Bring Me to Life', artist: 'Evanescence', bpm: 108, notes: [329.63, 392.0, 369.99, 329.63, 293.66, 329.63, 392.0, 493.88], wave: 'sawtooth' },
  { id: 't5', title: 'Toxic', artist: 'Britney Spears', bpm: 142, notes: [523.25, 622.25, 698.46, 622.25, 587.33, 523.25, 493.88, 523.25], wave: 'square' },
  { id: 't6', title: "Sugar, We're Goin Down", artist: 'Fall Out Boy', bpm: 138, notes: [440.0, 440.0, 493.88, 554.37, 587.33, 554.37, 493.88, 440.0], wave: 'triangle' },
];

const EIGHTBALL_ANSWERS = [
  'It is decidedly so ★', 'Ask again after 2 AM.', 'Definitely yes <3',
  'Outlook hazy… check their MySpace.', "Don't count on it lol",
  '100% yes, no cap (2006 ed.)', "They're definitely thinking about u.",
  'Signs point to drama.', 'Very doubtful :/', 'Yes — leave a wall comment!',
];

const STYLE_CSS = `
#rpc06_pill {
  position: fixed !important; z-index: 3540 !important;
  width: 38px !important; height: 38px !important; padding: 0 !important;
  border-radius: 50% !important; display: grid !important; place-items: center !important;
  background: radial-gradient(circle at 30% 25%, #3b82f6 0%, #1d4ed8 65%, #1e3a8a 100%) !important;
  border: 2px solid rgba(255, 255, 255, 0.85) !important;
  box-shadow: 0 5px 14px rgba(0, 0, 0, 0.48) !important;
  cursor: pointer !important; user-select: none !important; -webkit-user-select: none !important;
  touch-action: none !important; transition: transform 0.14s ease !important;
}
#rpc06_pill[hidden] { display: none !important; }
#rpc06_pill:active { transform: scale(0.92) !important; }

#rpc06_toast {
  position: fixed !important; right: 12px !important; bottom: 76px !important; z-index: 41300 !important;
  width: 268px !important; max-width: calc(100vw - 24px) !important;
  border-radius: 8px 8px 4px 4px !important; border: 2px solid #0054e3 !important;
  background: linear-gradient(180deg, #eff6ff 0%, #dbeafe 100%) !important;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.55) !important;
  font-family: Tahoma, Verdana, sans-serif !important; color: #111 !important;
  overflow: hidden !important; cursor: pointer !important;
  opacity: 0 !important; visibility: hidden !important; transform: translate3d(0, 14px, 0) !important;
  pointer-events: none !important;
  transition: opacity 0.18s ease-out, transform 0.18s ease-out, visibility 0s linear 0.18s !important;
}
#rpc06_toast.show {
  opacity: 1 !important; visibility: visible !important; transform: translate3d(0, 0, 0) !important;
  pointer-events: auto !important;
  transition: opacity 0.18s ease-out, transform 0.18s ease-out, visibility 0s linear 0s !important;
}
#rpc06_toast .t-bar { display: flex !important; align-items: center !important; justify-content: space-between !important; padding: 4px 8px !important; background: linear-gradient(180deg, #245edb, #1644a8) !important; color: #fff !important; font-size: 10.5px !important; font-weight: 800 !important; }
#rpc06_toast .t-x { background: transparent !important; border: 0 !important; color: #fff !important; font-weight: 800 !important; cursor: pointer !important; font-size: 12px !important; padding: 0 2px !important; }
#rpc06_toast .t-body { display: flex !important; align-items: center !important; gap: 9px !important; padding: 9px !important; }
#rpc06_toast .t-av { width: 38px !important; height: 38px !important; border-radius: 4px !important; object-fit: cover !important; border: 1.5px solid #2563eb !important; flex: none !important; background: #fff !important; }
#rpc06_toast .t-txt { min-width: 0 !important; flex: 1 !important; }
#rpc06_toast .t-name { font-size: 11.5px !important; font-weight: 800 !important; color: #003399 !important; }
#rpc06_toast .t-msg { font-size: 11px !important; color: #222 !important; line-height: 1.3 !important; display: -webkit-box !important; -webkit-line-clamp: 2 !important; -webkit-box-orient: vertical !important; overflow: hidden !important; margin-top: 2px !important; }
#rpc06_toast .t-cta { font-size: 9.5px !important; color: #2563eb !important; font-weight: 700 !important; margin-top: 3px !important; }

#rpc06_overlay {
  position: fixed !important; inset: 0 !important; z-index: 41200 !important;
  background: rgba(5, 8, 16, 0.78) !important;
  display: flex !important; align-items: center !important; justify-content: center !important;
  padding: 12px !important; box-sizing: border-box !important;
  font-family: Tahoma, Verdana, Arial, sans-serif !important;
  opacity: 0 !important; visibility: hidden !important; pointer-events: none !important;
  transition: opacity 0.16s ease-out, visibility 0s linear 0.16s !important;
}
#rpc06_overlay.open {
  opacity: 1 !important; visibility: visible !important; pointer-events: auto !important;
  transition: opacity 0.16s ease-out, visibility 0s linear 0s !important;
}
#rpc06_overlay *, #rpc06_overlay *::before, #rpc06_overlay *::after { box-sizing: border-box !important; margin: 0; padding: 0; }

#rpc06_overlay .pc-shell {
  width: 100% !important; max-width: 520px !important; height: 89dvh !important; max-height: 760px !important;
  display: flex !important; flex-direction: column !important;
  border-radius: 12px !important; overflow: hidden !important;
  border: 2px solid #0b3c9e !important; box-shadow: 0 18px 46px rgba(0,0,0,0.72) !important;
  transform: translate3d(0, 14px, 0) !important;
  transition: transform 0.18s ease-out !important;
}
#rpc06_overlay.open .pc-shell { transform: translate3d(0, 0, 0) !important; }
#rpc06_overlay .pc-shell.nudge { animation: pc-nudge 0.42s ease !important; }
@keyframes pc-nudge {
  0%,100% { transform: translate3d(0,0,0); }
  15% { transform: translate3d(-9px,-3px,0); }
  30% { transform: translate3d(9px,3px,0); }
  45% { transform: translate3d(-7px,2px,0); }
  60% { transform: translate3d(7px,-2px,0); }
  75% { transform: translate3d(-4px,1px,0); }
}
@media (max-width: 600px) {
  #rpc06_overlay { align-items: flex-end !important; padding: 0 !important; }
  #rpc06_overlay .pc-shell { max-width: 100% !important; height: 92dvh !important; max-height: 92dvh !important; border-radius: 14px 14px 0 0 !important; border-bottom: 0 !important; }
}

#rpc06_overlay .pc-desktop { position: relative !important; flex: 1 !important; min-height: 0 !important; overflow: hidden !important; display: flex !important; flex-direction: column !important; background-size: cover !important; background-position: center !important; }
#rpc06_overlay .pc-desktop[data-wp="bliss"] { background: radial-gradient(ellipse 140% 45% at 50% 102%, #4a9e38 0%, #6abf4b 42%, transparent 43%), radial-gradient(ellipse 90% 35% at 85% 96%, #3f8f2f 0%, #58b03c 48%, transparent 50%), linear-gradient(180deg, #2b7de9 0%, #6cb2f7 48%, #c7e5ff 74%, #6abf4b 75%) !important; }
#rpc06_overlay .pc-desktop[data-wp="midnight"] { background: radial-gradient(circle at 20% 20%, rgba(56,189,248,0.22), transparent 50%), linear-gradient(180deg, #0f1b3d 0%, #1d3a7a 55%, #0c1733 100%) !important; }
#rpc06_overlay .pc-desktop[data-wp="pink06"] { background: radial-gradient(circle at 80% 18%, rgba(255,255,255,0.45), transparent 36%), linear-gradient(160deg, #ff7eb3 0%, #f472b6 45%, #c084fc 100%) !important; }
#rpc06_overlay .pc-desktop[data-wp="matrix"] { background: repeating-linear-gradient(0deg, rgba(34,197,94,0.08) 0 1px, transparent 1px 18px), repeating-linear-gradient(90deg, rgba(34,197,94,0.08) 0 1px, transparent 1px 18px), linear-gradient(180deg, #020c05 0%, #05200d 100%) !important; }

#rpc06_overlay .pc-icons { padding: 14px 12px !important; display: grid !important; grid-template-columns: repeat(3, 86px) !important; gap: 10px 6px !important; align-content: start !important; }
#rpc06_overlay .pc-icon { display: flex !important; flex-direction: column !important; align-items: center !important; gap: 4px !important; padding: 6px 4px !important; border-radius: 6px !important; border: 1px solid transparent !important; background: transparent !important; color: #fff !important; cursor: pointer !important; text-align: center !important; }
#rpc06_overlay .pc-icon:hover { background: rgba(36, 94, 219, 0.45) !important; border-color: rgba(255,255,255,0.5) !important; }
#rpc06_overlay .pc-icon-img { width: 40px !important; height: 40px !important; border-radius: 8px !important; display: grid !important; place-items: center !important; font-size: 21px !important; background: linear-gradient(145deg, rgba(255,255,255,0.32), rgba(0,0,0,0.22)) !important; border: 1px solid rgba(255,255,255,0.42) !important; box-shadow: 0 3px 8px rgba(0,0,0,0.32) !important; }
#rpc06_overlay .pc-icon span { font-size: 10.5px !important; font-weight: 700 !important; line-height: 1.15 !important; text-shadow: 0 1px 3px rgba(0,0,0,0.95) !important; }

#rpc06_overlay .pc-win {
  position: absolute !important; inset: 5px !important; display: flex !important; flex-direction: column !important;
  border-radius: 8px 8px 4px 4px !important; border: 2px solid #0054e3 !important; background: #ece9d8 !important; color: #111 !important;
  box-shadow: 0 8px 22px rgba(0,0,0,0.48) !important; overflow: hidden !important; z-index: 5 !important;
  opacity: 0 !important; visibility: hidden !important; transform: translate3d(0, 10px, 0) !important; pointer-events: none !important;
  transition: opacity 0.15s ease-out, transform 0.16s ease-out, visibility 0s linear 0.16s !important;
}
#rpc06_overlay .pc-win.open {
  opacity: 1 !important; visibility: visible !important; transform: translate3d(0, 0, 0) !important; pointer-events: auto !important;
  transition: opacity 0.15s ease-out, transform 0.16s ease-out, visibility 0s linear 0s !important;
}
#rpc06_overlay .pc-win-bar { display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important; padding: 5px 8px !important; background: linear-gradient(180deg, #0997ff 0%, #0053ee 15%, #0050ee 85%, #06f 100%) !important; color: #fff !important; flex: none !important; }
#rpc06_overlay .pc-win-title { font-size: 11.5px !important; font-weight: 700 !important; text-shadow: 1px 1px 1px rgba(0,0,0,0.5) !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
#rpc06_overlay .pc-win-btns { display: flex !important; gap: 4px !important; flex: none !important; }
#rpc06_overlay .pc-win-btn { width: 21px !important; height: 21px !important; border-radius: 3px !important; border: 1px solid #fff !important; background: linear-gradient(180deg, #3c8eff, #1c5ed6) !important; color: #fff !important; font-size: 11px !important; font-weight: 800 !important; display: grid !important; place-items: center !important; cursor: pointer !important; }
#rpc06_overlay .pc-win-btn.red { background: linear-gradient(180deg, #f07b63, #d4371d) !important; }
#rpc06_overlay .pc-win-body { flex: 1 !important; min-height: 0 !important; overflow-y: auto !important; -webkit-overflow-scrolling: touch !important; background: #ece9d8 !important; color: #111 !important; }

#rpc06_overlay .xp-btn { padding: 4px 10px !important; border-radius: 3px !important; border: 1px solid #003c74 !important; background: linear-gradient(180deg, #ffffff 0%, #e4e2d5 100%) !important; color: #111 !important; font-family: Tahoma, sans-serif !important; font-size: 11px !important; font-weight: 700 !important; cursor: pointer !important; }
#rpc06_overlay .xp-btn:disabled { opacity: 0.45 !important; cursor: default !important; }
#rpc06_overlay .xp-btn.blue { background: linear-gradient(180deg, #3a7be0, #1a54b8) !important; color: #fff !important; border-color: #0e357d !important; }
#rpc06_overlay .xp-btn.pink { background: linear-gradient(180deg, #ec4899, #be185d) !important; color: #fff !important; border-color: #831843 !important; }
#rpc06_overlay .xp-btn.danger { background: linear-gradient(180deg, #ef4444, #b91c1c) !important; color: #fff !important; border-color: #7f1d1d !important; }

#rpc06_overlay .pc-taskbar { height: 36px !important; flex: none !important; display: flex !important; align-items: center !important; justify-content: space-between !important; background: linear-gradient(180deg, #245edb 0%, #3f8cf3 9%, #245edb 18%, #245edb 92%, #1941a5 100%) !important; border-top: 1px solid #5aa3ff !important; padding-right: 6px !important; }
#rpc06_overlay .pc-start { height: 100% !important; padding: 0 13px 0 9px !important; border: 0 !important; border-radius: 0 12px 12px 0 !important; background: linear-gradient(180deg, #43b038 0%, #52b747 15%, #37922d 88%, #287520 100%) !important; box-shadow: inset 0 1px 0 #8ee283, 2px 0 4px rgba(0,0,0,0.3) !important; color: #fff !important; font-family: Tahoma, sans-serif !important; font-size: 13px !important; font-weight: 800 !important; font-style: italic !important; display: flex !important; align-items: center !important; gap: 5px !important; cursor: pointer !important; }
#rpc06_overlay .pc-task-mid { flex: 1 !important; min-width: 0 !important; display: flex !important; align-items: center !important; gap: 5px !important; padding: 0 7px !important; overflow: hidden !important; }
#rpc06_overlay .pc-task-item { max-width: 148px !important; padding: 4px 8px !important; border-radius: 3px !important; border: 1px solid rgba(255,255,255,0.28) !important; background: rgba(255,255,255,0.22) !important; color: #fff !important; font-size: 10.5px !important; font-weight: 700 !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; cursor: pointer !important; }
#rpc06_overlay .pc-tray { display: flex !important; align-items: center !important; gap: 6px !important; padding: 3px 7px !important; border-radius: 3px !important; background: linear-gradient(180deg, #0f88e8, #1298f3) !important; border-left: 1px solid #0b5bb5 !important; color: #fff !important; font-size: 10.5px !important; font-weight: 700 !important; }
#rpc06_overlay .pc-tray-x { width: 22px !important; height: 22px !important; border-radius: 3px !important; border: 1px solid rgba(255,255,255,0.65) !important; background: #d4371d !important; color: #fff !important; font-size: 12px !important; font-weight: 800 !important; display: grid !important; place-items: center !important; cursor: pointer !important; }

#rpc06_overlay .ie-bar { display: flex !important; align-items: center !important; gap: 5px !important; padding: 5px 8px !important; background: #ece9d8 !important; border-bottom: 1px solid #b5b0a0 !important; }
#rpc06_overlay .ie-url { flex: 1 !important; min-width: 0 !important; background: #fff !important; border: 1px solid #7f9db9 !important; padding: 3px 6px !important; font-size: 10.5px !important; color: #222 !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }

#rpc06_overlay .ms-page {
  --ms-bg: #e5e5e5; --ms-card: #ffffff; --ms-border: #6699cc; --ms-head: #ffcc99;
  --ms-head-txt: #cc6600; --ms-text: #111111; --ms-muted: #555555; --ms-link: #003399;
  --ms-banner: #003399; --ms-subbar: #6699cc; --ms-font: Verdana, Tahoma, sans-serif; --ms-bstyle: solid;
  position: relative !important; min-height: 100% !important; background: var(--ms-bg) !important;
  color: var(--ms-text) !important; font-family: var(--ms-font) !important; font-size: 11px !important;
  line-height: 1.42 !important; background-size: cover !important; background-position: center !important;
}
#rpc06_overlay .ms-page[data-mstheme="scene"] { --ms-bg: repeating-linear-gradient(45deg,#121216 0 10px,#1b1724 10px 20px); --ms-card: rgba(18,18,24,0.92); --ms-border: #ec4899; --ms-head: #271225; --ms-head-txt: #f472b6; --ms-text: #f4f4f8; --ms-muted: #a1a1aa; --ms-link: #f9a8d4; --ms-banner: #18181b; --ms-subbar: #db2777; }
#rpc06_overlay .ms-page[data-mstheme="y2k"] { --ms-bg: linear-gradient(135deg,#ffd1ec 0%,#e0c3fc 50%,#c2e9fb 100%); --ms-card: rgba(255,255,255,0.9); --ms-border: #db2777; --ms-head: #fbcfe8; --ms-head-txt: #9d174d; --ms-text: #3b0724; --ms-muted: #831843; --ms-link: #be185d; --ms-banner: #db2777; --ms-subbar: #f472b6; }
#rpc06_overlay .ms-page[data-mstheme="mcbling"] { --ms-bg: repeating-linear-gradient(135deg,#ff4da6 0 12px,#ff85c2 12px 24px); --ms-card: rgba(255,245,250,0.94); --ms-border: #be185d; --ms-head: #111111; --ms-head-txt: #ff66b2; --ms-text: #2a0a18; --ms-muted: #831843; --ms-link: #db2777; --ms-banner: #111111; --ms-subbar: #ec4899; }
#rpc06_overlay .ms-page[data-mstheme="goth"] { --ms-bg: linear-gradient(180deg,#09090b 0%,#1f0d14 100%); --ms-card: rgba(18,12,16,0.94); --ms-border: #991b1b; --ms-head: #2a0c12; --ms-head-txt: #fca5a5; --ms-text: #ede6e3; --ms-muted: #a89999; --ms-link: #f87171; --ms-banner: #1a060a; --ms-subbar: #7f1d1d; }
#rpc06_overlay .ms-page[data-mstheme="coquette"] { --ms-bg: repeating-linear-gradient(90deg,#fff5f7 0 18px,#fce7f3 18px 36px); --ms-card: rgba(255,252,253,0.94); --ms-border: #e5a3b7; --ms-head: #fce7f3; --ms-head-txt: #9d4560; --ms-text: #4a2330; --ms-muted: #8c5a6a; --ms-link: #be5d7b; --ms-banner: #b55877; --ms-subbar: #e5a3b7; }
#rpc06_overlay .ms-page[data-mstheme="pastel"] { --ms-bg: linear-gradient(180deg,#fdf2f8 0%,#eef2ff 50%,#ecfeff 100%); --ms-card: rgba(255,255,255,0.92); --ms-border: #a5b4fc; --ms-head: #e0e7ff; --ms-head-txt: #4f46e5; --ms-text: #1e1b4b; --ms-muted: #6366f1; --ms-link: #6366f1; --ms-banner: #6366f1; --ms-subbar: #a5b4fc; }
#rpc06_overlay .ms-page[data-mstheme="vapor"] { --ms-bg: linear-gradient(180deg,#2e1065 0%,#9d174d 55%,#0e7490 100%); --ms-card: rgba(15,10,30,0.88); --ms-border: #22d3ee; --ms-head: #3b0764; --ms-head-txt: #f472b6; --ms-text: #f0f9ff; --ms-muted: #a5f3fc; --ms-link: #67e8f9; --ms-banner: #1e1b4b; --ms-subbar: #06b6d4; }
#rpc06_overlay .ms-page[data-mstheme="grunge"] { --ms-bg: linear-gradient(180deg,#292524 0%,#1c1917 100%); --ms-card: rgba(41,37,36,0.94); --ms-border: #a8a29e; --ms-head: #44403c; --ms-head-txt: #fde68a; --ms-text: #f5f5f4; --ms-muted: #a8a29e; --ms-link: #fcd34d; --ms-banner: #1c1917; --ms-subbar: #57534e; }
#rpc06_overlay .ms-page[data-mstheme="cyber"] { --ms-bg: linear-gradient(180deg,#020617 0%,#052e16 100%); --ms-card: rgba(5,18,12,0.92); --ms-border: #22c55e; --ms-head: #052e16; --ms-head-txt: #4ade80; --ms-text: #dcfce7; --ms-muted: #86efac; --ms-link: #4ade80; --ms-banner: #022c22; --ms-subbar: #15803d; }

#rpc06_overlay .ms-sparkles { position: absolute !important; inset: 0 !important; pointer-events: none !important; opacity: 0.45 !important; background-image: radial-gradient(#fff 1.2px, transparent 1.2px), radial-gradient(#f9a8d4 1px, transparent 1px) !important; background-size: 30px 30px, 46px 46px !important; background-position: 0 0, 15px 15px !important; }
#rpc06_overlay .ms-banner { background: var(--ms-banner) !important; color: #fff !important; padding: 6px 10px !important; display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important; }
#rpc06_overlay .ms-logo { font-size: 13.5px !important; font-weight: 800 !important; letter-spacing: -0.02em !important; }
#rpc06_overlay .ms-logo span { font-weight: 400 !important; opacity: 0.85 !important; font-size: 10.5px !important; }
#rpc06_overlay .ms-subnav { background: var(--ms-subbar) !important; color: #fff !important; padding: 4px 6px !important; display: flex !important; align-items: center !important; gap: 4px !important; flex-wrap: wrap !important; }
#rpc06_overlay .ms-tab-link { border: 1px solid transparent !important; background: transparent !important; color: #fff !important; font-size: 10px !important; font-weight: 700 !important; padding: 3px 7px !important; border-radius: 3px !important; cursor: pointer !important; }
#rpc06_overlay .ms-tab-link.on { background: rgba(0,0,0,0.28) !important; border-color: rgba(255,255,255,0.45) !important; }
#rpc06_overlay .ms-marquee { background: var(--ms-head) !important; color: var(--ms-head-txt) !important; padding: 3px 8px !important; font-size: 10.5px !important; font-weight: 800 !important; border-bottom: 1px solid var(--ms-border) !important; text-align: center !important; }
#rpc06_overlay .ms-wrap { position: relative !important; z-index: 1 !important; padding: 10px !important; display: flex !important; flex-direction: column !important; gap: 9px !important; }
#rpc06_overlay .ms-card { background: var(--ms-card) !important; border: 1.5px var(--ms-bstyle) var(--ms-border) !important; padding: 9px !important; display: flex !important; flex-direction: column !important; gap: 8px !important; }
#rpc06_overlay .ms-head { display: flex !important; gap: 10px !important; align-items: flex-start !important; }
#rpc06_overlay .ms-pfp { width: 80px !important; height: 80px !important; min-width: 80px !important; object-fit: cover !important; object-position: center 15% !important; border: 2px solid var(--ms-border) !important; background: #eee !important; display: grid !important; place-items: center !important; font-size: 28px !important; }
#rpc06_overlay .ms-name { font-size: 14px !important; font-weight: 800 !important; color: var(--ms-text) !important; }
#rpc06_overlay .ms-online { display: inline-flex !important; align-items: center !important; gap: 4px !important; margin-top: 3px !important; padding: 1px 6px !important; border: 1px solid #f59e0b !important; background: #fffbeb !important; color: #b45309 !important; font-size: 9px !important; font-weight: 800 !important; text-transform: uppercase !important; }
#rpc06_overlay .ms-online i { width: 6px !important; height: 6px !important; border-radius: 50% !important; background: #16a34a !important; display: inline-block !important; }
#rpc06_overlay .ms-song { background: #1a1a22 !important; color: #7ef77e !important; border: 1px inset #666 !important; padding: 6px 8px !important; font-family: "Courier New", monospace !important; font-size: 10.5px !important; display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important; }
#rpc06_overlay .ms-song-btn { background: #333 !important; color: #7ef77e !important; border: 1px solid #666 !important; border-radius: 2px !important; padding: 2px 7px !important; font-size: 10px !important; font-weight: 700 !important; cursor: pointer !important; }
#rpc06_overlay .ms-box-head { background: var(--ms-head) !important; color: var(--ms-head-txt) !important; font-weight: 800 !important; font-size: 11px !important; padding: 4px 7px !important; display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important; flex-wrap: wrap !important; }
#rpc06_overlay .ms-blinkies { display: flex !important; flex-wrap: wrap !important; gap: 4px !important; }
#rpc06_overlay .ms-blinky { padding: 2px 7px !important; border: 1px solid rgba(255,255,255,0.5) !important; font-size: 9px !important; font-weight: 800 !important; letter-spacing: 0.05em !important; font-family: "Courier New", monospace !important; }
#rpc06_overlay .ms-friends { display: grid !important; grid-template-columns: repeat(4, 1fr) !important; gap: 6px !important; }
#rpc06_overlay .ms-friend { display: flex !important; flex-direction: column !important; align-items: center !important; gap: 3px !important; text-align: center !important; font-size: 9.5px !important; font-weight: 700 !important; color: var(--ms-link) !important; }
#rpc06_overlay .ms-friend img, #rpc06_overlay .ms-friend .ms-fav { width: 46px !important; height: 46px !important; object-fit: cover !important; border: 1px solid var(--ms-border) !important; background: #e8eef5 !important; display: grid !important; place-items: center !important; font-size: 17px !important; color: #003399 !important; }
#rpc06_overlay .ms-posts-scroll { max-height: 370px !important; overflow-y: auto !important; -webkit-overflow-scrolling: touch !important; display: flex !important; flex-direction: column !important; gap: 8px !important; padding-right: 2px !important; }
#rpc06_overlay .ms-bul { border: 1px var(--ms-bstyle) var(--ms-border) !important; background: var(--ms-card) !important; padding: 7px 8px !important; }
#rpc06_overlay .ms-bul-subj { font-weight: 800 !important; color: var(--ms-link) !important; margin-bottom: 2px !important; }
#rpc06_overlay .ms-bul-date { font-size: 9.5px !important; color: var(--ms-muted) !important; margin-bottom: 4px !important; }
#rpc06_overlay .ms-del-mini { background: transparent !important; border: 1px solid rgba(239,68,68,0.45) !important; color: #ef4444 !important; border-radius: 3px !important; padding: 1px 6px !important; font-size: 10px !important; font-weight: 800 !important; cursor: pointer !important; flex: none !important; }
#rpc06_overlay .ms-bulk-bar { display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important; padding: 6px 8px !important; background: #fff1f2 !important; border: 1px solid #fda4af !important; border-radius: 4px !important; color: #881337 !important; font-size: 10.5px !important; font-weight: 700 !important; flex-wrap: wrap !important; }
#rpc06_overlay .ms-post-photo { width: 100% !important; max-height: 260px !important; object-fit: cover !important; border: 1px solid var(--ms-border) !important; margin: 5px 0 !important; display: block !important; background: #111 !important; }
#rpc06_overlay .ms-cmt { display: flex !important; flex-direction: column !important; gap: 2px !important; padding: 6px 7px !important; background: rgba(127,127,127,0.08) !important; border-left: 3px solid var(--ms-border) !important; }
#rpc06_overlay .ms-cmt-who { font-weight: 800 !important; color: var(--ms-link) !important; font-size: 10.5px !important; }
#rpc06_overlay .ms-post-row { display: flex !important; gap: 5px !important; }
#rpc06_overlay .ms-input { flex: 1 !important; min-width: 0 !important; padding: 5px 7px !important; border: 1px solid #7f9db9 !important; font-family: Verdana, sans-serif !important; font-size: 11px !important; background: #fff !important; color: #111 !important; }
#rpc06_overlay .ms-hits { text-align: center !important; font-family: "Courier New", monospace !important; font-size: 10px !important; color: var(--ms-muted) !important; padding: 4px !important; }
#rpc06_overlay .ms-hits b { background: #111 !important; color: #4ade80 !important; padding: 1px 6px !important; letter-spacing: 0.14em !important; border: 1px solid #555 !important; }
#rpc06_overlay .ms-panel { background: #fff !important; color: #111 !important; border: 2px solid #0054e3 !important; padding: 9px !important; display: flex !important; flex-direction: column !important; gap: 8px !important; font-family: Tahoma, sans-serif !important; }
#rpc06_overlay .ms-chip-grid { display: flex !important; flex-wrap: wrap !important; gap: 4px !important; }
#rpc06_overlay .ms-chip { padding: 3px 7px !important; border-radius: 3px !important; border: 1px solid #999 !important; background: #f3f4f6 !important; color: #111 !important; font-size: 10px !important; font-weight: 700 !important; cursor: pointer !important; }
#rpc06_overlay .ms-chip.on { background: #2563eb !important; color: #fff !important; border-color: #1d4ed8 !important; }

#rpc06_overlay .im-wrap { display: flex !important; flex-direction: column !important; height: 100% !important; background: #ece9d8 !important; }
#rpc06_overlay .im-away { padding: 6px 9px !important; background: #fffbe6 !important; border-bottom: 1px solid #e5d896 !important; font-size: 10.5px !important; color: #5c4b00 !important; display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important; flex-wrap: wrap !important; }
#rpc06_overlay .im-log { flex: 1 !important; min-height: 150px !important; overflow-y: auto !important; padding: 10px !important; background: #fff !important; margin: 7px !important; border: 1px solid #7f9db9 !important; display: flex !important; flex-direction: column !important; gap: 7px !important; font-size: 12px !important; color: #111 !important; }
#rpc06_overlay .im-line { display: flex !important; align-items: flex-start !important; justify-content: space-between !important; gap: 6px !important; line-height: 1.38 !important; }
#rpc06_overlay .im-line-body { flex: 1 !important; min-width: 0 !important; }
#rpc06_overlay .im-sender { font-weight: 800 !important; margin-right: 4px !important; }
#rpc06_overlay .im-sender.u { color: #db2777 !important; }
#rpc06_overlay .im-sender.c { color: #003399 !important; }
#rpc06_overlay .im-sync-tag { font-size: 9px !important; background: #e0f2fe !important; color: #0369a1 !important; padding: 1px 4px !important; border-radius: 3px !important; margin-left: 4px !important; }
#rpc06_overlay .im-nudge-line { text-align: center !important; font-size: 10.5px !important; font-weight: 700 !important; color: #d97706 !important; font-style: italic !important; padding: 3px 0 !important; flex: 1 !important; }
#rpc06_overlay .im-bar { display: flex !important; gap: 5px !important; padding: 0 7px 7px !important; }

#rpc06_overlay .wa-wrap { background: #1c1e26 !important; color: #d6e4ff !important; min-height: 100% !important; padding: 10px !important; display: flex !important; flex-direction: column !important; gap: 9px !important; font-family: "Courier New", monospace !important; }
#rpc06_overlay .wa-screen { background: #07110a !important; border: 2px inset #4b5563 !important; padding: 10px !important; color: #4ade80 !important; display: flex !important; flex-direction: column !important; gap: 6px !important; }
#rpc06_overlay .wa-eq { display: flex !important; align-items: flex-end !important; gap: 3px !important; height: 22px !important; }
#rpc06_overlay .wa-eq i { flex: 1 !important; background: linear-gradient(180deg, #ef4444 0%, #facc15 45%, #22c55e 100%) !important; display: block !important; height: 24% !important; }
#rpc06_overlay .wa-eq.playing i:nth-child(odd) { animation: wa-b 0.55s ease-in-out infinite alternate !important; }
#rpc06_overlay .wa-eq.playing i:nth-child(even) { animation: wa-b 0.42s ease-in-out infinite alternate-reverse !important; }
@keyframes wa-b { from { height: 20%; } to { height: 95%; } }
#rpc06_overlay .wa-track { display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 6px !important; padding: 5px 7px !important; background: #11131a !important; border: 1px solid #2e3345 !important; font-size: 11px !important; }
#rpc06_overlay .wa-track.on { border-color: #4ade80 !important; color: #4ade80 !important; }
#rpc06_overlay .wa-del-btn { background: rgba(239,68,68,0.16) !important; border: 1px solid rgba(239,68,68,0.5) !important; color: #fca5a5 !important; border-radius: 3px !important; padding: 2px 7px !important; font-size: 10px !important; font-weight: 800 !important; cursor: pointer !important; flex: none !important; }

#rpc06_overlay .eb-wrap { min-height: 100% !important; padding: 14px !important; background: radial-gradient(circle at 50% 25%, #2e1065, #09090b) !important; color: #f5f3ff !important; display: flex !important; flex-direction: column !important; align-items: center !important; gap: 12px !important; text-align: center !important; }
#rpc06_overlay .eb-orb { width: 148px !important; height: 148px !important; border-radius: 50% !important; background: radial-gradient(circle at 32% 28%, #3f3f46 0%, #111115 55%, #000 100%) !important; border: 2px solid #52525b !important; display: grid !important; place-items: center !important; box-shadow: 0 12px 26px rgba(0,0,0,0.6) !important; }
#rpc06_overlay .eb-tri { width: 88px !important; height: 88px !important; border-radius: 50% !important; background: radial-gradient(circle, #1e3a8a, #0b1338) !important; border: 2px solid #3b82f6 !important; display: grid !important; place-items: center !important; padding: 8px !important; font-size: 10.5px !important; font-weight: 800 !important; color: #bfdbfe !important; line-height: 1.2 !important; }
#rpc06_overlay .np-area { width: 100% !important; height: 100% !important; min-height: 300px !important; padding: 10px !important; border: 0 !important; outline: none !important; resize: none !important; font-family: "Courier New", Consolas, monospace !important; font-size: 12.5px !important; line-height: 1.5 !important; background: #fff !important; color: #111 !important; }
#rpc06_overlay .cp-wrap { padding: 10px !important; display: flex !important; flex-direction: column !important; gap: 9px !important; font-size: 11.5px !important; }
#rpc06_overlay .cp-card { background: #fff !important; border: 1px solid #b5b0a0 !important; border-radius: 4px !important; padding: 9px !important; display: flex !important; flex-direction: column !important; gap: 7px !important; }
#rpc06_overlay .cp-title { font-size: 11px !important; font-weight: 800 !important; color: #003399 !important; text-transform: uppercase !important; letter-spacing: 0.05em !important; }
#rpc06_overlay .cp-select { width: 100% !important; padding: 6px !important; border: 1px solid #7f9db9 !important; background: #fff !important; color: #111 !important; font-size: 11.5px !important; }
#rpc06_overlay .cp-row { display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important; }
#rpc06_overlay .cp-wp-grid { display: grid !important; grid-template-columns: 1fr 1fr !important; gap: 6px !important; }
#rpc06_overlay .cp-err { padding: 7px 9px !important; background: #fee2e2 !important; border: 1px solid #ef4444 !important; color: #991b1b !important; font-size: 11px !important; }
`;

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c));

function formatClock(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatStamp(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function compressImageFile(file: File, maxDim = 720, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(img.width * scale));
        cv.height = Math.max(1, Math.round(img.height * scale));
        const g = cv.getContext('2d');
        if (g) {
          g.imageSmoothingEnabled = true;
          g.imageSmoothingQuality = 'high';
          g.drawImage(img, 0, 0, cv.width, cv.height);
        }
        const webp = cv.toDataURL('image/webp', quality);
        resolve(webp.startsWith('data:image/webp') ? webp : cv.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

class RetroAudioEngine {
  private ac: AudioContext | null = null;
  private stepTimer: ReturnType<typeof setInterval> | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private step = 0;
  public playingId: string | null = null;

  private ensureAc(): AudioContext | null {
    try {
      if (!this.ac) {
        const Ctx = window.AudioContext || (window as any).webkitAudioContext;
        if (Ctx) this.ac = new Ctx();
      }
      if (this.ac && this.ac.state === 'suspended') void this.ac.resume();
      return this.ac;
    } catch { return null; }
  }

  playMsnChime() {
    const ac = this.ensureAc();
    if (!ac) return;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t0 = ac.currentTime + i * 0.08;
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.exponentialRampToValueAtTime(0.07, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + 0.24);
    });
  }

  play(track: TrackItem) {
    this.stop();
    this.playingId = track.id;
    if (track.audioUrl) {
      this.htmlAudio = new Audio(track.audioUrl);
      this.htmlAudio.loop = true;
      this.htmlAudio.volume = 0.55;
      void this.htmlAudio.play().catch(() => {});
      return;
    }
    const ac = this.ensureAc();
    if (!ac) return;
    this.step = 0;
    const msPerBeat = Math.round((60 / (track.bpm || 120)) * 500);
    const playNote = () => {
      if (!this.ac || this.playingId !== track.id) return;
      const freq = track.notes[this.step % track.notes.length];
      this.step++;
      const osc = this.ac.createOscillator();
      const gain = this.ac.createGain();
      osc.type = track.wave || 'triangle';
      osc.frequency.value = freq;
      const t0 = this.ac.currentTime;
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.exponentialRampToValueAtTime(0.045, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + Math.min(0.28, msPerBeat / 1000));
      osc.connect(gain);
      gain.connect(this.ac.destination);
      osc.start(t0);
      osc.stop(t0 + Math.min(0.3, msPerBeat / 1000 + 0.02));
    };
    playNote();
    this.stepTimer = setInterval(playNote, msPerBeat);
  }

  stop() {
    this.playingId = null;
    if (this.stepTimer) { clearInterval(this.stepTimer); this.stepTimer = null; }
    if (this.htmlAudio) { this.htmlAudio.pause(); this.htmlAudio.src = ''; this.htmlAudio = null; }
  }

  destroy() {
    this.stop();
    if (this.ac) { void this.ac.close().catch(() => {}); this.ac = null; }
  }
}

const POS_KEY = 'rpc06_pill_pos_v2';
const HIDE_KEY = 'rpc06_pill_hidden_v2';
const WP_IMG_KEY = 'rpc06_custom_wp_v1';
const MY_PFP_KEY = 'rpc06_my_pfp_v1';
const MY_BG_KEY = 'rpc06_my_msbg_v1';
const BOT_BG_KEY = 'rpc06_bot_msbg_v1';
const PLAYLIST_KEY = 'rpc06_playlist_v1';

export function setup(ctx: any) {
  document.getElementById('rpc06_styles')?.remove();
  const styleEl = document.createElement('style');
  styleEl.id = 'rpc06_styles';
  styleEl.textContent = STYLE_CSS;
  document.head.appendChild(styleEl);

  const audio = new RetroAudioEngine();
  let seq = 0;
  const pending = new Map<string, { resolve: (v: any) => void; reject: (e: Error) => void }>();

  // Convert large base64 data URIs into tiny `blob:` URLs once so innerHTML/CSS never freezes mobile GPUs
  const blobCache = new Map<string, string>();
  function toDisplayUrl(src: string): string {
    if (!src || !src.startsWith('data:image/')) return src;
    const hit = blobCache.get(src);
    if (hit) return hit;
    try {
      const comma = src.indexOf(',');
      if (comma < 0) return src;
      const mime = src.slice(5, src.indexOf(';')) || 'image/webp';
      const bin = atob(src.slice(comma + 1));
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([arr], { type: mime }));
      blobCache.set(src, url);
      return url;
    } catch {
      return src;
    }
  }

  const unsubBackend = ctx.onBackendMessage((msg: any) => {
    if (!msg || msg.type !== 'rpc06_res' || !msg.reqId) return;
    const entry = pending.get(msg.reqId);
    if (!entry) return;
    pending.delete(msg.reqId);
    if (msg.ok) entry.resolve(msg.data);
    else entry.reject(new Error(msg.error || 'Request failed'));
  });

  function rpc(type: string, payload: Record<string, unknown> = {}, timeoutMs = 18000): Promise<any> {
    const reqId = `pc06_${Date.now()}_${++seq}`;
    return new Promise((resolve, reject) => {
      const timer = timeoutMs > 0
        ? setTimeout(() => { pending.delete(reqId); reject(new Error(`Timeout on ${type}`)); }, timeoutMs)
        : null;
      pending.set(reqId, {
        resolve: (v) => { if (timer) clearTimeout(timer); resolve(v); },
        reject: (e) => { if (timer) clearTimeout(timer); reject(e); },
      });
      ctx.sendToBackend({ type, reqId, ...payload });
    });
  }

  let composerAction: any = null;
  let unsubActionClick: (() => void) | null = null;
  if (typeof ctx.ui?.registerInputBarAction === 'function') {
    composerAction = ctx.ui.registerInputBarAction({
      id: 'retro_pc_06',
      label: "LumiOS '06",
      iconSvg: PC_ICON_SVG,
      enabled: true,
    });
    const u = composerAction.onClick?.(() => openPC());
    if (typeof u === 'function') unsubActionClick = u;
  }

  let customWpUrl = '';
  let myPfpUrl = '';
  let myMsBgUrl = '';
  let botMsBgUrl = '';
  let playlist: TrackItem[] = DEFAULT_PLAYLIST.map((t) => ({ ...t }));
  try {
    customWpUrl = toDisplayUrl(localStorage.getItem(WP_IMG_KEY) || '');
    myPfpUrl = toDisplayUrl(localStorage.getItem(MY_PFP_KEY) || '');
    myMsBgUrl = toDisplayUrl(localStorage.getItem(MY_BG_KEY) || '');
    botMsBgUrl = toDisplayUrl(localStorage.getItem(BOT_BG_KEY) || '');
    const savedPl = localStorage.getItem(PLAYLIST_KEY);
    if (savedPl) {
      const parsed = JSON.parse(savedPl);
      if (Array.isArray(parsed)) playlist = parsed;
    }
  } catch {}

  function persistPlaylist() {
    try { localStorage.setItem(PLAYLIST_KEY, JSON.stringify(playlist.filter((t) => !t.audioUrl))); } catch {}
  }

  document.getElementById('rpc06_pill')?.remove();
  const pill = document.createElement('button');
  pill.id = 'rpc06_pill';
  pill.type = 'button';
  pill.title = "Open LumiOS '06";
  pill.innerHTML = PC_PILL_SVG;
  let pillHidden = true;
  try { if (localStorage.getItem(HIDE_KEY) === '0') pillHidden = false; } catch {}
  pill.hidden = pillHidden;
  document.body.appendChild(pill);

  let pillPos: { x: number; y: number } | null = null;
  try { const raw = localStorage.getItem(POS_KEY); if (raw) pillPos = JSON.parse(raw); } catch {}
  function placePill() {
    const s = 38;
    const x = pillPos ? pillPos.x : innerWidth - s - 12;
    const y = pillPos ? pillPos.y : Math.round(innerHeight * 0.7);
    pill.style.left = Math.max(8, Math.min(innerWidth - s - 8, x)) + 'px';
    pill.style.top = Math.max(8, Math.min(innerHeight - s - 8, y)) + 'px';
  }
  placePill();
  const onResize = () => placePill();
  window.addEventListener('resize', onResize);

  let drag: { dx: number; dy: number; x: number; y: number } | null = null;
  let moved = false;
  pill.addEventListener('pointerdown', (e) => { drag = { dx: e.clientX - pill.offsetLeft, dy: e.clientY - pill.offsetTop, x: e.clientX, y: e.clientY }; moved = false; pill.setPointerCapture(e.pointerId); });
  pill.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) moved = true;
    if (moved) { pillPos = { x: e.clientX - drag.dx, y: e.clientY - drag.dy }; placePill(); }
  });
  pill.addEventListener('pointerup', () => { if (drag && moved && pillPos) { try { localStorage.setItem(POS_KEY, JSON.stringify(pillPos)); } catch {} } drag = null; });
  pill.addEventListener('pointercancel', () => { drag = null; });
  pill.addEventListener('click', () => { if (!moved) openPC(); });

  document.getElementById('rpc06_toast')?.remove();
  const toastEl = document.createElement('div');
  toastEl.id = 'rpc06_toast';
  document.body.appendChild(toastEl);
  let toastTimer: ReturnType<typeof setTimeout> | null = null;

  function showMsnToast(sender: string, text: string, imageId?: string | null) {
    if (!settings.imToastEnabled) return;
    const av = imageId
      ? `<img class="t-av" src="/api/v1/images/${encodeURIComponent(imageId)}" alt="" />`
      : `<div class="t-av" style="display:grid;place-items:center;font-size:18px;">💬</div>`;
    toastEl.innerHTML = `
      <div class="t-bar"><span>💬 MSN Messenger '06</span><button type="button" class="t-x" data-toast-x="1">×</button></div>
      <div class="t-body">
        ${av}
        <div class="t-txt">
          <div class="t-name">${esc(sender)} sent an IM!</div>
          <div class="t-msg">${esc(text)}</div>
          <div class="t-cta">Tap to open Messenger →</div>
        </div>
      </div>
    `;
    toastEl.classList.add('show');
    audio.playMsnChime();
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 6500);
  }

  toastEl.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    toastEl.classList.remove('show');
    if (target?.closest?.('[data-toast-x]')) return;
    openPC('messenger');
  });

  document.getElementById('rpc06_overlay')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'rpc06_overlay';
  overlay.innerHTML = `
    <div class="pc-shell" id="pc_shell">
      <div class="pc-desktop" id="pc_desktop" data-wp="bliss">
        <div class="pc-icons">
          <button type="button" class="pc-icon" data-open="myspace"><div class="pc-icon-img">🌐</div><span>MySpace '06</span></button>
          <button type="button" class="pc-icon" data-open="messenger"><div class="pc-icon-img">💬</div><span>Messenger</span></button>
          <button type="button" class="pc-icon" data-open="winamp"><div class="pc-icon-img">🎵</div><span>Winamp '06</span></button>
          <button type="button" class="pc-icon" data-open="eightball"><div class="pc-icon-img">🎱</div><span>8-Ball</span></button>
          <button type="button" class="pc-icon" data-open="notepad"><div class="pc-icon-img">📝</div><span>Notepad</span></button>
          <button type="button" class="pc-icon" data-open="control"><div class="pc-icon-img">⚙️</div><span>Control Panel</span></button>
        </div>
        <div class="pc-win" id="pc_win">
          <div class="pc-win-bar">
            <span class="pc-win-title" id="pc_win_title">Window</span>
            <div class="pc-win-btns">
              <button type="button" class="pc-win-btn" data-act="desktop" title="Minimize">_</button>
              <button type="button" class="pc-win-btn red" data-act="desktop" title="Close">×</button>
            </div>
          </div>
          <div class="pc-win-body" id="pc_win_body"></div>
        </div>
      </div>
      <div class="pc-taskbar">
        <button type="button" class="pc-start" data-act="desktop"><span>⊞</span><span>start</span></button>
        <div class="pc-task-mid" id="pc_task_mid"></div>
        <div class="pc-tray">
          <span id="pc_clock">${esc(formatClock())}</span>
          <button type="button" class="pc-tray-x" data-act="closePC" title="Shut Down">×</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const shellEl = overlay.querySelector('#pc_shell') as HTMLElement;
  const desktopEl = overlay.querySelector('#pc_desktop') as HTMLElement;
  const winEl = overlay.querySelector('#pc_win') as HTMLElement;
  const winTitleEl = overlay.querySelector('#pc_win_title') as HTMLElement;
  const winBodyEl = overlay.querySelector('#pc_win_body') as HTMLElement;
  const taskMidEl = overlay.querySelector('#pc_task_mid') as HTMLElement;
  const clockEl = overlay.querySelector('#pc_clock') as HTMLElement;

  let clockTimer: ReturnType<typeof setInterval> | null = null;
  function startClock() {
    clockEl.textContent = formatClock();
    if (!clockTimer) clockTimer = setInterval(() => { clockEl.textContent = formatClock(); }, 30_000);
  }
  function stopClock() {
    if (clockTimer) { clearInterval(clockTimer); clockTimer = null; }
  }

  overlay.addEventListener('click', (e) => { if (e.target === overlay) closePC(); });
  const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape' && isOpen) closePC(); };
  window.addEventListener('keydown', onKeyDown);

  let isOpen = false;
  let loadingPC = false;
  let loadingChars = false;
  let activeApp: AppId = 'desktop';
  let msTab: MySpaceTab = 'bot';
  let currentChatId: string | null = null;
  let connections: Array<{ id: string; name: string; provider: string; model: string; isDefault: boolean }> = [];
  let libraryChars: Array<{ id: string; name: string; imageId?: string | null }> | null = null;
  let settings = { connectionId: '', slangMode: 'y2k', wallpaper: 'bliss' as WallpaperId, imToastEnabled: true };
  let info: any = null;
  let data: any = {
    profile: { mood: 'contemplative', status: 'online', songTitle: 'Welcome to the Black Parade', songArtist: 'My Chemical Romance', songUrl: '', aboutMe: '', awayMsg: 'brb', hits: 1337, updatedAt: 0 },
    botDecor: { theme: 'classic', accentColor: '', cardColor: '', font: 'verdana', borderStyle: 'solid', sparkles: false, marquee: '', blinkies: ['2006_vibes'], customCss: '' },
    botTopFriends: null,
    myProfile: { displayName: 'You', mood: 'vibing', status: 'listening to music', songTitle: 'Decode', songArtist: 'Paramore', songUrl: '', aboutMe: '', hits: 420 },
    myDecor: { theme: 'y2k', accentColor: '', cardColor: '', font: 'verdana', borderStyle: 'solid', sparkles: false, marquee: '', blinkies: ['2006_vibes', 'music_life'], customCss: '' },
    myTopFriends: null,
    groupMembers: null,
    myPosts: [],
    bulletins: [],
    wall: [],
    groupChat: [],
    im: [],
    notes: '',
    injectEnabled: false,
    chatSyncEnabled: false,
  };
  let busy = false;
  let errText = '';
  let decorTarget: 'bot' | 'my' | null = null;
  let friendsTarget: 'bot' | 'my' | 'group' | null = null;
  let editingMyInfo = false;
  let bulkSelectMode = false;
  let selectedImIds = new Set<string>();
  let draftPostPhoto = '';
  let draftPostCaption = '';
  let trackIdx = 0;
  let eightBallAns = 'Ask & shake…';
  let noteSaveTimer: ReturnType<typeof setTimeout> | null = null;
  let lastRenderedApp: AppId | null = null;
  let lastRenderedHtml = '';

  function detectChatIdFromUrl(): string | null {
    const m = location.pathname.match(/\/chats?\/([a-zA-Z0-9_-]+)/);
    return m ? m[1] : null;
  }

  function applyWallpaper() {
    if (settings.wallpaper === 'custom' && customWpUrl) {
      desktopEl.dataset.wp = 'custom';
      desktopEl.style.backgroundImage = `url('${customWpUrl}')`;
    } else {
      desktopEl.dataset.wp = settings.wallpaper === 'custom' ? 'bliss' : settings.wallpaper;
      desktopEl.style.backgroundImage = '';
    }
  }

  function getActiveFriends(target: 'bot' | 'my' | 'group'): any[] {
    if (target === 'group') {
      if (Array.isArray(data.groupMembers) && data.groupMembers.length) return data.groupMembers;
      return info?.defaultMyFriends || (info?.characterName ? [{ id: info.characterId || 'char', name: info.characterName, imageId: info.characterImageId }] : []);
    }
    if (target === 'my') return Array.isArray(data.myTopFriends) ? data.myTopFriends : (info?.defaultMyFriends || []);
    return Array.isArray(data.botTopFriends) ? data.botTopFriends : (info?.defaultBotFriends || []);
  }

  async function ensureLibraryChars() {
    if (libraryChars !== null || loadingChars) return;
    loadingChars = true;
    try {
      const res = await rpc('rpc06_list_chars', {}, 12000);
      libraryChars = Array.isArray(res?.libraryChars) ? res.libraryChars : [];
    } catch {
      libraryChars = [];
    } finally {
      loadingChars = false;
      if (isOpen && friendsTarget) renderWindow(true);
    }
  }

  function renderFriendsGrid(list: any[]): string {
    if (!list.length) return `<div style="color:var(--ms-muted);font-style:italic;grid-column:1/-1;">No Top Friends yet—tap Edit to add some!</div>`;
    return list.slice(0, 8).map((f: any) => `
      <div class="ms-friend">
        ${f.imageId ? `<img src="/api/v1/images/${encodeURIComponent(f.imageId)}" alt="" loading="lazy" />` : `<div class="ms-fav">${esc(f.emoji || f.name.slice(0, 1).toUpperCase())}</div>`}
        <span>${esc(f.name)}</span>
      </div>
    `).join('');
  }

  function renderDecorPanel(target: 'bot' | 'my'): string {
    const dec = target === 'my' ? data.myDecor : data.botDecor;
    const hasBg = target === 'my' ? Boolean(myMsBgUrl) : Boolean(botMsBgUrl);
    return `
      <div class="ms-panel">
        <div class="cp-row">
          <b style="color:#003399;">🎨 Decorate ${target === 'my' ? 'My MySpace' : "Bot's MySpace"}</b>
          <button type="button" class="xp-btn" data-act="closePanels">Done</button>
        </div>
        <div>
          <div style="font-size:10px;font-weight:700;margin-bottom:4px;">Layout Theme (10)</div>
          <div class="ms-chip-grid">
            ${MS_THEMES.map((t) => `<button type="button" class="ms-chip${dec.theme === t.id ? ' on' : ''}" data-decor-theme="${t.id}" data-target="${target}">${t.label}</button>`).join('')}
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <label style="font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:space-between;gap:4px;">
            <span>Accent Color</span>
            <input type="color" id="dec_accent" data-target="${target}" value="${esc(dec.accentColor || '#6699cc')}" style="width:32px;height:22px;border:1px solid #888;cursor:pointer;" />
          </label>
          <label style="font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:space-between;gap:4px;">
            <span>Card Color</span>
            <input type="color" id="dec_card" data-target="${target}" value="${esc(dec.cardColor || '#ffffff')}" style="width:32px;height:22px;border:1px solid #888;cursor:pointer;" />
          </label>
        </div>
        <div>
          <div style="font-size:10px;font-weight:700;margin-bottom:4px;">Font & Border Style</div>
          <div class="ms-chip-grid" style="margin-bottom:4px;">
            ${MS_FONTS.map((f) => `<button type="button" class="ms-chip${dec.font === f.id ? ' on' : ''}" data-decor-font="${f.id}" data-target="${target}">${f.label}</button>`).join('')}
          </div>
          <div class="ms-chip-grid">
            ${MS_BORDERS.map((b) => `<button type="button" class="ms-chip${dec.borderStyle === b.id ? ' on' : ''}" data-decor-border="${b.id}" data-target="${target}">${b.label}</button>`).join('')}
            <button type="button" class="ms-chip${dec.sparkles ? ' on' : ''}" data-act="toggleSparkles" data-target="${target}">✨ Sparkles</button>
            <button type="button" class="ms-chip" data-act="resetColors" data-target="${target}">↺ Reset</button>
          </div>
        </div>
        <div>
          <div style="font-size:10px;font-weight:700;margin-bottom:3px;">Top Marquee Banner</div>
          <div class="ms-post-row">
            <input type="text" class="ms-input" id="dec_marquee" value="${esc(dec.marquee || '')}" placeholder="e.g. ★ welcome 2 my page ★" />
            <button type="button" class="xp-btn blue" data-act="saveMarquee" data-target="${target}">Save</button>
          </div>
        </div>
        <div>
          <div style="font-size:10px;font-weight:700;margin-bottom:4px;">2006 Blinkies / Stamps</div>
          <div class="ms-chip-grid">
            ${BLINKIES.map((b) => `<button type="button" class="ms-chip${(dec.blinkies || []).includes(b.id) ? ' on' : ''}" data-toggle-blinky="${b.id}" data-target="${target}">${b.label}</button>`).join('')}
          </div>
        </div>
        <div>
          <div style="font-size:10px;font-weight:700;margin-bottom:3px;">Custom Background Image</div>
          <div style="display:flex;gap:6px;align-items:center;">
            <label class="xp-btn" style="cursor:pointer;">📷 Upload BG<input type="file" id="dec_bg_file" data-target="${target}" accept="image/*" style="display:none;" /></label>
            ${hasBg ? `<button type="button" class="xp-btn" data-act="clearMsBg" data-target="${target}">Reset BG</button>` : ''}
          </div>
        </div>
        <div>
          <div style="font-size:10px;font-weight:700;margin-bottom:3px;">Custom MySpace CSS (optional)</div>
          <textarea class="ms-input" id="dec_css" rows="2" style="width:100%;font-family:monospace;font-size:10px;" placeholder="e.g. .ms-card { border-radius: 10px; }">${esc(dec.customCss || '')}</textarea>
          <button type="button" class="xp-btn blue" data-act="saveCustomCss" data-target="${target}" style="margin-top:4px;align-self:flex-start;">Apply CSS</button>
        </div>
      </div>
    `;
  }

  function renderFriendsEditor(target: 'bot' | 'my' | 'group'): string {
    const list = getActiveFriends(target);
    const lib = libraryChars;
    const title = target === 'group' ? '👥 Group Chat Room Members (up to 8)' : `👥 Edit ${target === 'my' ? 'My' : "Bot's"} Top Friends (up to 8)`;
    return `
      <div class="ms-panel">
        <div class="cp-row">
          <b style="color:#003399;">${title}</b>
          <button type="button" class="xp-btn" data-act="closePanels">Done</button>
        </div>
        <div class="ms-chip-grid">
          ${list.map((f: any, idx: number) => `<button type="button" class="ms-chip on" data-rm-friend="${idx}" data-target="${target}">${esc(f.name)} ×</button>`).join('') || `<span style="font-size:10px;color:#666;">No one added yet.</span>`}
        </div>
        <div class="ms-post-row">
          <input type="text" class="ms-input" id="fr_custom_name" maxlength="32" placeholder="Add custom name…" />
          <button type="button" class="xp-btn blue" data-act="addCustomFriend" data-target="${target}">Add</button>
          <button type="button" class="xp-btn pink" data-act="addRandomFriend" data-target="${target}">🎲 Random</button>
        </div>
        <div>
          <div style="font-size:10px;font-weight:700;margin-bottom:4px;">Pick from your Lumiverse Characters ${lib ? `(${lib.length})` : '(loading…)'}</div>
          ${lib === null
            ? `<span style="font-size:10px;color:#666;">Loading character list…</span>`
            : lib.length
              ? `<div class="ms-chip-grid" style="max-height:110px;overflow-y:auto;">
                  ${lib.map((c: any) => `<button type="button" class="ms-chip${list.some((x: any) => x.id === c.id) ? ' on' : ''}" data-add-lib-friend="${esc(c.id)}" data-target="${target}">+ ${esc(c.name)}</button>`).join('')}
                </div>`
              : `<span style="font-size:10px;color:#666;">No characters found.</span>`}
        </div>
      </div>
    `;
  }

  function renderBulkBar(totalCount: number): string {
    if (!bulkSelectMode || !totalCount) return '';
    return `
      <div class="ms-bulk-bar">
        <span>${selectedImIds.size} selected</span>
        <div style="display:flex;gap:4px;">
          <button type="button" class="xp-btn" data-act="selectAllIm" style="padding:2px 7px !important;font-size:10px !important;">Select All</button>
          <button type="button" class="xp-btn danger" data-act="bulkDeleteIm" ${selectedImIds.size === 0 ? 'disabled' : ''} style="padding:2px 8px !important;font-size:10px !important;">🗑 Delete (${selectedImIds.size})</button>
          <button type="button" class="xp-btn" data-act="toggleBulkIm" style="padding:2px 7px !important;font-size:10px !important;">Cancel</button>
        </div>
      </div>
    `;
  }

  function renderMySpaceHtml(): string {
    const charName = info?.characterName || 'Character';
    const myName = data.myProfile?.displayName || info?.userName || 'You';
    const decor = msTab === 'my' ? data.myDecor : data.botDecor;
    const bgUrl = msTab === 'my' ? myMsBgUrl : botMsBgUrl;
    const fontStack = MS_FONTS.find((f) => f.id === decor.font)?.stack || 'Verdana, Tahoma, sans-serif';
    const customVars = [
      `--ms-font:${fontStack}`,
      `--ms-bstyle:${decor.borderStyle || 'solid'}`,
      decor.accentColor ? `--ms-border:${decor.accentColor};--ms-banner:${decor.accentColor};--ms-subbar:${decor.accentColor};--ms-link:${decor.accentColor}` : '',
      decor.cardColor ? `--ms-card:${decor.cardColor}` : '',
      bgUrl ? `background-image:url('${bgUrl}')` : '',
    ].filter(Boolean).join(';');
    const customCssBlock = decor.customCss ? `<style>#rpc06_overlay .ms-page{}${decor.customCss}</style>` : '';
    const slug = (msTab === 'my' ? myName : msTab === 'inbox' ? 'mail_inbox' : msTab === 'group' ? 'group_chat' : charName).toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'profile';

    let contentHtml = '';

    if (msTab === 'inbox') {
      const mailList = Array.isArray(data.im) ? [...data.im].reverse() : [];
      const mailHtml = mailList.length
        ? mailList.map((m: any) => {
            const checked = selectedImIds.has(m.id);
            return `
              <div class="ms-bul">
                <div style="display:flex;justify-content:space-between;gap:6px;align-items:center;">
                  <div style="display:flex;align-items:center;gap:6px;min-width:0;">
                    ${bulkSelectMode ? `<input type="checkbox" data-pick-im="${esc(m.id)}" ${checked ? 'checked' : ''} style="cursor:pointer;" />` : ''}
                    <div class="ms-bul-subj" style="margin:0;">${m.subject ? esc(m.subject) : m.isNudge ? '🔔 Nudge!' : `Message from ${esc(m.sender)}`}</div>
                  </div>
                  <div style="display:flex;align-items:center;gap:5px;flex:none;">
                    <span style="font-size:9.5px;color:var(--ms-muted);">${esc(formatStamp(m.createdAt))}</span>
                    <button type="button" class="ms-del-mini" data-del-im="${esc(m.id)}" title="Delete message">×</button>
                  </div>
                </div>
                <div class="ms-bul-date"><b>From:</b> ${esc(m.sender)}${m.fromChat ? ' · <span style="color:#003399;font-weight:700;">synced from chat</span>' : ''}</div>
                <div style="white-space:pre-wrap;line-height:1.45;">${esc(m.text)}</div>
              </div>
            `;
          }).join('')
        : `<div style="color:var(--ms-muted);font-style:italic;">Your MySpace Inbox is empty. Tap <b>↻ Pull</b> to grab MySpace/IM cards from your roleplay, or send a message below!</div>`;

      contentHtml = `
        <div class="ms-wrap">
          <div class="ms-box-head">
            <span>📬 MySpace Mail (${mailList.length})</span>
            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              <button type="button" class="xp-btn" data-act="pullChat" ${busy || !currentChatId ? 'disabled' : ''} style="padding:2px 7px !important;font-size:10px !important;">↻ Pull</button>
              ${mailList.length ? `<button type="button" class="xp-btn ${bulkSelectMode ? 'pink' : ''}" data-act="toggleBulkIm" style="padding:2px 7px !important;font-size:10px !important;">☑ Select</button>` : ''}
              <button type="button" class="xp-btn ${data.chatSyncEnabled ? 'blue' : ''}" data-act="toggleChatSync" ${!currentChatId ? 'disabled' : ''} style="padding:2px 7px !important;font-size:10px !important;">${data.chatSyncEnabled ? '🔗 Sync: ON' : '🔗 Sync: OFF'}</button>
            </div>
          </div>
          ${renderBulkBar(mailList.length)}
          ${errText ? `<div class="cp-err">${esc(errText)}</div>` : ''}
          <div class="ms-post-row">
            <input type="text" class="ms-input" id="im_input" maxlength="280" placeholder="Reply to ${esc(charName)} via MySpace Mail…" ${!currentChatId ? 'disabled' : ''} />
            <button type="button" class="xp-btn blue" data-act="sendIm" ${busy || !currentChatId ? 'disabled' : ''}>${busy ? '…' : 'Send'}</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">${mailHtml}</div>
        </div>
      `;
    } else if (msTab === 'group') {
      const members = getActiveFriends('group');
      const gLogs = (data.groupChat || []).length
        ? data.groupChat.map((m: any) => `<div class="im-line"><div class="im-line-body"><span class="im-sender ${m.isUser ? 'u' : 'c'}">${esc(m.sender)}:</span><span>${esc(m.text)}</span></div></div>`).join('')
        : `<div style="color:#666;font-style:italic;font-size:11px;">Say hey to ${esc(members.map((x: any) => x.name).join(', ') || charName)}! Tap <b>👥 Edit Room</b> to invite other Lumiverse characters.</div>`;
      contentHtml = `
        <div class="ms-wrap">
          <div class="ms-box-head">
            <span>💬 Group Room (${members.length})</span>
            <div style="display:flex;gap:4px;">
              <button type="button" class="xp-btn blue" data-open-friends="group" style="padding:2px 7px !important;font-size:10px !important;">👥 Edit Room</button>
              <button type="button" class="xp-btn" data-act="clearGroup" style="padding:2px 6px !important;font-size:10px !important;">Clear</button>
            </div>
          </div>
          ${friendsTarget === 'group' ? renderFriendsEditor('group') : ''}
          <div style="font-size:10px;color:var(--ms-muted);">In room: <b>${esc(members.map((x: any) => x.name).join(', ') || charName)}</b></div>
          ${errText ? `<div class="cp-err">${esc(errText)}</div>` : ''}
          <div class="im-log" id="gc_log" style="margin:0 !important;min-height:220px !important;max-height:300px !important;">${gLogs}</div>
          <div class="ms-post-row">
            <input type="text" class="ms-input" id="gc_input" maxlength="320" placeholder="Send a message to the group…" ${!currentChatId ? 'disabled' : ''} />
            <button type="button" class="xp-btn blue" data-act="sendGroup" ${busy || !currentChatId ? 'disabled' : ''}>${busy ? '…' : 'Send'}</button>
          </div>
        </div>
      `;
    } else if (msTab === 'my') {
      const mp = data.myProfile;
      const myFriends = getActiveFriends('my');
      const myBlinkies = (data.myDecor?.blinkies || []).map((id: string) => BLINKIES.find((b) => b.id === id)).filter(Boolean);
      const isPlayingMy = audio.playingId === 'profile_my';
      const postsHtml = (data.myPosts || []).length
        ? data.myPosts.map((p: any) => {
            const photoDisplay = p.photoUrl ? toDisplayUrl(p.photoUrl) : '';
            return `
              <div class="ms-bul">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <div class="ms-bul-subj" style="margin:0;">${esc(p.subject)}</div>
                  <button type="button" class="ms-del-mini" data-del-post="${esc(p.id)}" title="Delete post">🗑 Del</button>
                </div>
                <div class="ms-bul-date">${esc(formatStamp(p.createdAt))}</div>
                ${photoDisplay ? `<img class="ms-post-photo" src="${photoDisplay}" alt="" loading="lazy" />` : ''}
                ${p.body ? `<div style="margin-bottom:6px;">${esc(p.body)}</div>` : ''}
                <div style="display:flex;flex-direction:column;gap:4px;">
                  ${(p.comments || []).map((c: any) => `<div class="ms-cmt"><span class="ms-cmt-who">${esc(c.author)}:</span><span>${esc(c.text)}</span></div>`).join('')}
                </div>
              </div>
            `;
          }).join('')
        : `<div style="color:var(--ms-muted);font-style:italic;">Post a status or picture above—${esc(charName)}, your Top Friends, and random 2006 MySpace NPCs will comment!</div>`;

      const draftPhotoDisplay = draftPostPhoto ? toDisplayUrl(draftPostPhoto) : '';

      contentHtml = `
        ${data.myDecor?.marquee ? `<div class="ms-marquee">✦ ${esc(data.myDecor.marquee)} ✦</div>` : ''}
        <div class="ms-wrap">
          ${errText ? `<div class="cp-err">${esc(errText)}</div>` : ''}
          ${decorTarget === 'my' ? renderDecorPanel('my') : ''}
          ${friendsTarget === 'my' ? renderFriendsEditor('my') : ''}
          <div class="ms-card">
            <div class="ms-head">
              ${myPfpUrl ? `<img class="ms-pfp" src="${myPfpUrl}" alt="" />` : `<div class="ms-pfp">⭐</div>`}
              <div style="flex:1;min-width:0;">
                <div class="ms-name">${esc(myName)}</div>
                <div style="font-size:10px;color:var(--ms-muted);margin-top:2px;"><b>Status:</b> ${esc(mp.status)}</div>
                <div style="font-size:10px;color:var(--ms-muted);"><b>Mood:</b> ${esc(mp.mood)}</div>
                <div style="display:flex;gap:4px;margin-top:5px;flex-wrap:wrap;">
                  <button type="button" class="xp-btn pink" data-open-decor="my">🎨 Decorate</button>
                  <button type="button" class="xp-btn" data-act="toggleMyEdit">✏️ Edit / Pic</button>
                </div>
              </div>
            </div>
            ${editingMyInfo ? `
              <div style="display:flex;flex-direction:column;gap:5px;border-top:1px dashed var(--ms-border);padding-top:7px;">
                <div style="display:flex;gap:6px;align-items:center;">
                  <label class="xp-btn" style="cursor:pointer;">📷 Set Profile Pic<input type="file" id="my_pfp_file" accept="image/*" style="display:none;" /></label>
                  ${myPfpUrl ? `<button type="button" class="xp-btn" data-act="clearMyPfp">Remove Pic</button>` : ''}
                </div>
                <input type="text" class="ms-input" id="mp_name" value="${esc(mp.displayName)}" placeholder="Display Name" />
                <div class="ms-post-row">
                  <input type="text" class="ms-input" id="mp_mood" value="${esc(mp.mood)}" placeholder="Mood" />
                  <input type="text" class="ms-input" id="mp_status" value="${esc(mp.status)}" placeholder="Status" />
                </div>
                <input type="text" class="ms-input" id="mp_about" value="${esc(mp.aboutMe)}" placeholder="About Me…" />
                <button type="button" class="xp-btn blue" data-act="saveMyProfile">Save My Profile</button>
              </div>` : ''}
            <div class="ms-song">
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">♫ ${esc(mp.songTitle)} — ${esc(mp.songArtist)}</span>
              <button type="button" class="ms-song-btn" data-play-profile="my">${isPlayingMy ? '■ Stop' : '▶ Play'}</button>
            </div>
            ${mp.aboutMe ? `<div style="font-size:11px;">${esc(mp.aboutMe)}</div>` : ''}
            ${myBlinkies.length ? `<div class="ms-blinkies">${myBlinkies.map((b: any) => `<span class="ms-blinky" style="background:${b.bg};color:${b.color};">${b.label}</span>`).join('')}</div>` : ''}
          </div>

          <div class="ms-card">
            <div class="ms-box-head"><span>✍️ Post a Status or Photo</span></div>
            <input type="text" class="ms-input" id="up_subj" maxlength="80" placeholder="Subject (e.g. new pic!! / bored af)" />
            <textarea class="ms-input" id="up_body" rows="2" maxlength="500" placeholder="What's on your mind?"></textarea>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <label class="xp-btn" style="cursor:pointer;">📷 Add Pic<input type="file" id="up_photo_file" accept="image/*" style="display:none;" /></label>
              ${draftPhotoDisplay ? `<button type="button" class="xp-btn" data-act="clearDraftPhoto">× Remove Pic</button>` : ''}
            </div>
            ${draftPhotoDisplay ? `
              <img class="ms-post-photo" src="${draftPhotoDisplay}" alt="" style="max-height:160px !important;" />
              <input type="text" class="ms-input" id="up_caption" value="${esc(draftPostCaption)}" maxlength="180" placeholder="(Optional) Describe the pic so char & NPCs react to it!" />
            ` : ''}
            <button type="button" class="xp-btn blue" data-act="submitUserPost" ${busy || !currentChatId ? 'disabled' : ''}>${busy ? 'Posting & waiting for comments…' : '★ Post to MySpace'}</button>
          </div>

          <div class="ms-card">
            <div class="ms-box-head"><span>My Posts & Comments (${(data.myPosts || []).length})</span></div>
            <div class="ms-posts-scroll">${postsHtml}</div>
          </div>

          <div class="ms-card">
            <div class="ms-box-head">
              <span>My Top Friends (${myFriends.length})</span>
              <button type="button" class="xp-btn" data-open-friends="my" style="padding:2px 7px !important;font-size:10px !important;">👥 Edit</button>
            </div>
            <div class="ms-friends">${renderFriendsGrid(myFriends)}</div>
          </div>
          <div class="ms-hits">Profile Views: <b>${String(mp.hits || 420).padStart(6, '0')}</b></div>
        </div>
      `;
    } else {
      const p = data.profile;
      const botFriends = getActiveFriends('bot');
      const botBlinkies = (data.botDecor?.blinkies || []).map((id: string) => BLINKIES.find((b) => b.id === id)).filter(Boolean);
      const isPlayingBot = audio.playingId === 'profile_bot';
      const pfp = info?.characterImageId
        ? `<img class="ms-pfp" src="/api/v1/images/${encodeURIComponent(info.characterImageId)}" alt="" />`
        : `<div class="ms-pfp">👤</div>`;
      const buls = (data.bulletins || []).length
        ? data.bulletins.slice(0, 6).map((b: any) => `<div class="ms-bul"><div class="ms-bul-subj">${esc(b.subject)}</div><div class="ms-bul-date">${esc(formatStamp(b.createdAt))}</div><div>${esc(b.body)}</div></div>`).join('')
        : `<div style="color:var(--ms-muted);font-style:italic;">No bulletins yet—hit <b>↻ Refresh</b> to generate ${esc(charName)}'s 2006 MySpace!</div>`;
      const wall = (data.wall || []).length
        ? data.wall.slice(0, 12).map((w: any) => `<div class="ms-cmt"><span class="ms-cmt-who">${esc(w.author)} · ${esc(formatStamp(w.createdAt))}</span><span>${esc(w.text)}</span></div>`).join('')
        : `<div style="color:var(--ms-muted);font-style:italic;">Be the first to leave a comment on ${esc(charName)}'s wall!</div>`;

      contentHtml = `
        ${data.botDecor?.marquee ? `<div class="ms-marquee">✦ ${esc(data.botDecor.marquee)} ✦</div>` : ''}
        <div class="ms-wrap">
          ${errText ? `<div class="cp-err">${esc(errText)}</div>` : ''}
          ${decorTarget === 'bot' ? renderDecorPanel('bot') : ''}
          ${friendsTarget === 'bot' ? renderFriendsEditor('bot') : ''}
          <div class="ms-card">
            <div class="ms-head">
              ${pfp}
              <div style="flex:1;min-width:0;">
                <div class="ms-name">${esc(charName)}</div>
                <div class="ms-online"><i></i> ONLINE NOW!</div>
                <div style="font-size:10px;color:var(--ms-muted);margin-top:3px;"><b>Mood:</b> ${esc(p.mood)}</div>
                <div style="font-size:10px;color:var(--ms-muted);"><b>Status:</b> ${esc(p.status)}</div>
                <button type="button" class="xp-btn pink" data-open-decor="bot" style="margin-top:5px;">🎨 Decorate ${esc(charName)}'s Page</button>
              </div>
            </div>
            <div class="ms-song">
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">♫ ${esc(p.songTitle)} — ${esc(p.songArtist)}</span>
              <button type="button" class="ms-song-btn" data-play-profile="bot">${isPlayingBot ? '■ Stop' : '▶ Play'}</button>
            </div>
            ${p.aboutMe ? `<div style="font-size:11px;">${esc(p.aboutMe)}</div>` : ''}
            ${botBlinkies.length ? `<div class="ms-blinkies">${botBlinkies.map((b: any) => `<span class="ms-blinky" style="background:${b.bg};color:${b.color};">${b.label}</span>`).join('')}</div>` : ''}
          </div>

          <div class="ms-card">
            <div class="ms-box-head">
              <span>${esc(charName)}'s Top Friends (${botFriends.length})</span>
              <button type="button" class="xp-btn" data-open-friends="bot" style="padding:2px 7px !important;font-size:10px !important;">👥 Edit</button>
            </div>
            <div class="ms-friends">${renderFriendsGrid(botFriends)}</div>
          </div>

          <div class="ms-card">
            <div class="ms-box-head"><span>Recent Bulletins</span></div>
            ${buls}
          </div>

          <div class="ms-card">
            <div class="ms-box-head"><span>Friends Comments (${(data.wall || []).length})</span></div>
            <div class="ms-post-row">
              <input type="text" class="ms-input" id="ms_wall_input" maxlength="320" placeholder="Leave a comment on ${esc(charName)}'s wall…" ${!currentChatId ? 'disabled' : ''} />
              <button type="button" class="xp-btn blue" data-act="postWall" ${busy || !currentChatId ? 'disabled' : ''}>${busy ? '…' : 'Post'}</button>
            </div>
            ${wall}
          </div>
          <div class="ms-hits">Profile Hits: <b>${String(p.hits || 1337).padStart(6, '0')}</b></div>
        </div>
      `;
    }

    return `
      ${customCssBlock}
      <div class="ie-bar">
        <span style="font-size:10px;font-weight:700;color:#444;">Address</span>
        <div class="ie-url">http://www.myspace.com/${esc(slug)}</div>
        <button type="button" class="xp-btn blue" data-act="syncMySpace" ${busy || !currentChatId ? 'disabled' : ''}>${busy ? '…' : '↻ Refresh'}</button>
      </div>
      <div class="ms-page" data-mstheme="${esc(decor.theme || 'classic')}" style="${customVars}">
        ${decor.sparkles ? `<div class="ms-sparkles"></div>` : ''}
        <div class="ms-banner">
          <div class="ms-logo">MySpace<span>.com — a place for friends</span></div>
        </div>
        <div class="ms-subnav">
          <button type="button" class="ms-tab-link${msTab === 'bot' ? ' on' : ''}" data-ms-tab="bot">👤 ${esc(charName)}</button>
          <button type="button" class="ms-tab-link${msTab === 'my' ? ' on' : ''}" data-ms-tab="my">★ My Page</button>
          <button type="button" class="ms-tab-link${msTab === 'inbox' ? ' on' : ''}" data-ms-tab="inbox">📬 Inbox${(data.im || []).length ? ` (${data.im.length})` : ''}</button>
          <button type="button" class="ms-tab-link${msTab === 'group' ? ' on' : ''}" data-ms-tab="group">💬 Group</button>
        </div>
        ${contentHtml}
      </div>
    `;
  }

  function renderMessengerHtml(): string {
    const charName = info?.characterName || 'Character';
    const imList = Array.isArray(data.im) ? data.im : [];
    const imLines = imList.length
      ? imList.map((m: any) => {
          const checked = selectedImIds.has(m.id);
          const chk = bulkSelectMode ? `<input type="checkbox" data-pick-im="${esc(m.id)}" ${checked ? 'checked' : ''} style="margin-top:3px;cursor:pointer;flex:none;" />` : '';
          const delBtn = `<button type="button" class="ms-del-mini" data-del-im="${esc(m.id)}" title="Delete message">×</button>`;
          return m.isNudge
            ? `<div class="im-line">${chk}<div class="im-nudge-line">— ${esc(m.sender)} just sent a Nudge! —</div>${delBtn}</div>`
            : `<div class="im-line">${chk}<div class="im-line-body"><span class="im-sender ${m.isUser ? 'u' : 'c'}">${esc(m.sender)}:</span>${m.subject ? `<b>[${esc(m.subject)}]</b> ` : ''}<span style="white-space:pre-wrap;">${esc(m.text)}</span>${m.fromChat ? `<span class="im-sync-tag">from chat</span>` : ''}</div>${delBtn}</div>`;
        }).join('')
      : `<div style="color:#666;font-style:italic;font-size:11.5px;">Start an IM chat with ${esc(charName)}—or tap <b>↻ Pull</b> above to import MySpace/IM cards from your main chat!</div>`;
    return `
      <div class="im-wrap">
        <div class="im-away">
          <span><b>Away:</b> ${esc(data.profile?.awayMsg || 'online')}</span>
          <div style="display:flex;gap:4px;flex-wrap:wrap;">
            <button type="button" class="xp-btn" data-act="pullChat" ${busy || !currentChatId ? 'disabled' : ''} style="padding:2px 6px !important;font-size:10px !important;">↻ Pull</button>
            ${imList.length ? `<button type="button" class="xp-btn ${bulkSelectMode ? 'pink' : ''}" data-act="toggleBulkIm" style="padding:2px 6px !important;font-size:10px !important;">☑ Select</button>` : ''}
            <button type="button" class="xp-btn ${data.chatSyncEnabled ? 'blue' : ''}" data-act="toggleChatSync" ${!currentChatId ? 'disabled' : ''} style="padding:2px 7px !important;font-size:10px !important;">${data.chatSyncEnabled ? '🔗 2-Way: ON' : '🔗 2-Way: OFF'}</button>
            ${imList.length ? `<button type="button" class="xp-btn" data-act="clearIm" style="padding:2px 6px !important;font-size:10px !important;">Clear</button>` : ''}
          </div>
        </div>
        ${bulkSelectMode && imList.length ? `<div style="padding:6px 7px 0;">${renderBulkBar(imList.length)}</div>` : ''}
        ${errText ? `<div class="cp-err" style="margin:6px 7px 0;">${esc(errText)}</div>` : ''}
        <div class="im-log" id="im_log">${imLines}</div>
        <div class="im-bar">
          <input type="text" class="ms-input" id="im_input" maxlength="280" placeholder="Send an IM to ${esc(charName)}…" ${!currentChatId ? 'disabled' : ''} />
          <button type="button" class="xp-btn" data-act="nudge" ${busy || !currentChatId ? 'disabled' : ''}>🔔 Nudge</button>
          <button type="button" class="xp-btn blue" data-act="sendIm" ${busy || !currentChatId ? 'disabled' : ''}>${busy ? '…' : 'Send'}</button>
        </div>
      </div>
    `;
  }

  function renderWinampHtml(): string {
    if (trackIdx >= playlist.length) trackIdx = Math.max(0, playlist.length - 1);
    const tr = playlist[trackIdx];
    const isPlaying = Boolean(tr && audio.playingId === tr.id);
    return `
      <div class="wa-wrap">
        <div class="wa-screen">
          <div style="display:flex;justify-content:space-between;font-size:10px;opacity:0.8;">
            <span>WINAMP 5.24</span><span>${tr ? (tr.audioUrl ? 'LOCAL MP3' : 'SYNTH PLACEHOLDER') : 'EMPTY'}</span>
          </div>
          <div style="font-size:12.5px;font-weight:700;">${tr ? esc(`${tr.title} — ${tr.artist}`) : 'No tracks in playlist'}</div>
          <div class="wa-eq${isPlaying ? ' playing' : ''}"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        </div>
        <div style="display:flex;gap:5px;justify-content:center;flex-wrap:wrap;">
          <button type="button" class="xp-btn" data-act="waPrev" ${!playlist.length ? 'disabled' : ''}>⏮ Prev</button>
          <button type="button" class="xp-btn blue" data-act="waPlay" ${!playlist.length ? 'disabled' : ''}>${isPlaying ? '■ Stop' : '▶ Play'}</button>
          <button type="button" class="xp-btn" data-act="waNext" ${!playlist.length ? 'disabled' : ''}>Next ⏭</button>
          <label class="xp-btn pink" style="cursor:pointer;">📁 Add MP3<input type="file" id="wa_upload" accept="audio/*" style="display:none;" /></label>
          <button type="button" class="xp-btn danger" data-act="waClearAll" ${!playlist.length ? 'disabled' : ''}>🗑 Clear All</button>
          <button type="button" class="xp-btn" data-act="waReset" title="Restore default placeholder songs">↺ Defaults</button>
        </div>
        <div style="display:flex;gap:6px;justify-content:center;">
          <button type="button" class="xp-btn" data-set-song="my" ${!currentChatId || !tr ? 'disabled' : ''}>★ Set My Song</button>
          <button type="button" class="xp-btn" data-set-song="bot" ${!currentChatId || !tr ? 'disabled' : ''}>👤 Set Bot Song</button>
        </div>
        <div style="font-size:10px;opacity:0.68;text-align:center;">
          Note: Default tracks are retro synth placeholders (no real audio uploaded). Use <b>📁 Add MP3</b> for your own songs.
        </div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          ${playlist.map((t, i) => `
            <div class="wa-track${i === trackIdx ? ' on' : ''}">
              <button type="button" data-pick-track="${i}" style="flex:1;text-align:left;background:transparent;border:0;color:inherit;font:inherit;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${i + 1}. ${esc(t.title)} — ${esc(t.artist)}${t.audioUrl ? ' [MP3]' : ''}</button>
              <button type="button" class="wa-del-btn" data-del-track="${i}" title="Delete song">🗑 Del</button>
            </div>
          `).join('') || `<div style="text-align:center;opacity:0.6;font-size:11px;padding:12px;">Playlist empty—upload an MP3 or click ↺ Defaults!</div>`}
        </div>
      </div>
    `;
  }

  function renderControlPanelHtml(): string {
    return `
      <div class="cp-wrap">
        <div class="cp-card">
          <div class="cp-title">Connection Profile</div>
          ${!connections.length
            ? `<div class="cp-err">No Lumiverse connections found. Add an API connection in Settings → Connections first.</div>`
            : `<select class="cp-select" id="cp_conn">
                <option value="" ${!settings.connectionId ? 'selected' : ''}>Active / Default Connection</option>
                ${connections.map((c) => `<option value="${esc(c.id)}" ${settings.connectionId === c.id ? 'selected' : ''}>${esc(c.name)}${c.model ? ` (${esc(c.model)})` : ''}${c.isDefault ? ' ★' : ''}</option>`).join('')}
              </select>`}
        </div>
        <div class="cp-card">
          <div class="cp-title">Desktop Wallpaper</div>
          <div class="cp-wp-grid">
            ${([['bliss', '🌿 Bliss Hill'], ['midnight', '🌌 XP Midnight'], ['pink06', '💖 Y2K Pink'], ['matrix', '🟩 Matrix Grid']] as Array<[WallpaperId, string]>).map(([id, lbl]) =>
              `<button type="button" class="xp-btn${settings.wallpaper === id ? ' blue' : ''}" data-set-wp="${id}">${lbl}</button>`
            ).join('')}
          </div>
          <div style="display:flex;gap:6px;align-items:center;margin-top:4px;">
            <label class="xp-btn pink" style="cursor:pointer;">🖼️ Upload Wallpaper<input type="file" id="cp_wp_file" accept="image/*" style="display:none;" /></label>
            ${customWpUrl ? `<button type="button" class="xp-btn" data-act="clearWp">Reset</button>` : ''}
          </div>
        </div>
        <div class="cp-card">
          <div class="cp-title">Chat Sync & Notifications</div>
          <div class="cp-row">
            <span>2-Way Sync (Cute HTML IMs in chat)</span>
            <button type="button" class="xp-btn${data.chatSyncEnabled ? ' blue' : ''}" data-act="toggleChatSync" ${!currentChatId ? 'disabled' : ''}>${data.chatSyncEnabled ? 'ON' : 'OFF'}</button>
          </div>
          <div class="cp-row">
            <span>MSN Pop-Up Toast + Chime</span>
            <button type="button" class="xp-btn${settings.imToastEnabled ? ' blue' : ''}" data-act="toggleToast">${settings.imToastEnabled ? 'ON' : 'OFF'}</button>
          </div>
          <div class="cp-row">
            <span>MySpace Context Prompt Injection</span>
            <button type="button" class="xp-btn${data.injectEnabled ? ' blue' : ''}" data-act="toggleInject" ${!currentChatId ? 'disabled' : ''}>${data.injectEnabled ? 'ON' : 'OFF'}</button>
          </div>
        </div>
        <div class="cp-card">
          <div class="cp-title">2006 Writing Vibe & Pill</div>
          <div class="cp-row">
            <button type="button" class="xp-btn${settings.slangMode === 'y2k' ? ' blue' : ''}" style="flex:1;" data-set-slang="y2k">Authentic '06</button>
            <button type="button" class="xp-btn${settings.slangMode === 'natural' ? ' blue' : ''}" style="flex:1;" data-set-slang="natural">Natural</button>
          </div>
          <div class="cp-row">
            <span>Floating Circular PC Button</span>
            <button type="button" class="xp-btn${!pillHidden ? ' blue' : ''}" data-act="togglePill">${pillHidden ? 'Hidden' : 'Shown'}</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderWindow(preserveScroll = true) {
    try {
      applyWallpaper();
      if (activeApp === 'desktop') {
        winEl.classList.remove('open');
        taskMidEl.innerHTML = '';
        lastRenderedApp = 'desktop';
        return;
      }

      const charName = info?.characterName || 'Character';
      let nextHtml = '';

      if (activeApp === 'myspace') {
        winTitleEl.textContent = "Internet Explorer — MySpace '06";
        nextHtml = renderMySpaceHtml();
      } else if (activeApp === 'messenger') {
        winTitleEl.textContent = `Messenger — ${charName}`;
        nextHtml = renderMessengerHtml();
      } else if (activeApp === 'winamp') {
        winTitleEl.textContent = "Winamp '06";
        nextHtml = renderWinampHtml();
      } else if (activeApp === 'eightball') {
        winTitleEl.textContent = 'Magic 8-Ball.exe';
        nextHtml = `
          <div class="eb-wrap">
            <div style="font-size:12px;opacity:0.85;">Ask the Magic 8-Ball anything about your RP…</div>
            <div class="eb-orb"><div class="eb-tri">${esc(eightBallAns)}</div></div>
            <div class="ms-post-row" style="width:100%;max-width:320px;">
              <input type="text" class="ms-input" id="eb_q" placeholder="Will they confess tonight?" />
              <button type="button" class="xp-btn pink" data-act="shake8">Shake!</button>
            </div>
          </div>
        `;
      } else if (activeApp === 'notepad') {
        winTitleEl.textContent = 'Notepad — scratchpad.txt';
        nextHtml = `<textarea class="np-area" id="np_area" placeholder="Jot down secret plot ideas or lyrics…">${esc(data.notes || '')}</textarea>`;
      } else {
        winTitleEl.textContent = "Control Panel — LumiOS '06";
        nextHtml = renderControlPanelHtml();
      }

      const appChanged = lastRenderedApp !== activeApp;
      const htmlChanged = nextHtml !== lastRenderedHtml;

      if (htmlChanged) {
        const prevScroll = preserveScroll && !appChanged ? winBodyEl.scrollTop : 0;
        winBodyEl.innerHTML = nextHtml;
        lastRenderedHtml = nextHtml;

        if (activeApp === 'messenger' && !bulkSelectMode) {
          const log = winBodyEl.querySelector('#im_log');
          if (log) log.scrollTop = log.scrollHeight;
        } else if (activeApp === 'myspace' && msTab === 'group') {
          const log = winBodyEl.querySelector('#gc_log');
          if (log) log.scrollTop = log.scrollHeight;
        } else {
          winBodyEl.scrollTop = prevScroll;
        }
      }

      lastRenderedApp = activeApp;
      winEl.classList.add('open');

      const shortLbl: Record<Exclude<AppId, 'desktop'>, string> = {
        myspace: "🌐 MySpace '06",
        messenger: '💬 Messenger',
        winamp: '🎵 Winamp',
        eightball: '🎱 8-Ball',
        notepad: '📝 Notepad',
        control: '⚙️ Control Panel',
      };
      taskMidEl.innerHTML = `<button type="button" class="pc-task-item" data-act="desktop">${shortLbl[activeApp]}</button>`;
    } catch (err: any) {
      console.error("[LumiOS '06] Render error:", err);
      winBodyEl.innerHTML = `<div class="cp-err" style="margin:12px;">Something went wrong rendering this window: ${esc(err?.message || err)}</div>`;
      winEl.classList.add('open');
    }
  }

  async function saveDecor(target: 'bot' | 'my', patch: any) {
    const prev = target === 'my' ? data.myDecor : data.botDecor;
    const next = { ...prev, ...patch };
    if (target === 'my') data.myDecor = next;
    else data.botDecor = next;
    renderWindow(true);
    if (!currentChatId) return;
    void rpc('rpc06_save_decor', { chatId: currentChatId, target, decor: next }, 12000).catch(() => {});
  }

  async function saveFriends(target: 'bot' | 'my' | 'group', list: any[]) {
    if (target === 'my') data.myTopFriends = list;
    else if (target === 'group') data.groupMembers = list;
    else data.botTopFriends = list;
    renderWindow(true);
    if (!currentChatId) return;
    void rpc('rpc06_save_friends', { chatId: currentChatId, target, friends: list }, 12000).catch(() => {});
  }

  async function loadPC() {
    if (loadingPC) return;
    if (!currentChatId) currentChatId = detectChatIdFromUrl();
    loadingPC = true;
    try {
      const res = await rpc('rpc06_load', { chatId: currentChatId || '' }, 15000);
      connections = Array.isArray(res?.connections) ? res.connections : [];
      if (res?.settings) settings = { ...settings, ...res.settings };
      info = res?.info || null;
      if (res?.data) data = res.data;
      errText = '';
    } catch (err: any) {
      errText = err?.message || String(err);
    } finally {
      loadingPC = false;
      if (isOpen) renderWindow(true);
    }
  }

  function openPC(startApp?: AppId) {
    isOpen = true;
    busy = false;
    if (startApp) activeApp = startApp;
    overlay.classList.add('open');
    startClock();
    renderWindow(true);
    void loadPC();
  }

  function closePC() {
    isOpen = false;
    busy = false;
    overlay.classList.remove('open');
    stopClock();
    audio.stop();
  }

  overlay.addEventListener('click', async (e) => {
    const target = e.target as HTMLElement;

    const openBtn = target?.closest?.('[data-open]') as HTMLElement | null;
    if (openBtn) {
      activeApp = openBtn.dataset.open as AppId;
      decorTarget = null;
      friendsTarget = null;
      bulkSelectMode = false;
      selectedImIds.clear();
      errText = '';
      renderWindow(false);
      return;
    }

    const msTabBtn = target?.closest?.('[data-ms-tab]') as HTMLElement | null;
    if (msTabBtn) {
      msTab = msTabBtn.dataset.msTab as MySpaceTab;
      decorTarget = null;
      friendsTarget = null;
      bulkSelectMode = false;
      selectedImIds.clear();
      errText = '';
      renderWindow(false);
      return;
    }

    const delImBtn = target?.closest?.('[data-del-im]') as HTMLElement | null;
    if (delImBtn && currentChatId) {
      const id = delImBtn.dataset.delIm!;
      selectedImIds.delete(id);
      const res = await rpc('rpc06_delete_im', { chatId: currentChatId, ids: [id] }, 12000).catch(() => null);
      if (Array.isArray(res?.im)) data.im = res.im;
      renderWindow(true);
      return;
    }

    const delPostBtn = target?.closest?.('[data-del-post]') as HTMLElement | null;
    if (delPostBtn && currentChatId) {
      const postId = delPostBtn.dataset.delPost!;
      const res = await rpc('rpc06_delete_post', { chatId: currentChatId, postId }, 12000).catch(() => null);
      if (Array.isArray(res?.myPosts)) data.myPosts = res.myPosts;
      renderWindow(true);
      return;
    }

    const playProf = target?.closest?.('[data-play-profile]') as HTMLElement | null;
    if (playProf) {
      const which = playProf.dataset.playProfile === 'my' ? 'my' : 'bot';
      const id = `profile_${which}`;
      if (audio.playingId === id) { audio.stop(); }
      else {
        const songUrl = which === 'my' ? data.myProfile?.songUrl : data.profile?.songUrl;
        const base = playlist[which === 'my' ? 2 : 0] || DEFAULT_PLAYLIST[0];
        audio.play({ ...base, id, audioUrl: songUrl || undefined });
      }
      renderWindow(true);
      return;
    }

    const openDecor = target?.closest?.('[data-open-decor]') as HTMLElement | null;
    if (openDecor) {
      const t = openDecor.dataset.openDecor === 'my' ? 'my' : 'bot';
      decorTarget = decorTarget === t ? null : t;
      friendsTarget = null;
      renderWindow(true);
      return;
    }

    const openFr = target?.closest?.('[data-open-friends]') as HTMLElement | null;
    if (openFr) {
      const t = openFr.dataset.openFriends as 'bot' | 'my' | 'group';
      friendsTarget = friendsTarget === t ? null : t;
      decorTarget = null;
      renderWindow(true);
      if (friendsTarget) void ensureLibraryChars();
      return;
    }

    const decTheme = target?.closest?.('[data-decor-theme]') as HTMLElement | null;
    if (decTheme) {
      void saveDecor(decTheme.dataset.target === 'my' ? 'my' : 'bot', { theme: decTheme.dataset.decorTheme, accentColor: '', cardColor: '' });
      return;
    }

    const decFont = target?.closest?.('[data-decor-font]') as HTMLElement | null;
    if (decFont) {
      void saveDecor(decFont.dataset.target === 'my' ? 'my' : 'bot', { font: decFont.dataset.decorFont });
      return;
    }

    const decBorder = target?.closest?.('[data-decor-border]') as HTMLElement | null;
    if (decBorder) {
      void saveDecor(decBorder.dataset.target === 'my' ? 'my' : 'bot', { borderStyle: decBorder.dataset.decorBorder });
      return;
    }

    const blinkyBtn = target?.closest?.('[data-toggle-blinky]') as HTMLElement | null;
    if (blinkyBtn) {
      const t = blinkyBtn.dataset.target === 'my' ? 'my' : 'bot';
      const id = blinkyBtn.dataset.toggleBlinky!;
      const cur: string[] = (t === 'my' ? data.myDecor?.blinkies : data.botDecor?.blinkies) || [];
      void saveDecor(t, { blinkies: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] });
      return;
    }

    const rmFr = target?.closest?.('[data-rm-friend]') as HTMLElement | null;
    if (rmFr) {
      const t = rmFr.dataset.target as 'bot' | 'my' | 'group';
      const list = [...getActiveFriends(t)];
      list.splice(Number(rmFr.dataset.rmFriend), 1);
      void saveFriends(t, list);
      return;
    }

    const addLib = target?.closest?.('[data-add-lib-friend]') as HTMLElement | null;
    if (addLib) {
      const t = addLib.dataset.target as 'bot' | 'my' | 'group';
      const cid = addLib.dataset.addLibFriend!;
      const list = [...getActiveFriends(t)];
      const existingIdx = list.findIndex((x: any) => x.id === cid);
      if (existingIdx >= 0) {
        list.splice(existingIdx, 1);
        void saveFriends(t, list);
      } else if (list.length < 8) {
        const ch = (libraryChars || []).find((c: any) => c.id === cid);
        if (ch) void saveFriends(t, [...list, ch]);
      }
      return;
    }

    const delTr = target?.closest?.('[data-del-track]') as HTMLElement | null;
    if (delTr) {
      const idx = Number(delTr.dataset.delTrack);
      const removed = playlist[idx];
      if (removed && audio.playingId === removed.id) audio.stop();
      playlist.splice(idx, 1);
      if (trackIdx >= playlist.length) trackIdx = Math.max(0, playlist.length - 1);
      persistPlaylist();
      renderWindow(true);
      return;
    }

    const pickTrack = target?.closest?.('[data-pick-track]') as HTMLElement | null;
    if (pickTrack) {
      trackIdx = Number(pickTrack.dataset.pickTrack) || 0;
      if (playlist[trackIdx]) audio.play(playlist[trackIdx]);
      renderWindow(true);
      return;
    }

    const setSongBtn = target?.closest?.('[data-set-song]') as HTMLElement | null;
    if (setSongBtn && currentChatId && playlist[trackIdx]) {
      const tr = playlist[trackIdx];
      const res = await rpc('rpc06_set_song', { chatId: currentChatId, target: setSongBtn.dataset.setSong, songTitle: tr.title, songArtist: tr.artist, songUrl: tr.audioUrl || '' }, 12000).catch(() => null);
      if (res?.profile) data.profile = res.profile;
      if (res?.myProfile) data.myProfile = res.myProfile;
      renderWindow(true);
      return;
    }

    const wpBtn = target?.closest?.('[data-set-wp]') as HTMLElement | null;
    if (wpBtn) {
      settings.wallpaper = wpBtn.dataset.setWp as WallpaperId;
      renderWindow(true);
      void rpc('rpc06_save_settings', { settings: { wallpaper: settings.wallpaper } }, 12000).catch(() => {});
      return;
    }

    const slangBtn = target?.closest?.('[data-set-slang]') as HTMLElement | null;
    if (slangBtn) {
      settings.slangMode = slangBtn.dataset.setSlang === 'natural' ? 'natural' : 'y2k';
      renderWindow(true);
      void rpc('rpc06_save_settings', { settings: { slangMode: settings.slangMode } }, 12000).catch(() => {});
      return;
    }

    const actBtn = target?.closest?.('[data-act]') as HTMLElement | null;
    if (!actBtn) return;
    const act = actBtn.dataset.act;

    if (act === 'closePC') { closePC(); }
    else if (act === 'desktop') { activeApp = 'desktop'; renderWindow(false); }
    else if (act === 'closePanels') { decorTarget = null; friendsTarget = null; renderWindow(true); }
    else if (act === 'toggleMyEdit') { editingMyInfo = !editingMyInfo; renderWindow(true); }
    else if (act === 'clearMyPfp') { myPfpUrl = ''; try { localStorage.removeItem(MY_PFP_KEY); } catch {} renderWindow(true); }
    else if (act === 'clearDraftPhoto') { draftPostPhoto = ''; draftPostCaption = ''; renderWindow(true); }
    else if (act === 'toggleBulkIm') {
      bulkSelectMode = !bulkSelectMode;
      selectedImIds.clear();
      renderWindow(true);
    }
    else if (act === 'selectAllIm') {
      const all = Array.isArray(data.im) ? data.im : [];
      if (selectedImIds.size === all.length) selectedImIds.clear();
      else all.forEach((m: any) => selectedImIds.add(m.id));
      renderWindow(true);
    }
    else if (act === 'bulkDeleteIm' && currentChatId && selectedImIds.size > 0) {
      const ids = [...selectedImIds];
      selectedImIds.clear();
      bulkSelectMode = false;
      const res = await rpc('rpc06_delete_im', { chatId: currentChatId, ids }, 12000).catch(() => null);
      if (Array.isArray(res?.im)) data.im = res.im;
      renderWindow(true);
    }
    else if (act === 'toggleSparkles') {
      const t = actBtn.dataset.target === 'my' ? 'my' : 'bot';
      const cur = Boolean((t === 'my' ? data.myDecor : data.botDecor)?.sparkles);
      void saveDecor(t, { sparkles: !cur });
    }
    else if (act === 'resetColors') {
      void saveDecor(actBtn.dataset.target === 'my' ? 'my' : 'bot', { accentColor: '', cardColor: '' });
    }
    else if (act === 'saveMarquee') {
      const inp = overlay.querySelector('#dec_marquee') as HTMLInputElement | null;
      void saveDecor(actBtn.dataset.target === 'my' ? 'my' : 'bot', { marquee: inp?.value?.trim() || '' });
    }
    else if (act === 'saveCustomCss') {
      const inp = overlay.querySelector('#dec_css') as HTMLTextAreaElement | null;
      void saveDecor(actBtn.dataset.target === 'my' ? 'my' : 'bot', { customCss: inp?.value || '' });
    }
    else if (act === 'clearMsBg') {
      const t = actBtn.dataset.target === 'my' ? 'my' : 'bot';
      if (t === 'my') { myMsBgUrl = ''; try { localStorage.removeItem(MY_BG_KEY); } catch {} }
      else { botMsBgUrl = ''; try { localStorage.removeItem(BOT_BG_KEY); } catch {} }
      renderWindow(true);
    }
    else if (act === 'addCustomFriend') {
      const t = actBtn.dataset.target as 'bot' | 'my' | 'group';
      const inp = overlay.querySelector('#fr_custom_name') as HTMLInputElement | null;
      const name = inp?.value?.trim();
      const list = [...getActiveFriends(t)];
      if (name && list.length < 8) {
        if (inp) inp.value = '';
        void saveFriends(t, [...list, { id: `c_${Date.now()}`, name, emoji: '★' }]);
      }
    }
    else if (act === 'addRandomFriend') {
      const t = actBtn.dataset.target as 'bot' | 'my' | 'group';
      const list = [...getActiveFriends(t)];
      const pool = RANDOM_06_FRIENDS.filter((r) => !list.some((x: any) => x.name === r.name));
      if (pool.length && list.length < 8) {
        const pick = pool[Math.floor(Math.random() * pool.length)];
        void saveFriends(t, [...list, { id: `r_${Date.now()}`, name: pick.name, emoji: pick.emoji }]);
      }
    }
    else if (act === 'saveMyProfile' && currentChatId) {
      const myProfile = {
        displayName: (overlay.querySelector('#mp_name') as HTMLInputElement)?.value || 'You',
        mood: (overlay.querySelector('#mp_mood') as HTMLInputElement)?.value || '',
        status: (overlay.querySelector('#mp_status') as HTMLInputElement)?.value || '',
        aboutMe: (overlay.querySelector('#mp_about') as HTMLInputElement)?.value || '',
      };
      editingMyInfo = false;
      const res = await rpc('rpc06_save_my_profile', { chatId: currentChatId, myProfile }, 12000).catch(() => null);
      if (res?.myProfile) data.myProfile = res.myProfile;
      renderWindow(true);
    }
    else if (act === 'submitUserPost' && currentChatId && !busy) {
      const subj = (overlay.querySelector('#up_subj') as HTMLInputElement)?.value?.trim() || '';
      const body = (overlay.querySelector('#up_body') as HTMLTextAreaElement)?.value?.trim() || '';
      const caption = (overlay.querySelector('#up_caption') as HTMLInputElement)?.value?.trim() || draftPostCaption;
      if (!body && !draftPostPhoto) return;
      busy = true; errText = ''; renderWindow(true);
      try {
        const res = await rpc('rpc06_user_post', {
          chatId: currentChatId,
          subject: subj,
          body,
          photoUrl: draftPostPhoto,
          photoCaption: caption,
        }, 0);
        if (Array.isArray(res?.myPosts)) data.myPosts = res.myPosts;
        if (res?.myProfile) data.myProfile = res.myProfile;
        draftPostPhoto = '';
        draftPostCaption = '';
      } catch (err: any) { errText = err?.message || String(err); }
      finally { busy = false; renderWindow(true); }
    }
    else if (act === 'syncMySpace' && currentChatId && !busy) {
      busy = true; errText = ''; renderWindow(true);
      try {
        const res = await rpc('rpc06_myspace_sync', { chatId: currentChatId }, 0);
        if (res?.profile) data.profile = res.profile;
        if (Array.isArray(res?.bulletins)) data.bulletins = res.bulletins;
        if (Array.isArray(res?.wall)) data.wall = res.wall;
      } catch (err: any) { errText = err?.message || String(err); }
      finally { busy = false; renderWindow(true); }
    }
    else if (act === 'postWall' && currentChatId && !busy) {
      const inp = overlay.querySelector('#ms_wall_input') as HTMLInputElement | null;
      const text = inp?.value?.trim() || '';
      if (!text) return;
      busy = true; errText = ''; renderWindow(true);
      try {
        const res = await rpc('rpc06_wall_post', { chatId: currentChatId, text }, 0);
        if (Array.isArray(res?.wall)) data.wall = res.wall;
      } catch (err: any) { errText = err?.message || String(err); }
      finally { busy = false; renderWindow(true); }
    }
    else if (act === 'sendGroup' && currentChatId && !busy) {
      const inp = overlay.querySelector('#gc_input') as HTMLInputElement | null;
      const text = inp?.value?.trim() || '';
      if (!text) return;
      busy = true; errText = ''; renderWindow(true);
      try {
        const res = await rpc('rpc06_group_send', { chatId: currentChatId, text }, 0);
        if (Array.isArray(res?.groupChat)) data.groupChat = res.groupChat;
      } catch (err: any) { errText = err?.message || String(err); }
      finally { busy = false; renderWindow(true); }
    }
    else if (act === 'clearGroup' && currentChatId) {
      const res = await rpc('rpc06_clear_group', { chatId: currentChatId }, 12000).catch(() => null);
      if (Array.isArray(res?.groupChat)) data.groupChat = res.groupChat;
      renderWindow(false);
    }
    else if ((act === 'sendIm' || act === 'nudge') && currentChatId && !busy) {
      const isNudge = act === 'nudge';
      const inp = overlay.querySelector('#im_input') as HTMLInputElement | null;
      const text = isNudge ? '' : (inp?.value?.trim() || '');
      if (!isNudge && !text) return;
      if (isNudge) { shellEl.classList.remove('nudge'); setTimeout(() => shellEl.classList.add('nudge'), 10); }
      busy = true; errText = ''; renderWindow(true);
      try {
        const res = await rpc('rpc06_im_send', { chatId: currentChatId, text, isNudge }, 0);
        if (Array.isArray(res?.im)) data.im = res.im;
        if (res?.botIm && !isOpen) showMsnToast(res.botIm.sender, res.botIm.text, res.characterImageId);
      } catch (err: any) { errText = err?.message || String(err); }
      finally { busy = false; renderWindow(true); }
    }
    else if (act === 'pullChat' && currentChatId && !busy) {
      busy = true; errText = ''; bulkSelectMode = false; selectedImIds.clear(); renderWindow(true);
      try {
        const res = await rpc('rpc06_pull_from_chat', { chatId: currentChatId }, 15000);
        if (Array.isArray(res?.im)) data.im = res.im;
      } catch (err: any) { errText = err?.message || String(err); }
      finally { busy = false; renderWindow(true); }
    }
    else if (act === 'clearIm' && currentChatId) {
      bulkSelectMode = false;
      selectedImIds.clear();
      const res = await rpc('rpc06_clear_im', { chatId: currentChatId }, 12000).catch(() => null);
      if (Array.isArray(res?.im)) data.im = res.im;
      renderWindow(false);
    }
    else if (act === 'waPlay' && playlist[trackIdx]) {
      const tr = playlist[trackIdx];
      if (audio.playingId === tr.id) audio.stop();
      else audio.play(tr);
      renderWindow(true);
    }
    else if (act === 'waPrev' && playlist.length) {
      trackIdx = (trackIdx - 1 + playlist.length) % playlist.length;
      if (audio.playingId) audio.play(playlist[trackIdx]);
      renderWindow(true);
    }
    else if (act === 'waNext' && playlist.length) {
      trackIdx = (trackIdx + 1) % playlist.length;
      if (audio.playingId) audio.play(playlist[trackIdx]);
      renderWindow(true);
    }
    else if (act === 'waClearAll') {
      audio.stop();
      playlist = [];
      trackIdx = 0;
      persistPlaylist();
      renderWindow(true);
    }
    else if (act === 'waReset') {
      audio.stop();
      playlist = DEFAULT_PLAYLIST.map((t) => ({ ...t }));
      trackIdx = 0;
      persistPlaylist();
      renderWindow(true);
    }
    else if (act === 'shake8') {
      eightBallAns = EIGHTBALL_ANSWERS[Math.floor(Math.random() * EIGHTBALL_ANSWERS.length)];
      shellEl.classList.remove('nudge');
      setTimeout(() => shellEl.classList.add('nudge'), 10);
      renderWindow(true);
    }
    else if (act === 'clearWp') {
      customWpUrl = ''; try { localStorage.removeItem(WP_IMG_KEY); } catch {}
      settings.wallpaper = 'bliss';
      void rpc('rpc06_save_settings', { settings: { wallpaper: 'bliss' } }, 12000).catch(() => {});
      renderWindow(true);
    }
    else if (act === 'toggleInject' && currentChatId) {
      data.injectEnabled = !data.injectEnabled;
      renderWindow(true);
      void rpc('rpc06_set_flags', { chatId: currentChatId, injectEnabled: data.injectEnabled }, 12000).catch(() => {});
    }
    else if (act === 'toggleChatSync' && currentChatId) {
      data.chatSyncEnabled = !data.chatSyncEnabled;
      renderWindow(true);
      void rpc('rpc06_set_flags', { chatId: currentChatId, chatSyncEnabled: data.chatSyncEnabled }, 12000).catch(() => {});
    }
    else if (act === 'toggleToast') {
      settings.imToastEnabled = !settings.imToastEnabled;
      renderWindow(true);
      void rpc('rpc06_save_settings', { settings: { imToastEnabled: settings.imToastEnabled } }, 12000).catch(() => {});
    }
    else if (act === 'togglePill') {
      pillHidden = !pillHidden; pill.hidden = pillHidden;
      try { localStorage.setItem(HIDE_KEY, pillHidden ? '1' : '0'); } catch {}
      if (!pillHidden) placePill();
      renderWindow(true);
    }
  });

  overlay.addEventListener('change', async (e: Event) => {
    const t = e.target as HTMLElement;
    if (t?.dataset?.pickIm) {
      const id = t.dataset.pickIm;
      if ((t as HTMLInputElement).checked) selectedImIds.add(id);
      else selectedImIds.delete(id);
      renderWindow(true);
      return;
    }
    if (t?.id === 'cp_conn') {
      settings.connectionId = (t as HTMLSelectElement).value;
      void rpc('rpc06_save_settings', { settings: { connectionId: settings.connectionId } }, 12000).catch(() => {});
    } else if (t?.id === 'dec_accent') {
      void saveDecor(t.dataset.target === 'my' ? 'my' : 'bot', { accentColor: (t as HTMLInputElement).value });
    } else if (t?.id === 'dec_card') {
      void saveDecor(t.dataset.target === 'my' ? 'my' : 'bot', { cardColor: (t as HTMLInputElement).value });
    } else if (t?.id === 'cp_wp_file') {
      const f = (t as HTMLInputElement).files?.[0];
      if (!f) return;
      try {
        const dataUri = await compressImageFile(f, 840, 0.8);
        try { localStorage.setItem(WP_IMG_KEY, dataUri); } catch {}
        customWpUrl = toDisplayUrl(dataUri);
        settings.wallpaper = 'custom';
        void rpc('rpc06_save_settings', { settings: { wallpaper: 'custom' } }, 12000).catch(() => {});
        renderWindow(true);
      } catch {}
    } else if (t?.id === 'my_pfp_file') {
      const f = (t as HTMLInputElement).files?.[0];
      if (!f) return;
      try {
        const dataUri = await compressImageFile(f, 384, 0.86);
        try { localStorage.setItem(MY_PFP_KEY, dataUri); } catch {}
        myPfpUrl = toDisplayUrl(dataUri);
        renderWindow(true);
      } catch {}
    } else if (t?.id === 'up_photo_file') {
      const f = (t as HTMLInputElement).files?.[0];
      if (!f) return;
      try {
        draftPostPhoto = await compressImageFile(f, 720, 0.82);
        renderWindow(true);
      } catch {}
    } else if (t?.id === 'dec_bg_file') {
      const inp = t as HTMLInputElement;
      const f = inp.files?.[0];
      if (!f) return;
      try {
        const dataUri = await compressImageFile(f, 840, 0.8);
        const blobUrl = toDisplayUrl(dataUri);
        if (inp.dataset.target === 'my') { myMsBgUrl = blobUrl; try { localStorage.setItem(MY_BG_KEY, dataUri); } catch {} }
        else { botMsBgUrl = blobUrl; try { localStorage.setItem(BOT_BG_KEY, dataUri); } catch {} }
        renderWindow(true);
      } catch {}
    } else if (t?.id === 'wa_upload') {
      const f = (t as HTMLInputElement).files?.[0];
      if (!f) return;
      const url = URL.createObjectURL(f);
      const cleanName = f.name.replace(/\.[^.]+$/, '').slice(0, 40);
      const newTrack: TrackItem = { id: `mp3_${Date.now()}`, title: cleanName, artist: 'My Audio', bpm: 120, notes: [440], wave: 'sine', audioUrl: url };
      playlist.push(newTrack);
      trackIdx = playlist.length - 1;
      audio.play(newTrack);
      renderWindow(true);
    }
  });

  overlay.addEventListener('input', (e: Event) => {
    const t = e.target as HTMLElement;
    if (t?.id === 'np_area' && currentChatId) {
      data.notes = (t as HTMLTextAreaElement).value;
      if (noteSaveTimer) clearTimeout(noteSaveTimer);
      noteSaveTimer = setTimeout(() => {
        void rpc('rpc06_save_notes', { chatId: currentChatId, notes: data.notes }, 12000).catch(() => {});
      }, 600);
    } else if (t?.id === 'up_caption') {
      draftPostCaption = (t as HTMLInputElement).value;
    }
  });

  overlay.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key !== 'Enter') return;
    const id = (e.target as HTMLElement)?.id;
    if (id === 'ms_wall_input') { e.preventDefault(); (overlay.querySelector('[data-act="postWall"]') as HTMLButtonElement)?.click(); }
    else if (id === 'gc_input') { e.preventDefault(); (overlay.querySelector('[data-act="sendGroup"]') as HTMLButtonElement)?.click(); }
    else if (id === 'im_input') { e.preventDefault(); (overlay.querySelector('[data-act="sendIm"]') as HTMLButtonElement)?.click(); }
    else if (id === 'eb_q') { e.preventDefault(); (overlay.querySelector('[data-act="shake8"]') as HTMLButtonElement)?.click(); }
  });

  const syncFromMainChat = (p: any, showToast: boolean) => {
    const cid = p?.chatId || currentChatId || detectChatIdFromUrl();
    if (!cid) return;
    currentChatId = cid;
    if (!data.chatSyncEnabled && !isOpen) return;
    void rpc('rpc06_sync_chat_turn', { chatId: cid }, 12000)
      .then((res) => {
        if (Array.isArray(res?.im)) data.im = res.im;
        if (showToast && res?.toast && !isOpen) showMsnToast(res.toast.sender, res.toast.text, res.toast.imageId);
        if (isOpen && Array.isArray(res?.im)) renderWindow(true);
      })
      .catch(() => {});
  };

  const unsubs: Array<() => void> = [];
  if (typeof ctx.events?.on === 'function') {
    const sub = (ev: string, fn: (p: any) => void) => {
      const u = ctx.events.on(ev, fn);
      if (typeof u === 'function') unsubs.push(u);
    };

    sub('CHAT_SWITCHED', (p: any) => {
      currentChatId = p?.chatId || null;
      decorTarget = null; friendsTarget = null; editingMyInfo = false; draftPostPhoto = '';
      bulkSelectMode = false; selectedImIds.clear();
      if (isOpen) void loadPC();
    });
    sub('GENERATION_ENDED', (p: any) => syncFromMainChat(p, true));
    sub('MESSAGE_SWIPED', (p: any) => syncFromMainChat(p, false));
    sub('MESSAGE_EDITED', (p: any) => syncFromMainChat(p, false));
  }

  currentChatId = detectChatIdFromUrl();

  return () => {
    stopClock();
    audio.destroy();
    if (noteSaveTimer) clearTimeout(noteSaveTimer);
    if (toastTimer) clearTimeout(toastTimer);
    for (const url of blobCache.values()) {
      try { URL.revokeObjectURL(url); } catch {}
    }
    blobCache.clear();
    window.removeEventListener('resize', onResize);
    window.removeEventListener('keydown', onKeyDown);
    unsubBackend?.();
    unsubActionClick?.();
    composerAction?.destroy?.();
    for (const u of unsubs) u();
    for (const [, entry] of pending) entry.reject(new Error('Extension unloaded'));
    pending.clear();
    pill.remove();
    toastEl.remove();
    overlay.remove();
    styleEl.remove();
  };
}
