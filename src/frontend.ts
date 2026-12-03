/**
 * LumiOS '06 (v2.1.0) — Lumiverse Spindle Frontend
 *
 * - Silky-smooth zero-jank window & tab transitions (keeps window frame mounted & preserves scroll!)
 * - 10 rich MySpace themes + Deep Profile Customizer (Accent Color, Card Color, Font, Border Style,
 *   Glitter Sparkles, Custom Background Image, Marquee, Blinkies, and Custom CSS!)
 * - Multi-Character MySpace Group Chat: add ANY character from your Lumiverse library into the room
 * - Real Playable Music: Built-in Web Audio 2006 retro synth loops + upload your own MP3/M4A/WAV or audio URL!
 * - 2006 MSN/AIM In-Chat Notification Toast + Two-Way Chat Sync (reply from Messenger OR straight from Lumiverse chat!)
 */

const MONITOR_ICON_SVG =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
  '<rect x="2" y="3" width="20" height="14" rx="2"/>' +
  '<line x1="8" y1="21" x2="16" y2="21"/>' +
  '<line x1="12" y1="17" x2="12" y2="21"/>' +
  '</svg>';

const PILL_PC_SVG =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block">' +
  '<rect x="2.5" y="3.5" width="19" height="13" rx="2" fill="rgba(147,197,253,0.22)"/>' +
  '<line x1="8" y1="20.5" x2="16" y2="20.5"/>' +
  '<line x1="12" y1="16.5" x2="12" y2="20.5"/>' +
  '<circle cx="17.5" cy="13.5" r="0.9" fill="#86efac" stroke="none"/>' +
  '</svg>';

type AppId = 'desktop' | 'myspace' | 'messenger' | 'winamp' | 'eightball' | 'notepad' | 'control';
type MySpaceTab = 'bot' | 'my' | 'group';
type WallpaperId = 'bliss' | 'midnight' | 'pink06' | 'matrix' | 'custom';
type MySpaceTheme =
  | 'classic' | 'scene' | 'y2k' | 'goth' | 'pastel' | 'cyber' | 'mcbling' | 'grunge' | 'vapor' | 'coquette';

const MS_THEMES: Array<{ id: MySpaceTheme; label: string }> = [
  { id: 'classic', label: 'Classic Blue' },
  { id: 'scene', label: 'Scene / Emo' },
  { id: 'y2k', label: 'Y2K Glitter' },
  { id: 'mcbling', label: 'McBling Pink' },
  { id: 'goth', label: 'Gothic' },
  { id: 'coquette', label: 'Coquette' },
  { id: 'vapor', label: 'Vaporwave' },
  { id: 'grunge', label: 'Grunge' },
  { id: 'pastel', label: 'Pastel' },
  { id: 'cyber', label: 'Cyber' },
];

const MS_FONTS = [
  { id: 'verdana', label: 'Verdana' },
  { id: 'comic', label: 'Casual / Comic' },
  { id: 'mono', label: 'Typewriter' },
  { id: 'serif', label: 'Editorial Serif' },
  { id: 'impact', label: 'Bold Display' },
];

const MS_BORDERS = [
  { id: 'solid', label: 'Solid' },
  { id: 'dashed', label: 'Dashed' },
  { id: 'dotted', label: 'Dotted' },
  { id: 'double', label: 'Double' },
  { id: 'groove', label: '3D Groove' },
];

const BLINKIES = [
  { id: '2006_vibes', text: '✧ 2006 VIBES ✧', bg: '#1d4ed8', color: '#fef08a' },
  { id: 'music_life', text: '♪ MUSIC IS LIFE ♪', bg: '#111827', color: '#f472b6' },
  { id: 'emo_kid', text: '☠ RAWWR XD ☠', bg: '#09090b', color: '#ec4899' },
  { id: 'bffs', text: '♥ I ♥ MY TOP 8 ♥', bg: '#db2777', color: '#fff' },
  { id: 'no_drama', text: '★ DRAMA FREE ★', bg: '#7c3aed', color: '#fde68a' },
  { id: 'online_247', text: '● ONLINE 24/7 ●', bg: '#15803d', color: '#dcfce7' },
  { id: 'angel_bby', text: '☁ ANGEL BBY ☁', bg: '#fbcfe8', color: '#831843' },
  { id: 'do_not_steal', text: '✦ DO NOT STEAL ✦', bg: '#1e1b4b', color: '#c4b5fd' },
];

interface TrackItem {
  title: string;
  artist: string;
  len: string;
  url?: string;
  notes?: number[]; // MIDI frequencies for built-in nostalgic synth loop
  tempo?: number;
}

const DEFAULT_TRACKS: TrackItem[] = [
  { title: 'Welcome to the Black Parade', artist: 'My Chemical Romance', len: '5:11', notes: [392, 370, 493.88, 329.63, 293.66, 392, 329.63, 246.94], tempo: 460 },
  { title: 'Mr. Brightside', artist: 'The Killers', len: '3:42', notes: [277.18, 369.99, 440, 369.99, 329.63, 369.99, 440, 369.99], tempo: 240 },
  { title: 'Misery Business', artist: 'Paramore', len: '3:31', notes: [349.23, 415.3, 466.16, 415.3, 349.23, 311.13, 349.23, 415.3], tempo: 210 },
  { title: 'Numb (Synth Mix)', artist: 'Linkin Park', len: '3:07', notes: [277.18, 329.63, 277.18, 440, 415.3, 329.63, 277.18, 246.94], tempo: 380 },
  { title: 'Bring Me to Life', artist: 'Evanescence', len: '3:57', notes: [329.63, 392, 329.63, 493.88, 440, 392, 369.99, 329.63], tempo: 340 },
  { title: 'Decode (Lo-Fi)', artist: 'Paramore', len: '4:21', notes: [293.66, 349.23, 440, 392, 349.23, 329.63, 293.66, 261.63], tempo: 420 },
  { title: 'Midnight AIM Loop', artist: 'LumiOS Synth', len: '∞', notes: [261.63, 329.63, 392, 493.88, 392, 329.63, 293.66, 349.23], tempo: 520 },
];

const EIGHT_BALL_ANSWERS = [
  'It is decidedly so ★',
  'Ask again after midnight…',
  'Don’t count on it lol',
  'Signs point to YES ♥',
  'They are definitely thinking about u',
  'Reply hazy, try again',
  '100% yes — trust the vibe',
  'My sources say no :/',
  'Outlook good!!',
  'Better not tell you now…',
];

const RANDOM_FRIEND_POOL = [
  { name: 'Tom', emoji: '📸' },
  { name: 'xX_Raven_Xx', emoji: '🦇' },
  { name: 'sk8r_kai06', emoji: '🛹' },
  { name: 'Mina <3', emoji: '🎀' },
  { name: 'DJ_Kuro', emoji: '🎧' },
  { name: 'starlight_99', emoji: '🌟' },
  { name: 'Vex_Official', emoji: '⚡' },
  { name: 'cherry_bomb', emoji: '🍒' },
];

/**
 * Lightweight Real Audio Engine:
 * - Plays uploaded MP3/M4A/WAV or direct audio URLs via HTMLAudioElement
 * - Falls back to a pleasant, nostalgic Web Audio API lo-fi synth loop for built-in tracks
 * - Also plays a soft 2006 MSN-style chime on incoming IM notifications
 */
class RetroAudioEngine {
  private htmlAudio = new Audio();
  private actx: AudioContext | null = null;
  private synthTimer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  public playing = false;
  public volume = 0.35;

  constructor() {
    this.htmlAudio.loop = true;
    this.htmlAudio.volume = this.volume;
  }

  private ensureCtx(): AudioContext | null {
    try {
      if (!this.actx) {
        const AC = window.AudioContext || (window as any).webkitAudioContext;
        if (AC) this.actx = new AC();
      }
      if (this.actx && this.actx.state === 'suspended') {
        void this.actx.resume();
      }
      return this.actx;
    } catch {
      return null;
    }
  }

  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    this.htmlAudio.volume = this.volume;
  }

  play(track: TrackItem) {
    this.stop();
    this.playing = true;

    if (track.url) {
      this.htmlAudio.src = track.url;
      this.htmlAudio.volume = this.volume;
      void this.htmlAudio.play().catch(() => {
        this.playing = false;
      });
      return;
    }

    const ctx = this.ensureCtx();
    if (!ctx) return;
    const notes = track.notes?.length ? track.notes : [261.63, 329.63, 392, 493.88];
    const tempo = track.tempo || 420;
    this.step = 0;

    const playStep = () => {
      if (!this.playing || !this.actx) return;
      const now = this.actx.currentTime;
      const freq = notes[this.step % notes.length];
      this.step++;

      const osc = this.actx.createOscillator();
      const gain = this.actx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const peak = Math.max(0.01, this.volume * 0.22);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (tempo / 1000) * 0.92);

      osc.connect(gain);
      gain.connect(this.actx.destination);
      osc.start(now);
      osc.stop(now + tempo / 1000);
    };

    playStep();
    this.synthTimer = setInterval(playStep, tempo);
  }

  stop() {
    this.playing = false;
    try { this.htmlAudio.pause(); } catch {}
    if (this.synthTimer) {
      clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
  }

  playChime() {
    const ctx = this.ensureCtx();
    if (!ctx || this.volume <= 0.01) return;
    const now = ctx.currentTime;
    [659.25, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.11);
      gain.gain.setValueAtTime(0.0001, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(Math.min(0.14, this.volume * 0.3), now + i * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.26);
    });
  }

  destroy() {
    this.stop();
    try { void this.actx?.close(); } catch {}
    this.actx = null;
  }
}

const STYLE_CSS = `
/* ---------- Circular PC-Icon-Only Floating Pill ---------- */
#rpc06_pill {
  position: fixed !important;
  z-index: 3540 !important;
  width: 38px !important;
  height: 38px !important;
  padding: 0 !important;
  border-radius: 50% !important;
  display: grid !important;
  place-items: center !important;
  background: linear-gradient(145deg, #3b82f6 0%, #1d4ed8 60%, #1e3a8a 100%) !important;
  border: 1.5px solid #93c5fd !important;
  box-shadow: 0 5px 16px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.45) !important;
  color: #fff !important;
  cursor: pointer !important;
  user-select: none !important;
  -webkit-user-select: none !important;
  touch-action: none !important;
  transition: transform 0.15s ease !important;
}
#rpc06_pill[hidden] { display: none !important; }
#rpc06_pill:active { transform: scale(0.92) !important; }

/* ---------- 2006 MSN/AIM In-Chat Notification Toast ---------- */
#rpc06_toast {
  position: fixed !important;
  right: 14px !important;
  bottom: 84px !important;
  z-index: 40500 !important;
  width: min(310px, calc(100vw - 28px)) !important;
  border-radius: 8px !important;
  border: 2px solid #0054e3 !important;
  background: linear-gradient(180deg, #eff6ff 0%, #dbeafe 100%) !important;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.55) !important;
  overflow: hidden !important;
  font-family: Tahoma, Verdana, sans-serif !important;
  color: #111 !important;
  transform: translateY(24px) scale(0.96) !important;
  opacity: 0 !important;
  pointer-events: none !important;
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease !important;
}
#rpc06_toast.show {
  transform: translateY(0) scale(1) !important;
  opacity: 1 !important;
  pointer-events: auto !important;
}
#rpc06_toast .t-bar {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  padding: 4px 8px !important;
  background: linear-gradient(180deg, #0997ff 0%, #0053ee 100%) !important;
  color: #fff !important;
  font-size: 10.5px !important;
  font-weight: 800 !important;
}
#rpc06_toast .t-x {
  background: transparent !important;
  border: 0 !important;
  color: #fff !important;
  font-weight: 800 !important;
  cursor: pointer !important;
  font-size: 12px !important;
}
#rpc06_toast .t-body {
  display: flex !important;
  gap: 9px !important;
  padding: 9px 10px !important;
  align-items: flex-start !important;
  cursor: pointer !important;
}
#rpc06_toast .t-av {
  width: 38px !important;
  height: 38px !important;
  border-radius: 5px !important;
  object-fit: cover !important;
  object-position: center 15% !important;
  border: 1px solid #60a5fa !important;
  background: #bfdbfe !important;
  flex: none !important;
}
#rpc06_toast .t-who { font-size: 11.5px !important; font-weight: 800 !important; color: #1e3a8a !important; }
#rpc06_toast .t-msg {
  font-size: 11px !important;
  color: #1f2937 !important;
  margin-top: 2px !important;
  line-height: 1.35 !important;
  display: -webkit-box !important;
  -webkit-line-clamp: 2 !important;
  -webkit-box-orient: vertical !important;
  overflow: hidden !important;
}
#rpc06_toast .t-hint { font-size: 9.5px !important; color: #2563eb !important; margin-top: 4px !important; font-weight: 700 !important; }

/* ---------- Fullscreen Monitor Overlay ---------- */
#rpc06_overlay {
  position: fixed !important;
  inset: 0 !important;
  z-index: 41200 !important;
  background: rgba(5, 8, 16, 0.76) !important;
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
#rpc06_overlay.open { opacity: 1 !important; pointer-events: auto !important; }
#rpc06_overlay *, #rpc06_overlay *::before, #rpc06_overlay *::after {
  box-sizing: border-box !important;
  margin: 0;
  padding: 0;
}

#rpc06_overlay .pc-shell {
  width: 100% !important;
  max-width: 540px !important;
  height: 89dvh !important;
  max-height: 780px !important;
  display: flex !important;
  flex-direction: column !important;
  border-radius: 12px !important;
  overflow: hidden !important;
  border: 2px solid #0b3c9e !important;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.8), inset 0 0 0 1px rgba(255, 255, 255, 0.25) !important;
  transform: translateY(18px) scale(0.97) !important;
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1) !important;
}
#rpc06_overlay.open .pc-shell { transform: translateY(0) scale(1) !important; }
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

@keyframes pc-nudge-shake {
  0%, 100% { transform: translate(0, 0); }
  15% { transform: translate(-7px, 4px); }
  30% { transform: translate(7px, -4px); }
  45% { transform: translate(-6px, -3px); }
  60% { transform: translate(6px, 3px); }
  75% { transform: translate(-4px, 2px); }
}
#rpc06_overlay .pc-shell.nudged { animation: pc-nudge-shake 0.42s ease-in-out !important; }

/* ---------- Desktop Wallpapers ---------- */
#rpc06_overlay .pc-screen {
  position: relative !important;
  flex: 1 !important;
  min-height: 0 !important;
  overflow: hidden !important;
  display: flex !important;
  flex-direction: column !important;
  background-size: cover !important;
  background-position: center !important;
  transition: background 0.3s ease !important;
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

#rpc06_overlay .pc-desktop {
  flex: 1 !important;
  padding: 16px 14px !important;
  display: grid !important;
  grid-template-columns: repeat(2, 88px) !important;
  align-content: start !important;
  gap: 12px 10px !important;
}
#rpc06_overlay .pc-icon {
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  gap: 4px !important;
  padding: 7px 4px !important;
  border-radius: 6px !important;
  border: 1px solid transparent !important;
  background: transparent !important;
  color: #fff !important;
  cursor: pointer !important;
  text-align: center !important;
  transition: background 0.15s ease, transform 0.12s ease !important;
}
#rpc06_overlay .pc-icon:hover { background: rgba(11, 97, 255, 0.34) !important; border-color: rgba(173, 214, 255, 0.72) !important; }
#rpc06_overlay .pc-icon:active { transform: scale(0.94) !important; }
#rpc06_overlay .pc-icon-glyph {
  width: 42px !important;
  height: 42px !important;
  border-radius: 10px !important;
  display: grid !important;
  place-items: center !important;
  font-size: 22px !important;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.94), rgba(220, 232, 248, 0.9)) !important;
  border: 1px solid rgba(0, 0, 0, 0.24) !important;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.38) !important;
}
#rpc06_overlay .pc-icon-lbl {
  font-size: 10.5px !important;
  font-weight: 700 !important;
  line-height: 1.2 !important;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.95), 0 0 6px rgba(0, 0, 0, 0.85) !important;
}

#rpc06_overlay .pc-sticky {
  position: absolute !important;
  right: 12px !important;
  top: 16px !important;
  width: 154px !important;
  background: #fef08a !important;
  color: #3f3412 !important;
  padding: 9px 10px !important;
  border: 1px solid #d4b830 !important;
  box-shadow: 2px 4px 12px rgba(0, 0, 0, 0.35) !important;
  font-size: 10.5px !important;
  line-height: 1.35 !important;
  transform: rotate(1.5deg) !important;
}
#rpc06_overlay .pc-sticky b { display: block !important; margin-bottom: 3px !important; border-bottom: 1px dashed rgba(0, 0, 0, 0.22) !important; padding-bottom: 2px !important; }

/* ---------- Persistent Smooth XP Application Window ---------- */
#rpc06_overlay .pc-win {
  position: absolute !important;
  inset: 5px !important;
  display: flex !important;
  flex-direction: column !important;
  border-radius: 8px 8px 4px 4px !important;
  border: 2px solid #0054e3 !important;
  background: #ece9d8 !important;
  color: #111 !important;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.58) !important;
  overflow: hidden !important;
  z-index: 5 !important;
  opacity: 0 !important;
  transform: translateY(14px) scale(0.97) !important;
  pointer-events: none !important;
  transition: opacity 0.2s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1) !important;
}
#rpc06_overlay .pc-win.open {
  opacity: 1 !important;
  transform: translateY(0) scale(1) !important;
  pointer-events: auto !important;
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
#rpc06_overlay .pc-win-title { font-size: 11.5px !important; font-weight: 700 !important; text-shadow: 1px 1px 1px rgba(0, 0, 0, 0.55) !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
#rpc06_overlay .pc-win-btns { display: flex !important; gap: 4px !important; flex: none !important; }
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
}
#rpc06_overlay .pc-win-btn.red { background: linear-gradient(180deg, #f07b63 0%, #d4371d 100%) !important; }
#rpc06_overlay .pc-win-body {
  flex: 1 !important;
  min-height: 0 !important;
  overflow-y: auto !important;
  -webkit-overflow-scrolling: touch !important;
  background: #ece9d8 !important;
  color: #111 !important;
}

#rpc06_overlay .xp-btn {
  padding: 5px 10px !important;
  border-radius: 3px !important;
  border: 1px solid #003c74 !important;
  background: linear-gradient(180deg, #fff 0%, #ecebe6 55%, #d8d5c9 100%) !important;
  color: #111 !important;
  font-family: Tahoma, Verdana, sans-serif !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  cursor: pointer !important;
  box-shadow: inset 0 1px 0 #fff !important;
  transition: transform 0.1s ease, filter 0.15s ease !important;
}
#rpc06_overlay .xp-btn:active:not(:disabled) { transform: scale(0.96) !important; }
#rpc06_overlay .xp-btn:disabled { opacity: 0.5 !important; cursor: wait !important; }
#rpc06_overlay .xp-btn.blue { background: linear-gradient(180deg, #3a7be0 0%, #1a54b8 100%) !important; color: #fff !important; border-color: #0e357d !important; }
#rpc06_overlay .xp-btn.pink { background: linear-gradient(180deg, #ec4899 0%, #be185d 100%) !important; color: #fff !important; border-color: #831843 !important; }

/* ---------- MySpace '06 + 10 Themes + Deep Customizer ---------- */
#rpc06_overlay .ie-addr { display: flex !important; align-items: center !important; gap: 5px !important; padding: 5px 8px !important; background: #ece9d8 !important; border-bottom: 1px solid #aca899 !important; font-size: 11px !important; }
#rpc06_overlay .ie-url { flex: 1 !important; background: #fff !important; border: 1px solid #7f9db9 !important; padding: 3px 6px !important; font-size: 10.5px !important; color: #111 !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }

#rpc06_overlay .ms-page {
  --ms-outer: #e5e5e5;
  --ms-card: #ffffff;
  --ms-card-border: #b5b5b5;
  --ms-text: #111111;
  --ms-muted: #555555;
  --ms-head1-bg: #6698cb;
  --ms-head1-fg: #ffffff;
  --ms-head2-bg: #ffcc99;
  --ms-head2-fg: #ff6600;
  --ms-link: #003399;
  --ms-cmt-bg: #d5e8fb;
  --ms-cmt-in: #f5faff;
  --ms-font: Verdana, Arial, sans-serif;
  --ms-bstyle: solid;
  position: relative !important;
  background: var(--ms-outer) !important;
  background-size: cover !important;
  background-position: center !important;
  min-height: 100% !important;
  font-family: var(--ms-font) !important;
  font-size: 11px !important;
  color: var(--ms-text) !important;
  padding-bottom: 18px !important;
  transition: background 0.25s ease, color 0.22s ease !important;
}
#rpc06_overlay .ms-page[data-ms-font="comic"]  { --ms-font: "Comic Sans MS", "Chalkboard SE", cursive, sans-serif; }
#rpc06_overlay .ms-page[data-ms-font="mono"]   { --ms-font: "Courier New", Courier, monospace; }
#rpc06_overlay .ms-page[data-ms-font="serif"]  { --ms-font: Georgia, "Times New Roman", serif; }
#rpc06_overlay .ms-page[data-ms-font="impact"] { --ms-font: "Trebuchet MS", "Arial Black", sans-serif; }

#rpc06_overlay .ms-page[data-ms-theme="scene"] {
  --ms-outer: repeating-linear-gradient(135deg, #111 0, #111 10px, #1c1018 10px, #1c1018 20px);
  --ms-card: rgba(18, 16, 22, 0.94); --ms-card-border: #ec4899; --ms-text: #f9fafb; --ms-muted: #d1d5db;
  --ms-head1-bg: #ec4899; --ms-head1-fg: #111; --ms-head2-bg: #27272a; --ms-head2-fg: #f472b6;
  --ms-link: #f9a8d4; --ms-cmt-bg: #241522; --ms-cmt-in: #171219;
}
#rpc06_overlay .ms-page[data-ms-theme="y2k"] {
  --ms-outer: repeating-linear-gradient(45deg, #ffd6eb 0, #ffd6eb 12px, #ffeaf5 12px, #ffeaf5 24px);
  --ms-card: rgba(255, 252, 254, 0.94); --ms-card-border: #f472b6; --ms-text: #3b1028; --ms-muted: #833860;
  --ms-head1-bg: linear-gradient(90deg, #f472b6, #c084fc); --ms-head1-fg: #fff; --ms-head2-bg: #fce7f3; --ms-head2-fg: #db2777;
  --ms-link: #be185d; --ms-cmt-bg: #fce7f3; --ms-cmt-in: #fff7fb;
}
#rpc06_overlay .ms-page[data-ms-theme="mcbling"] {
  --ms-outer: repeating-linear-gradient(-45deg, #ff1493 0, #ff1493 14px, #ff69b4 14px, #ff69b4 28px);
  --ms-card: rgba(255, 245, 252, 0.95); --ms-card-border: #ff1493; --ms-text: #2a0619; --ms-muted: #9d174d;
  --ms-head1-bg: linear-gradient(90deg, #ff1493, #fb7185); --ms-head1-fg: #fff; --ms-head2-bg: #18181b; --ms-head2-fg: #f9a8d4;
  --ms-link: #db2777; --ms-cmt-bg: #ffe4f3; --ms-cmt-in: #fff;
}
#rpc06_overlay .ms-page[data-ms-theme="goth"] {
  --ms-outer: radial-gradient(circle at top, #2a0a12, #090608);
  --ms-card: rgba(15, 11, 14, 0.94); --ms-card-border: #991b1b; --ms-text: #f3e8e8; --ms-muted: #b8a3a3;
  --ms-head1-bg: #7f1d1d; --ms-head1-fg: #fef2f2; --ms-head2-bg: #261216; --ms-head2-fg: #f87171;
  --ms-link: #fca5a5; --ms-cmt-bg: #211014; --ms-cmt-in: #140b0d;
}
#rpc06_overlay .ms-page[data-ms-theme="coquette"] {
  --ms-outer: radial-gradient(circle at 20% 20%, #fff1f5, #f9e3ea 55%, #f2d5df 100%);
  --ms-card: rgba(255, 252, 253, 0.94); --ms-card-border: #d99ab0; --ms-text: #4a2330; --ms-muted: #8c5a6c;
  --ms-head1-bg: #e8b4c6; --ms-head1-fg: #4a2330; --ms-head2-bg: #fdf2f6; --ms-head2-fg: #b85c7c;
  --ms-link: #9d4565; --ms-cmt-bg: #faebf0; --ms-cmt-in: #fffafc;
}
#rpc06_overlay .ms-page[data-ms-theme="vapor"] {
  --ms-outer: linear-gradient(160deg, #1e1b4b 0%, #581c87 48%, #0f766e 100%);
  --ms-card: rgba(17, 15, 36, 0.92); --ms-card-border: #2dd4bf; --ms-text: #f0fdfa; --ms-muted: #a5f3fc;
  --ms-head1-bg: linear-gradient(90deg, #ec4899, #2dd4bf); --ms-head1-fg: #0f172a; --ms-head2-bg: #2e1065; --ms-head2-fg: #f472b6;
  --ms-link: #5eead4; --ms-cmt-bg: #1e1b4b; --ms-cmt-in: #141133;
}
#rpc06_overlay .ms-page[data-ms-theme="grunge"] {
  --ms-outer: linear-gradient(180deg, #292524 0%, #1c1917 100%);
  --ms-card: rgba(34, 31, 29, 0.94); --ms-card-border: #a8a29e; --ms-text: #e7e5e4; --ms-muted: #a8a29e;
  --ms-head1-bg: #57534e; --ms-head1-fg: #fafaf9; --ms-head2-bg: #44403c; --ms-head2-fg: #fbbf24;
  --ms-link: #fcd34d; --ms-cmt-bg: #292524; --ms-cmt-in: #1c1917;
}
#rpc06_overlay .ms-page[data-ms-theme="pastel"] {
  --ms-outer: linear-gradient(160deg, #e0f2fe 0%, #fce7f3 50%, #fef9c3 100%);
  --ms-card: rgba(255, 255, 255, 0.92); --ms-card-border: #93c5fd; --ms-text: #334155; --ms-muted: #64748b;
  --ms-head1-bg: #93c5fd; --ms-head1-fg: #1e3a8a; --ms-head2-bg: #fbcfe8; --ms-head2-fg: #9d174d;
  --ms-link: #4f46e5; --ms-cmt-bg: #eff6ff; --ms-cmt-in: #ffffff;
}
#rpc06_overlay .ms-page[data-ms-theme="cyber"] {
  --ms-outer: linear-gradient(180deg, #020b06, #071f12);
  --ms-card: rgba(5, 18, 11, 0.94); --ms-card-border: #10b981; --ms-text: #d1fae5; --ms-muted: #6ee7b7;
  --ms-head1-bg: #065f46; --ms-head1-fg: #a7f3d0; --ms-head2-bg: #022c22; --ms-head2-fg: #34d399;
  --ms-link: #34d399; --ms-cmt-bg: #06281c; --ms-cmt-in: #031710;
}

@keyframes ms-twinkle {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 0.95; }
}
#rpc06_overlay .ms-page.has-sparkles::before {
  content: "✦   ★   ✧   ✦   ★   ✧   ✦" !important;
  position: sticky !important;
  top: 0 !important;
  display: block !important;
  text-align: center !important;
  font-size: 11px !important;
  letter-spacing: 0.55em !important;
  color: var(--ms-head2-fg) !important;
  background: rgba(0, 0, 0, 0.14) !important;
  padding: 2px 0 !important;
  pointer-events: none !important;
  animation: ms-twinkle 2.2s ease-in-out infinite !important;
}

#rpc06_overlay .ms-nav { background: #003399 !important; color: #fff !important; padding: 6px 10px !important; display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important; }
#rpc06_overlay .ms-logo { font-size: 13.5px !important; font-weight: 800 !important; }
#rpc06_overlay .ms-logo span { font-weight: 400 !important; font-size: 9.5px !important; opacity: 0.85 !important; margin-left: 4px !important; }
#rpc06_overlay .ms-subnav { background: #6698cb !important; padding: 4px 8px !important; display: flex !important; gap: 6px !important; flex-wrap: wrap !important; }
#rpc06_overlay .ms-tab-link { border: 0 !important; background: transparent !important; color: #fff !important; font-size: 10.5px !important; font-weight: 700 !important; padding: 3px 8px !important; border-radius: 3px !important; cursor: pointer !important; transition: background 0.16s ease !important; }
#rpc06_overlay .ms-tab-link.on { background: #003399 !important; color: #fef08a !important; }

#rpc06_overlay .ms-marquee { background: var(--ms-head2-bg) !important; color: var(--ms-head2-fg) !important; font-weight: 800 !important; font-size: 11px !important; padding: 4px 8px !important; text-align: center !important; border-bottom: 1px dashed var(--ms-card-border) !important; letter-spacing: 0.04em !important; }

#rpc06_overlay .ms-wrap {
  background: var(--ms-card) !important;
  margin: 8px !important;
  border: 2px var(--ms-bstyle) var(--ms-card-border) !important;
  padding: 10px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 10px !important;
  transition: background 0.25s ease, border-color 0.25s ease !important;
}
#rpc06_overlay .ms-hero { display: flex !important; gap: 10px !important; align-items: flex-start !important; }
#rpc06_overlay .ms-pic { width: 82px !important; height: 100px !important; min-width: 82px !important; max-width: 82px !important; object-fit: cover !important; object-position: center 15% !important; border: 2px var(--ms-bstyle) var(--ms-card-border) !important; background: #dbeafe !important; display: block !important; }
#rpc06_overlay .ms-pic-ph { display: grid !important; place-items: center !important; font-size: 26px !important; font-weight: 800 !important; color: #003399 !important; }
#rpc06_overlay .ms-info { flex: 1 !important; min-width: 0 !important; display: flex !important; flex-direction: column !important; gap: 4px !important; }
#rpc06_overlay .ms-name { font-size: 14.5px !important; font-weight: 800 !important; color: var(--ms-text) !important; }
#rpc06_overlay .ms-online { display: inline-flex !important; align-items: center !important; gap: 4px !important; font-size: 9.5px !important; font-weight: 800 !important; color: #15803d !important; background: #dcfce7 !important; border: 1px solid #86efac !important; padding: 1px 6px !important; width: fit-content !important; }
#rpc06_overlay .ms-online i { width: 6px !important; height: 6px !important; border-radius: 50% !important; background: #22c55e !important; display: inline-block !important; }
#rpc06_overlay .ms-status { font-style: italic !important; color: var(--ms-text) !important; line-height: 1.35 !important; }
#rpc06_overlay .ms-mood { font-size: 10.5px !important; color: var(--ms-muted) !important; }
#rpc06_overlay .ms-mood b { color: var(--ms-link) !important; }
#rpc06_overlay .ms-hits { font-family: "Courier New", monospace !important; font-size: 10px !important; font-weight: 700 !important; background: #111 !important; color: #4ade80 !important; padding: 2px 6px !important; border: 1px inset #555 !important; width: fit-content !important; }

#rpc06_overlay .ms-blinkies { display: flex !important; flex-wrap: wrap !important; gap: 5px !important; }
#rpc06_overlay .ms-blinkie { font-family: "Courier New", monospace !important; font-size: 9.5px !important; font-weight: 800 !important; padding: 2px 7px !important; border: 1px solid rgba(255, 255, 255, 0.5) !important; letter-spacing: 0.05em !important; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28) !important; }

#rpc06_overlay .ms-player { display: flex !important; align-items: center !important; gap: 8px !important; padding: 5px 8px !important; background: linear-gradient(180deg, #3f3f46 0%, #18181b 100%) !important; border: 1px solid #000 !important; border-radius: 4px !important; color: #bef264 !important; font-family: "Courier New", monospace !important; font-size: 10.5px !important; }
#rpc06_overlay .ms-play-btn { width: 24px !important; height: 22px !important; border-radius: 3px !important; border: 1px solid #999 !important; background: linear-gradient(180deg, #e4e4e7, #71717a) !important; color: #111 !important; display: grid !important; place-items: center !important; font-size: 10px !important; font-weight: 800 !important; flex: none !important; cursor: pointer !important; }
#rpc06_overlay .ms-song-txt { flex: 1 !important; min-width: 0 !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }

#rpc06_overlay .ms-box { border: 1.5px var(--ms-bstyle) var(--ms-card-border) !important; background: var(--ms-card) !important; }
#rpc06_overlay .ms-box-head { background: var(--ms-head1-bg) !important; color: var(--ms-head1-fg) !important; font-weight: 800 !important; font-size: 10.5px !important; padding: 4px 8px !important; display: flex !important; justify-content: space-between !important; align-items: center !important; gap: 6px !important; }
#rpc06_overlay .ms-box.orange .ms-box-head { background: var(--ms-head2-bg) !important; color: var(--ms-head2-fg) !important; }
#rpc06_overlay .ms-box-body { padding: 8px !important; display: flex !important; flex-direction: column !important; gap: 8px !important; line-height: 1.45 !important; }

#rpc06_overlay .ms-friends { display: grid !important; grid-template-columns: repeat(4, 1fr) !important; gap: 6px !important; }
#rpc06_overlay .ms-friend { display: flex !important; flex-direction: column !important; align-items: center !important; gap: 3px !important; text-align: center !important; }
#rpc06_overlay .ms-friend img,
#rpc06_overlay .ms-friend .ms-fr-ph { width: 50px !important; height: 50px !important; min-width: 50px !important; max-width: 50px !important; object-fit: cover !important; object-position: center 15% !important; border: 1.5px var(--ms-bstyle) var(--ms-card-border) !important; background: var(--ms-cmt-bg) !important; display: block !important; }
#rpc06_overlay .ms-friend .ms-fr-ph { display: grid !important; place-items: center !important; font-size: 18px !important; font-weight: 800 !important; color: var(--ms-link) !important; }
#rpc06_overlay .ms-friend span { font-size: 9.5px !important; font-weight: 700 !important; color: var(--ms-link) !important; max-width: 64px !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }

#rpc06_overlay .ms-bul { padding: 6px 8px !important; background: var(--ms-cmt-in) !important; border-left: 3px solid var(--ms-head2-fg) !important; }
#rpc06_overlay .ms-bul-subj { font-weight: 800 !important; color: var(--ms-link) !important; margin-bottom: 2px !important; }
#rpc06_overlay .ms-bul-date { font-size: 9.5px !important; color: var(--ms-muted) !important; margin-bottom: 4px !important; }
#rpc06_overlay .ms-post-img { width: 100% !important; max-height: 220px !important; object-fit: cover !important; border-radius: 4px !important; border: 1.5px solid var(--ms-card-border) !important; margin: 5px 0 6px !important; display: block !important; }
#rpc06_overlay .ms-draft-pic { display: flex !important; align-items: center !important; gap: 8px !important; padding: 5px 7px !important; background: var(--ms-cmt-in) !important; border: 1px dashed var(--ms-card-border) !important; border-radius: 4px !important; }
#rpc06_overlay .ms-draft-pic img { width: 44px !important; height: 44px !important; object-fit: cover !important; border-radius: 3px !important; }

#rpc06_overlay .ms-comment { display: grid !important; grid-template-columns: 74px 1fr !important; gap: 6px !important; border: 1px solid var(--ms-card-border) !important; background: var(--ms-cmt-bg) !important; padding: 5px !important; }
#rpc06_overlay .ms-comment-who { font-weight: 800 !important; color: var(--ms-link) !important; font-size: 10px !important; word-break: break-word !important; }
#rpc06_overlay .ms-comment-body { background: var(--ms-cmt-in) !important; padding: 5px 6px !important; line-height: 1.4 !important; color: var(--ms-text) !important; }
#rpc06_overlay .ms-comment-ts { font-size: 9px !important; color: var(--ms-muted) !important; margin-bottom: 2px !important; }

#rpc06_overlay .ms-post-row { display: flex !important; gap: 6px !important; }
#rpc06_overlay .ms-input,
#rpc06_overlay .ms-textarea { flex: 1 !important; width: 100% !important; padding: 6px 8px !important; border: 1px solid #7f9db9 !important; background: #fff !important; color: #111 !important; font-family: Verdana, sans-serif !important; font-size: 11px !important; }
#rpc06_overlay .ms-textarea { min-height: 54px !important; resize: vertical !important; }

#rpc06_overlay .ms-drawer { background: #f4f3ee !important; color: #111 !important; border: 1px solid #8c897c !important; padding: 9px !important; display: flex !important; flex-direction: column !important; gap: 8px !important; font-family: Tahoma, Verdana, sans-serif !important; }
#rpc06_overlay .ms-chip-row { display: flex !important; flex-wrap: wrap !important; gap: 5px !important; }
#rpc06_overlay .ms-chip { padding: 4px 8px !important; border-radius: 3px !important; border: 1px solid #7f9db9 !important; background: #fff !important; color: #111 !important; font-size: 10px !important; font-weight: 700 !important; cursor: pointer !important; }
#rpc06_overlay .ms-chip.on { background: #003399 !important; color: #fff !important; border-color: #003399 !important; }
#rpc06_overlay .ms-color-inp { width: 32px !important; height: 24px !important; border: 1px solid #7f9db9 !important; background: #fff !important; cursor: pointer !important; padding: 1px !important; }

/* ---------- Group Chat & Messenger ---------- */
#rpc06_overlay .im-wrap { display: flex !important; flex-direction: column !important; height: 100% !important; background: #eef3fa !important; }
#rpc06_overlay .im-away { padding: 6px 10px !important; background: #fff9db !important; border-bottom: 1px solid #e6d38a !important; font-size: 11px !important; color: #5c4b14 !important; display: flex !important; justify-content: space-between !important; align-items: center !important; gap: 8px !important; }
#rpc06_overlay .im-log { flex: 1 !important; overflow-y: auto !important; padding: 10px !important; background: #fff !important; border-bottom: 1px solid #b8c9e0 !important; display: flex !important; flex-direction: column !important; gap: 7px !important; font-size: 12px !important; color: #111 !important; }
#rpc06_overlay .im-line { line-height: 1.4 !important; }
#rpc06_overlay .im-sender { font-weight: 800 !important; margin-right: 4px !important; }
#rpc06_overlay .im-sender.u { color: #b91c1c !important; }
#rpc06_overlay .im-sender.c { color: #1d4ed8 !important; }
#rpc06_overlay .im-nudge-line { font-style: italic !important; color: #d97706 !important; font-weight: 700 !important; }
#rpc06_overlay .im-sync-tag { font-size: 9px !important; background: #dbeafe !important; color: #1e40af !important; padding: 1px 5px !important; border-radius: 3px !important; margin-left: 5px !important; font-weight: 700 !important; }
#rpc06_overlay .im-bar { padding: 8px !important; display: flex !important; gap: 6px !important; background: #ece9d8 !important; }

/* ---------- Winamp '06 ---------- */
#rpc06_overlay .wa-wrap { background: #181a20 !important; color: #a3e635 !important; min-height: 100% !important; padding: 12px !important; display: flex !important; flex-direction: column !important; gap: 10px !important; font-family: "Courier New", monospace !important; }
#rpc06_overlay .wa-lcd { background: #07090d !important; border: 2px inset #3f4452 !important; padding: 10px !important; display: flex !important; flex-direction: column !important; gap: 8px !important; }
#rpc06_overlay .wa-eq { display: flex !important; align-items: flex-end !important; gap: 4px !important; height: 34px !important; }
#rpc06_overlay .wa-eq i { flex: 1 !important; background: linear-gradient(180deg, #ef4444 0%, #facc15 45%, #4ade80 100%) !important; height: 22% !important; border-radius: 1px !important; }
#rpc06_overlay .wa-wrap.playing .wa-eq i { animation: wa-bounce 0.6s ease-in-out infinite alternate !important; }
@keyframes wa-bounce { 0% { height: 15%; } 100% { height: 95%; } }
#rpc06_overlay .wa-vol { display: flex !important; align-items: center !important; gap: 8px !important; font-size: 10.5px !important; color: #9ca3af !important; }
#rpc06_overlay .wa-vol input { flex: 1 !important; accent-color: #4ade80 !important; }
#rpc06_overlay .wa-list { display: flex !important; flex-direction: column !important; gap: 4px !important; }
#rpc06_overlay .wa-track-row { display: flex !important; gap: 4px !important; align-items: stretch !important; }
#rpc06_overlay .wa-track { flex: 1 !important; min-width: 0 !important; display: flex !important; justify-content: space-between !important; gap: 8px !important; padding: 6px 8px !important; background: #111318 !important; border: 1px solid #2b303d !important; color: #bef264 !important; font-size: 11px !important; cursor: pointer !important; text-align: left !important; }
#rpc06_overlay .wa-track.on { background: #1e3a8a !important; color: #fff !important; border-color: #60a5fa !important; }
#rpc06_overlay .wa-del { width: 26px !important; flex: none !important; background: #1f1318 !important; border: 1px solid #4c1d2e !important; color: #fda4af !important; font-weight: 800 !important; font-size: 12px !important; cursor: pointer !important; }
#rpc06_overlay .wa-del:hover { background: #991b1b !important; color: #fff !important; }

/* ---------- Magic 8-Ball, Notepad, Control Panel ---------- */
#rpc06_overlay .eb-wrap { padding: 16px !important; display: flex !important; flex-direction: column !important; align-items: center !important; gap: 14px !important; text-align: center !important; }
#rpc06_overlay .eb-orb { width: 170px !important; height: 170px !important; border-radius: 50% !important; background: radial-gradient(circle at 32% 28%, #475569 0%, #0f172a 48%, #020617 100%) !important; box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45), inset 0 2px 8px rgba(255, 255, 255, 0.25) !important; display: grid !important; place-items: center !important; padding: 24px !important; }
#rpc06_overlay .eb-win { width: 96px !important; height: 96px !important; border-radius: 50% !important; background: radial-gradient(circle, #1e3a8a 0%, #0f172a 100%) !important; border: 3px solid #334155 !important; display: grid !important; place-items: center !important; color: #bfdbfe !important; font-size: 11px !important; font-weight: 800 !important; padding: 8px !important; line-height: 1.25 !important; }

#rpc06_overlay .np-wrap { display: flex !important; flex-direction: column !important; height: 100% !important; }
#rpc06_overlay .np-menu { display: flex !important; justify-content: space-between !important; padding: 4px 8px !important; background: #ece9d8 !important; border-bottom: 1px solid #aca899 !important; font-size: 11px !important; }
#rpc06_overlay .np-area { flex: 1 !important; width: 100% !important; border: 0 !important; outline: none !important; resize: none !important; padding: 10px !important; background: #fff !important; color: #111 !important; font-family: "Courier New", monospace !important; font-size: 12.5px !important; line-height: 1.45 !important; }

#rpc06_overlay .cp-wrap { padding: 12px !important; display: flex !important; flex-direction: column !important; gap: 11px !important; font-size: 11.5px !important; }
#rpc06_overlay .cp-group { background: #fff !important; border: 1px solid #b5b2a4 !important; border-radius: 4px !important; padding: 10px !important; display: flex !important; flex-direction: column !important; gap: 8px !important; }
#rpc06_overlay .cp-title { font-weight: 800 !important; font-size: 11.5px !important; color: #003399 !important; border-bottom: 1px solid #e5e5e5 !important; padding-bottom: 4px !important; }
#rpc06_overlay .cp-select { width: 100% !important; padding: 5px 6px !important; border: 1px solid #7f9db9 !important; background: #fff !important; color: #111 !important; font-size: 11.5px !important; }
#rpc06_overlay .cp-row { display: flex !important; gap: 6px !important; flex-wrap: wrap !important; align-items: center !important; }
#rpc06_overlay .cp-err { padding: 7px 9px !important; background: #fee2e2 !important; border: 1px solid #ef4444 !important; color: #991b1b !important; font-size: 11px !important; }

/* ---------- XP Taskbar & Start Menu ---------- */
#rpc06_overlay .pc-taskbar { height: 36px !important; flex: none !important; display: flex !important; align-items: center !important; justify-content: space-between !important; background: linear-gradient(180deg, #3168d5 0%, #245edb 12%, #1941a5 100%) !important; border-top: 1px solid #5ea0ff !important; padding-right: 10px !important; color: #fff !important; position: relative !important; z-index: 10 !important; }
#rpc06_overlay .pc-start { height: 100% !important; padding: 0 14px 0 10px !important; border: 0 !important; border-radius: 0 12px 12px 0 !important; background: linear-gradient(180deg, #52b747 0%, #3a9630 50%, #2b7b23 100%) !important; color: #fff !important; font-family: Tahoma, sans-serif !important; font-size: 13px !important; font-weight: 800 !important; font-style: italic !important; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5) !important; cursor: pointer !important; display: flex !important; align-items: center !important; gap: 5px !important; }
#rpc06_overlay .pc-task-mid { flex: 1 !important; display: flex !important; align-items: center !important; gap: 5px !important; padding: 0 8px !important; min-width: 0 !important; }
#rpc06_overlay .pc-task-item { padding: 4px 10px !important; border-radius: 3px !important; border: 1px solid rgba(255, 255, 255, 0.25) !important; background: rgba(255, 255, 255, 0.16) !important; color: #fff !important; font-size: 11px !important; font-weight: 700 !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; cursor: pointer !important; }
#rpc06_overlay .pc-tray { display: flex !important; align-items: center !important; gap: 8px !important; font-size: 11px !important; font-weight: 700 !important; padding-left: 8px !important; border-left: 1px solid rgba(255, 255, 255, 0.22) !important; }
#rpc06_overlay .pc-power { background: linear-gradient(180deg, #f07b63 0%, #c9331a 100%) !important; border: 1px solid #fff !important; color: #fff !important; border-radius: 3px !important; padding: 2px 7px !important; font-size: 10.5px !important; font-weight: 800 !important; cursor: pointer !important; }

#rpc06_overlay .pc-start-menu { position: absolute !important; left: 4px !important; bottom: 40px !important; width: 215px !important; border-radius: 8px 8px 0 0 !important; border: 2px solid #0054e3 !important; background: #fff !important; box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55) !important; overflow: hidden !important; z-index: 20 !important; opacity: 0 !important; transform: translateY(8px) !important; pointer-events: none !important; transition: opacity 0.16s ease, transform 0.18s ease !important; }
#rpc06_overlay .pc-start-menu.open { opacity: 1 !important; transform: translateY(0) !important; pointer-events: auto !important; }
#rpc06_overlay .pc-sm-head { padding: 9px 10px !important; background: linear-gradient(180deg, #245edb, #1941a5) !important; color: #fff !important; font-weight: 800 !important; font-size: 12px !important; }
#rpc06_overlay .pc-sm-list { display: flex !important; flex-direction: column !important; padding: 4px !important; }
#rpc06_overlay .pc-sm-item { text-align: left !important; border: 0 !important; background: transparent !important; color: #111 !important; padding: 7px 8px !important; border-radius: 4px !important; font-size: 11.5px !important; font-weight: 700 !important; cursor: pointer !important; }
#rpc06_overlay .pc-sm-item:hover { background: #316ac5 !important; color: #fff !important; }
`;

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c));

function formatClock(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
function formatStamp(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function compressImage(file: File, maxDim = 640, quality = 0.74): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(img.width * scale));
        cv.height = Math.max(1, Math.round(img.height * scale));
        cv.getContext('2d')?.drawImage(img, 0, 0, cv.width, cv.height);
        resolve(cv.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

const POS_KEY = 'rpc06_pill_pos_v2';
const HIDE_KEY = 'rpc06_pill_hidden_v2';
const WP_IMG_KEY = 'rpc06_custom_wp_v1';
const MY_AVATAR_KEY = 'rpc06_my_avatar_v1';
const msBgKey = (chatId: string, target: 'bot' | 'my') => `rpc06_msbg_${chatId}_${target}`;

export function setup(ctx: any) {
  document.getElementById('rpc06_styles')?.remove();
  const styleEl = document.createElement('style');
  styleEl.id = 'rpc06_styles';
  styleEl.textContent = STYLE_CSS;
  document.head.appendChild(styleEl);

  const audio = new RetroAudioEngine();
  let tracks: TrackItem[] = [...DEFAULT_TRACKS];
  let winampIdx = 0;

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
        ? setTimeout(() => { pending.delete(reqId); reject(new Error(`Timeout on ${type}`)); }, timeoutMs)
        : null;
      pending.set(reqId, {
        resolve: (v) => { if (timer) clearTimeout(timer); resolve(v); },
        reject: (e) => { if (timer) clearTimeout(timer); reject(e); },
      });
      ctx.sendToBackend({ type, reqId, ...payload });
    });
  }

  // ---------- Native Composer Action (ZERO Sidebar Tabs!) ----------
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

  // ---------- Circular PC-Icon-Only Floating Pill ----------
  document.getElementById('rpc06_pill')?.remove();
  const pill = document.createElement('button');
  pill.id = 'rpc06_pill';
  pill.type = 'button';
  pill.title = "Open LumiOS '06";
  pill.innerHTML = PILL_PC_SVG;
  let pillHidden = true;
  try { if (localStorage.getItem(HIDE_KEY) === '0') pillHidden = false; } catch {}
  pill.hidden = pillHidden;
  document.body.appendChild(pill);

  let pillPos: { x: number; y: number } | null = null;
  try { const raw = localStorage.getItem(POS_KEY); if (raw) pillPos = JSON.parse(raw); } catch {}

  function placePill() {
    const x = pillPos ? pillPos.x : innerWidth - 50;
    const y = pillPos ? pillPos.y : Math.round(innerHeight * 0.7);
    pill.style.left = Math.max(8, Math.min(innerWidth - 46, x)) + 'px';
    pill.style.top = Math.max(8, Math.min(innerHeight - 46, y)) + 'px';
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
    if (moved) { pillPos = { x: e.clientX - drag.dx, y: e.clientY - drag.dy }; placePill(); }
  });
  pill.addEventListener('pointerup', () => {
    if (drag && moved && pillPos) { try { localStorage.setItem(POS_KEY, JSON.stringify(pillPos)); } catch {} }
    drag = null;
  });
  pill.addEventListener('pointercancel', () => { drag = null; });
  pill.addEventListener('click', () => { if (!moved) openPC(); });

  // ---------- 2006 MSN/AIM In-Chat Notification Toast ----------
  document.getElementById('rpc06_toast')?.remove();
  const toastEl = document.createElement('div');
  toastEl.id = 'rpc06_toast';
  document.body.appendChild(toastEl);
  let toastTimer: ReturnType<typeof setTimeout> | null = null;

  function showImToast(sender: string, text: string, imageId?: string | null) {
    if (!settings.imToastEnabled || isOpen) return;
    const av = imageId ? `<img class="t-av" src="/api/v1/images/${encodeURIComponent(imageId)}" alt="" />` : '';
    toastEl.innerHTML = `
      <div class="t-bar">
        <span>💬 AIM / MSN Messenger</span>
        <button type="button" class="t-x" data-toast="close">✕</button>
      </div>
      <div class="t-body" data-toast="open">
        ${av}
        <div style="min-width:0;flex:1;">
          <div class="t-who">${esc(sender)} says:</div>
          <div class="t-msg">${esc(text)}</div>
          <div class="t-hint">Tap to open Messenger (or reply in chat!)</div>
        </div>
      </div>
    `;
    toastEl.classList.add('show');
    audio.playChime();
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 6500);
  }

  toastEl.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement)?.closest?.('[data-toast]') as HTMLElement | null;
    if (!btn) return;
    toastEl.classList.remove('show');
    if (btn.dataset.toast === 'open') {
      activeApp = 'messenger';
      openPC();
    }
  });

  // ---------- App State ----------
  let isOpen = false;
  let activeApp: AppId = 'desktop';
  let msTab: MySpaceTab = 'bot';
  let msPanel: '' | 'decor' | 'friends' | 'editMy' = '';
  let startMenuOpen = false;
  let currentChatId: string | null = null;
  let info: any = null;
  let connections: any[] = [];
  let settings = { connectionId: '', slangMode: 'y2k' as 'y2k' | 'natural', wallpaper: 'bliss' as WallpaperId, imToastEnabled: true };
  let customWallpaperUrl = '';
  try { customWallpaperUrl = localStorage.getItem(WP_IMG_KEY) || ''; } catch {}
  let myAvatarUrl = '';
  try { myAvatarUrl = localStorage.getItem(MY_AVATAR_KEY) || ''; } catch {}
  let draftPostPhoto = '';
  let data: any = {
    profile: { mood: 'contemplative', status: 'online', songTitle: 'Welcome to the Black Parade', songArtist: 'My Chemical Romance', songUrl: '', aboutMe: '', awayMsg: 'brb', hits: 1337, updatedAt: 0 },
    botDecor: { theme: 'classic', accentColor: '', cardColor: '', font: 'verdana', borderStyle: 'solid', sparkles: false, marquee: '', blinkies: ['2006_vibes', 'music_life'], customCss: '' },
    botTopFriends: null,
    myProfile: { displayName: 'You', mood: 'vibing', status: 'listening to music', songTitle: 'Decode', songArtist: 'Paramore', songUrl: '', aboutMe: '', hits: 420 },
    myDecor: { theme: 'y2k', accentColor: '', cardColor: '', font: 'verdana', borderStyle: 'solid', sparkles: true, marquee: '', blinkies: ['2006_vibes', 'bffs'], customCss: '' },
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
  let eightBallText = 'Ask a question & tap Shake!';
  let notesSaveTimer: ReturnType<typeof setTimeout> | null = null;

  // ---------- Persistent Monitor Shell (Window stays mounted for smooth transitions!) ----------
  document.getElementById('rpc06_overlay')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'rpc06_overlay';
  overlay.innerHTML = `
    <div class="pc-shell" id="pc_shell">
      <div class="pc-screen" id="pc_screen" data-wp="bliss">
        <div class="pc-desktop">
          <button type="button" class="pc-icon" data-open="myspace"><span class="pc-icon-glyph">🌐</span><span class="pc-icon-lbl">MySpace '06</span></button>
          <button type="button" class="pc-icon" data-open="messenger"><span class="pc-icon-glyph">💬</span><span class="pc-icon-lbl">Messenger</span></button>
          <button type="button" class="pc-icon" data-open="winamp"><span class="pc-icon-glyph">🎵</span><span class="pc-icon-lbl">Winamp '06</span></button>
          <button type="button" class="pc-icon" data-open="eightball"><span class="pc-icon-glyph">🎱</span><span class="pc-icon-lbl">8-Ball</span></button>
          <button type="button" class="pc-icon" data-open="notepad"><span class="pc-icon-glyph">📝</span><span class="pc-icon-lbl">Notepad</span></button>
          <button type="button" class="pc-icon" data-open="control"><span class="pc-icon-glyph">⚙️</span><span class="pc-icon-lbl">Control Panel</span></button>
        </div>
        <div class="pc-sticky">
          <b>📌 LumiOS '06</b>
          <span id="pc_sticky_txt">Check MySpace for bulletins & group chat!</span>
        </div>

        <div class="pc-win" id="pc_win">
          <div class="pc-win-bar">
            <div class="pc-win-title" id="pc_win_title">LumiOS '06</div>
            <div class="pc-win-btns">
              <button type="button" class="pc-win-btn" data-act="desktop" title="Minimize">_</button>
              <button type="button" class="pc-win-btn red" data-act="desktop" title="Close">✕</button>
            </div>
          </div>
          <div class="pc-win-body" id="pc_win_body"></div>
        </div>
      </div>

      <div class="pc-start-menu" id="pc_start_menu">
        <div class="pc-sm-head" id="pc_sm_head">LumiOS '06</div>
        <div class="pc-sm-list">
          <button type="button" class="pc-sm-item" data-open="myspace">🌐 MySpace '06</button>
          <button type="button" class="pc-sm-item" data-open="messenger">💬 AIM / MSN Messenger</button>
          <button type="button" class="pc-sm-item" data-open="winamp">🎵 Winamp '06</button>
          <button type="button" class="pc-sm-item" data-open="eightball">🎱 Magic 8-Ball</button>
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
  const winEl = overlay.querySelector('#pc_win') as HTMLElement;
  const winTitleEl = overlay.querySelector('#pc_win_title') as HTMLElement;
  const winBodyEl = overlay.querySelector('#pc_win_body') as HTMLElement;
  const startMenuEl = overlay.querySelector('#pc_start_menu') as HTMLElement;
  const smHeadEl = overlay.querySelector('#pc_sm_head') as HTMLElement;
  const taskMidEl = overlay.querySelector('#pc_task_mid') as HTMLElement;
  const clockEl = overlay.querySelector('#pc_clock') as HTMLElement;

  const clockTimer = setInterval(() => { clockEl.textContent = formatClock(); }, 15_000);

  overlay.addEventListener('click', (e) => { if (e.target === overlay) closePC(); });
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && isOpen) {
      if (startMenuOpen) { startMenuOpen = false; startMenuEl.classList.remove('open'); }
      else if (activeApp !== 'desktop') { activeApp = 'desktop'; renderWindow(false); }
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

  function getCustomMsBg(target: 'bot' | 'my'): string {
    if (!currentChatId) return '';
    try { return localStorage.getItem(msBgKey(currentChatId, target)) || ''; } catch { return ''; }
  }

  function getActiveFriends(target: 'bot' | 'my' | 'group'): any[] {
    if (target === 'group') {
      return Array.isArray(data.groupMembers)
        ? data.groupMembers
        : info?.defaultMyFriends || [];
    }
    if (target === 'my') {
      return Array.isArray(data.myTopFriends) ? data.myTopFriends : (info?.defaultMyFriends || []);
    }
    return Array.isArray(data.botTopFriends) ? data.botTopFriends : (info?.defaultBotFriends || []);
  }

  function playProfileTrack(title: string, artist: string, url?: string) {
    if (audio.playing) {
      audio.stop();
      renderWindow(true);
      return;
    }
    if (url) {
      audio.play({ title, artist, len: '∞', url });
    } else {
      const match = tracks.find((t) => t.title.toLowerCase().includes(title.toLowerCase().slice(0, 8))) || tracks[winampIdx] || tracks[0];
      audio.play(match);
    }
    renderWindow(true);
  }

  function renderDecorPanel(target: 'bot' | 'my'): string {
    const decor = target === 'my' ? (data.myDecor || {}) : (data.botDecor || {});
    const activeBlinkies = new Set<string>(Array.isArray(decor.blinkies) ? decor.blinkies : []);
    const hasBg = Boolean(getCustomMsBg(target));

    return `
      <div class="ms-drawer">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <b>🎨 Customize ${target === 'my' ? 'My' : `${esc(info?.characterName || 'Bot')}'s`} MySpace</b>
          <button type="button" class="xp-btn" data-ms-panel="">Done</button>
        </div>

        <div>
          <div style="font-size:10px;font-weight:700;margin-bottom:4px;">Layout Theme (10 Presets)</div>
          <div class="ms-chip-row">
            ${MS_THEMES.map((t) => `<button type="button" class="ms-chip${decor.theme === t.id ? ' on' : ''}" data-decor-theme="${t.id}" data-target="${target}">${t.label}</button>`).join('')}
          </div>
        </div>

        <div class="cp-row">
          <label style="display:flex;align-items:center;gap:4px;font-size:10px;font-weight:700;">
            Accent
            <input type="color" class="ms-color-inp" id="ms_accent_col" data-target="${target}" value="${decor.accentColor || '#6698cb'}" />
          </label>
          <label style="display:flex;align-items:center;gap:4px;font-size:10px;font-weight:700;">
            Card
            <input type="color" class="ms-color-inp" id="ms_card_col" data-target="${target}" value="${decor.cardColor || '#ffffff'}" />
          </label>
          ${(decor.accentColor || decor.cardColor) ? `<button type="button" class="xp-btn" data-reset-colors="${target}">Reset Colors</button>` : ''}
          <button type="button" class="ms-chip${decor.sparkles ? ' on' : ''}" data-toggle-sparkles="${target}">✨ Sparkles ${decor.sparkles ? 'ON' : 'OFF'}</button>
        </div>

        <div>
          <div style="font-size:10px;font-weight:700;margin-bottom:4px;">Font & Border Style</div>
          <div class="ms-chip-row" style="margin-bottom:5px;">
            ${MS_FONTS.map((f) => `<button type="button" class="ms-chip${(decor.font || 'verdana') === f.id ? ' on' : ''}" data-decor-font="${f.id}" data-target="${target}">${f.label}</button>`).join('')}
          </div>
          <div class="ms-chip-row">
            ${MS_BORDERS.map((b) => `<button type="button" class="ms-chip${(decor.borderStyle || 'solid') === b.id ? ' on' : ''}" data-decor-border="${b.id}" data-target="${target}">${b.label}</button>`).join('')}
          </div>
        </div>

        <div>
          <div style="font-size:10px;font-weight:700;margin-bottom:4px;">Custom Background Image</div>
          <div class="cp-row">
            <label class="xp-btn" style="cursor:pointer;">Upload BG <input type="file" id="ms_bg_upload" data-target="${target}" accept="image/*" style="display:none;" /></label>
            ${hasBg ? `<button type="button" class="xp-btn" data-clear-msbg="${target}">Reset BG</button>` : ''}
          </div>
        </div>

        <div>
          <div style="font-size:10px;font-weight:700;margin-bottom:4px;">Top Marquee / Glitter Banner</div>
          <div class="ms-post-row">
            <input type="text" class="ms-input" id="ms_marquee_inp" maxlength="120" value="${esc(decor.marquee || '')}" placeholder="e.g. ★ welcome 2 my page ★" />
            <button type="button" class="xp-btn blue" data-save-marquee="${target}">Save</button>
          </div>
        </div>

        <div>
          <div style="font-size:10px;font-weight:700;margin-bottom:4px;">2006 Blinkies / Stamps</div>
          <div class="ms-chip-row">
            ${BLINKIES.map((b) => `<button type="button" class="ms-chip${activeBlinkies.has(b.id) ? ' on' : ''}" data-toggle-blinkie="${b.id}" data-target="${target}">${b.text}</button>`).join('')}
          </div>
        </div>

        <div>
          <div style="font-size:10px;font-weight:700;margin-bottom:4px;">Custom CSS (True 2006 MySpace Style!)</div>
          <div class="ms-post-row">
            <input type="text" class="ms-input" id="ms_css_inp" maxlength="600" value="${esc(decor.customCss || '')}" placeholder="e.g. .ms-name { text-shadow: 0 0 8px #f472b6; }" />
            <button type="button" class="xp-btn blue" data-save-css="${target}">Apply</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderFriendsPanel(target: 'bot' | 'my' | 'group'): string {
    const list = getActiveFriends(target);
    const lib = Array.isArray(info?.libraryChars) ? info.libraryChars : [];
    const title = target === 'group' ? 'Group Chat Room Members' : target === 'my' ? 'My Top Friends' : `${info?.characterName || 'Bot'}'s Top Friends`;

    return `
      <div class="ms-drawer">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <b>👥 ${esc(title)} (${list.length}/8)</b>
          <button type="button" class="xp-btn" data-ms-panel="">Done</button>
        </div>
        <div class="ms-chip-row">
          ${list.length
            ? list.map((f: any, idx: number) => `<button type="button" class="ms-chip on" data-rm-friend="${idx}" data-target="${target}" title="Remove">${esc(f.emoji ? `${f.emoji} ` : '')}${esc(f.name)} ×</button>`).join('')
            : `<span style="color:#666;">Nobody added yet—pick characters below!</span>`}
        </div>
        <div class="ms-post-row">
          <input type="text" class="ms-input" id="ms_add_fr_inp" maxlength="32" placeholder="Add custom name…" />
          <button type="button" class="xp-btn blue" data-add-custom-fr="${target}">Add</button>
          <button type="button" class="xp-btn pink" data-add-rand-fr="${target}">🎲 Random</button>
        </div>
        ${lib.length ? `
          <div>
            <div style="font-size:10px;font-weight:700;margin-bottom:4px;">Add ANY Character from Your Lumiverse Library</div>
            <div class="ms-chip-row" style="max-height:110px;overflow-y:auto;">
              ${lib.slice(0, 40).map((c: any) => `<button type="button" class="ms-chip" data-add-lib-fr="${esc(c.id)}" data-target="${target}">+ ${esc(c.name)}</button>`).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderBlinkiesRow(decor: any): string {
    const ids = Array.isArray(decor?.blinkies) ? decor.blinkies : [];
    const items = BLINKIES.filter((b) => ids.includes(b.id));
    if (!items.length) return '';
    return `<div class="ms-blinkies">${items.map((b) => `<span class="ms-blinkie" style="background:${b.bg};color:${b.color};">${b.text}</span>`).join('')}</div>`;
  }

  function renderFriendsGrid(target: 'bot' | 'my'): string {
    const friends = getActiveFriends(target);
    if (!friends.length) return `<div style="color:var(--ms-muted);font-style:italic;">No Top Friends set yet. Tap Edit above!</div>`;
    return `<div class="ms-friends">${friends.map((f: any) => `
      <div class="ms-friend">
        ${f.imageId
          ? `<img src="/api/v1/images/${encodeURIComponent(f.imageId)}" alt="" loading="lazy" />`
          : `<div class="ms-fr-ph">${esc(f.emoji || f.name.slice(0, 1).toUpperCase())}</div>`}
        <span>${esc(f.name)}</span>
      </div>
    `).join('')}</div>`;
  }

  function buildMsCustomStyle(decor: any, customBg: string): string {
    const rules: string[] = [];
    if (customBg) rules.push(`background-image:url('${customBg}') !important;`);
    if (decor?.accentColor) {
      rules.push(`--ms-head1-bg:${decor.accentColor};--ms-card-border:${decor.accentColor};--ms-link:${decor.accentColor};`);
    }
    if (decor?.cardColor) {
      rules.push(`--ms-card:${decor.cardColor};`);
    }
    if (decor?.borderStyle) {
      rules.push(`--ms-bstyle:${decor.borderStyle};`);
    }
    return rules.length ? `style="${rules.join('')}"` : '';
  }

  function renderMySpaceHtml(): string {
    const charName = info?.characterName || 'Character';
    const myName = data.myProfile?.displayName || info?.userName || 'You';
    const target: 'bot' | 'my' = msTab === 'my' ? 'my' : 'bot';
    const decor = target === 'my' ? (data.myDecor || {}) : (data.botDecor || {});
    const customBg = msTab !== 'group' ? getCustomMsBg(target) : '';
    const inlineStyle = msTab !== 'group' ? buildMsCustomStyle(decor, customBg) : '';
    const scopedCustomCss = msTab !== 'group' && decor.customCss
      ? `<style>#rpc06_overlay .ms-page ${decor.customCss.replace(/<\/style/gi, '')}</style>`
      : '';
    const slug = (msTab === 'my' ? myName : msTab === 'group' ? 'group_chat' : charName).toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'profile';

    let contentHtml = '';

    if (msTab === 'group') {
      const members = getActiveFriends('group');
      const msgs = Array.isArray(data.groupChat) ? data.groupChat : [];
      const linesHtml = msgs.length
        ? msgs.map((m: any) => `<div class="im-line"><span class="im-sender ${m.isUser ? 'u' : 'c'}">${esc(m.sender)}:</span>${esc(m.text)}</div>`).join('')
        : `<div style="color:#666;font-style:italic;font-size:11.5px;">Tap <b>👥 Edit Room</b> above to invite ANY characters from your Lumiverse library into this group chat!</div>`;

      contentHtml = `
        <div class="ms-wrap" style="padding:0;overflow:hidden;">
          <div class="ms-box-head">
            <span>💬 MySpace Group Chat (${members.length + 1} online)</span>
            <div style="display:flex;gap:4px;">
              <button type="button" class="xp-btn pink" data-ms-panel="${msPanel === 'friends' ? '' : 'friends'}" style="padding:2px 7px !important;font-size:10px !important;">👥 Edit Room</button>
              <button type="button" class="xp-btn" data-act="clearGroup" ${!currentChatId ? 'disabled' : ''} style="padding:2px 7px !important;font-size:10px !important;">Clear</button>
            </div>
          </div>
          ${msPanel === 'friends' ? `<div style="padding:8px;">${renderFriendsPanel('group')}</div>` : ''}
          <div style="padding:6px 10px;background:var(--ms-cmt-bg);font-size:10px;color:var(--ms-link);">
            <b>In room:</b> ${esc(myName)}${members.length ? `, ${esc(members.map((m: any) => m.name).join(', '))}` : ''}
          </div>
          ${errText ? `<div class="cp-err" style="margin:6px;">${esc(errText)}</div>` : ''}
          <div class="im-log" id="gc_log" style="min-height:260px;max-height:46dvh;">${linesHtml}</div>
          <div class="im-bar">
            <input type="text" class="ms-input" id="gc_input" maxlength="320" placeholder="Drop a message in the group chat…" ${!currentChatId ? 'disabled' : ''} />
            <button type="button" class="xp-btn blue" data-act="sendGroup" ${busy || !currentChatId ? 'disabled' : ''}>${busy ? '…' : 'Send'}</button>
          </div>
        </div>
      `;
    } else if (msTab === 'my') {
      const mp = data.myProfile || {};
      const postsHtml = (data.myPosts || []).length
        ? data.myPosts.map((post: any) => `
            <div class="ms-bul">
              <div class="ms-bul-subj">${esc(post.subject)}</div>
              <div class="ms-bul-date">Posted ${esc(formatStamp(post.createdAt))}</div>
              ${post.photoUrl ? `<img class="ms-post-img" src="${post.photoUrl}" alt="" loading="lazy" />` : ''}
              ${post.body ? `<div style="margin-bottom:6px;">${esc(post.body)}</div>` : ''}
              ${(post.comments || []).length
                ? `<div style="display:flex;flex-direction:column;gap:5px;margin-top:6px;">${post.comments.map((c: any) => `
                    <div class="ms-comment">
                      <div class="ms-comment-who">${esc(c.author)}</div>
                      <div class="ms-comment-body">
                        <div class="ms-comment-ts">${esc(formatStamp(c.createdAt))}</div>
                        <div>${esc(c.text)}</div>
                      </div>
                    </div>
                  `).join('')}</div>`
                : ''}
            </div>
          `).join('')
        : `<div style="color:var(--ms-muted);font-style:italic;">Post a status or picture below—${esc(charName)}, Top Friends & random 2006 NPCs will comment!</div>`;

      const editMyHtml = msPanel === 'editMy'
        ? `
          <div class="ms-drawer">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <b>✏️ Edit My Profile</b>
              <button type="button" class="xp-btn" data-ms-panel="">Close</button>
            </div>
            <div class="cp-row">
              <label class="xp-btn pink" style="cursor:pointer;">📷 Set Profile Pic <input type="file" id="my_pfp_upload" accept="image/*" style="display:none;" /></label>
              ${myAvatarUrl ? `<button type="button" class="xp-btn" data-act="clearMyPfp">Reset Pic</button>` : ''}
            </div>
            <input type="text" class="ms-input" id="my_name_inp" maxlength="36" value="${esc(mp.displayName || myName)}" placeholder="Display Name" />
            <input type="text" class="ms-input" id="my_mood_inp" maxlength="32" value="${esc(mp.mood || '')}" placeholder="Current Mood" />
            <input type="text" class="ms-input" id="my_status_inp" maxlength="100" value="${esc(mp.status || '')}" placeholder="Status Line" />
            <textarea class="ms-textarea" id="my_about_inp" maxlength="420" placeholder="About Me…">${esc(mp.aboutMe || '')}</textarea>
            <button type="button" class="xp-btn blue" data-act="saveMyProfile">Save Profile</button>
          </div>
        ` : '';

      const myPicHtml = myAvatarUrl
        ? `<img class="ms-pic" src="${myAvatarUrl}" alt="" />`
        : `<div class="ms-pic ms-pic-ph">★</div>`;

      contentHtml = `
        ${decor.marquee ? `<div class="ms-marquee">★ ${esc(decor.marquee)} ★</div>` : ''}
        <div class="ms-wrap">
          ${errText ? `<div class="cp-err">${esc(errText)}</div>` : ''}
          <div class="cp-row">
            <button type="button" class="xp-btn pink" data-ms-panel="${msPanel === 'decor' ? '' : 'decor'}">🎨 Customize</button>
            <button type="button" class="xp-btn" data-ms-panel="${msPanel === 'friends' ? '' : 'friends'}">👥 Top Friends</button>
            <button type="button" class="xp-btn" data-ms-panel="${msPanel === 'editMy' ? '' : 'editMy'}">✏️ Edit / Pic</button>
          </div>
          ${msPanel === 'decor' ? renderDecorPanel('my') : msPanel === 'friends' ? renderFriendsPanel('my') : editMyHtml}

          <div class="ms-hero">
            ${myPicHtml}
            <div class="ms-info">
              <div class="ms-name">${esc(myName)}</div>
              <div class="ms-online"><i></i> ONLINE NOW!</div>
              <div class="ms-status">“${esc(mp.status || 'vibing in 2006')}”</div>
              <div class="ms-mood"><b>Mood:</b> ${esc(mp.mood || 'chill')}</div>
              <div class="ms-hits">HITS: ${String(mp.hits || 420).padStart(6, '0')}</div>
            </div>
          </div>

          ${renderBlinkiesRow(decor)}

          <div class="ms-player">
            <button type="button" class="ms-play-btn" data-play-prof="my" title="Play / Pause Music">${audio.playing ? '⏸' : '▶'}</button>
            <div class="ms-song-txt">♪ ${esc(mp.songTitle || 'Decode')} — ${esc(mp.songArtist || 'Paramore')}</div>
          </div>

          ${mp.aboutMe ? `<div class="ms-box orange"><div class="ms-box-head"><span>About ${esc(myName)}</span></div><div class="ms-box-body">${esc(mp.aboutMe)}</div></div>` : ''}

          <div class="ms-box orange">
            <div class="ms-box-head"><span>✍️ Post to My MySpace (Char & NPCs Comment!)</span></div>
            <div class="ms-box-body">
              <input type="text" class="ms-input" id="my_post_subj" maxlength="80" placeholder="Subject (e.g. literally can't sleep rn)" ${!currentChatId ? 'disabled' : ''} />
              <textarea class="ms-textarea" id="my_post_body" maxlength="500" placeholder="What's on your mind?" ${!currentChatId ? 'disabled' : ''}></textarea>
              ${draftPostPhoto
                ? `<div class="ms-draft-pic">
                    <img src="${draftPostPhoto}" alt="" />
                    <input type="text" class="ms-input" id="my_post_cap" maxlength="160" placeholder="Briefly describe pic (so char/NPCs see it!)" />
                    <button type="button" class="xp-btn" data-act="clearDraftPic">✕</button>
                  </div>`
                : ''}
              <div class="cp-row">
                <label class="xp-btn" style="cursor:pointer;">📷 Add Pic <input type="file" id="my_post_pic" accept="image/*" style="display:none;" ${!currentChatId ? 'disabled' : ''} /></label>
                <button type="button" class="xp-btn blue" style="flex:1;" data-act="userPost" ${busy || !currentChatId ? 'disabled' : ''}>${busy ? 'Posting & waiting for comments…' : '★ Post to MySpace'}</button>
              </div>
              ${postsHtml}
            </div>
          </div>

          <div class="ms-box">
            <div class="ms-box-head"><span>${esc(myName)}'s Top Friends</span><button type="button" class="xp-btn" data-ms-panel="friends" style="padding:2px 6px !important;font-size:9.5px !important;">Edit</button></div>
            <div class="ms-box-body">${renderFriendsGrid('my')}</div>
          </div>
        </div>
      `;
    } else {
      const p = data.profile || {};
      const picHtml = info?.characterImageId
        ? `<img class="ms-pic" src="/api/v1/images/${encodeURIComponent(info.characterImageId)}" alt="" />`
        : `<div class="ms-pic ms-pic-ph">${esc(charName.slice(0, 1).toUpperCase())}</div>`;

      const bulletinsHtml = (data.bulletins || []).length
        ? data.bulletins.slice(0, 5).map((b: any) => `
            <div class="ms-bul">
              <div class="ms-bul-subj">${esc(b.subject)}</div>
              <div class="ms-bul-date">Posted ${esc(formatStamp(b.createdAt))}</div>
              <div>${esc(b.body)}</div>
            </div>
          `).join('')
        : `<div style="color:var(--ms-muted);font-style:italic;">No bulletins yet. Tap <b>↻ Refresh</b> above to see what ${esc(charName)} vagueposts!</div>`;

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
        : `<div style="color:var(--ms-muted);font-style:italic;">No wall comments yet. Drop a comment below!</div>`;

      contentHtml = `
        ${decor.marquee ? `<div class="ms-marquee">★ ${esc(decor.marquee)} ★</div>` : ''}
        <div class="ms-wrap">
          ${errText ? `<div class="cp-err">${esc(errText)}</div>` : ''}
          ${!currentChatId ? `<div class="cp-err">Open a roleplay chat in Lumiverse to view that character's MySpace!</div>` : ''}
          <div class="cp-row">
            <button type="button" class="xp-btn pink" data-ms-panel="${msPanel === 'decor' ? '' : 'decor'}">🎨 Customize Bot's Page</button>
            <button type="button" class="xp-btn" data-ms-panel="${msPanel === 'friends' ? '' : 'friends'}">👥 Bot's Top Friends</button>
          </div>
          ${msPanel === 'decor' ? renderDecorPanel('bot') : msPanel === 'friends' ? renderFriendsPanel('bot') : ''}

          <div class="ms-hero">
            ${picHtml}
            <div class="ms-info">
              <div class="ms-name">${esc(charName)}</div>
              <div class="ms-online"><i></i> ONLINE NOW!</div>
              <div class="ms-status">“${esc(p.status || `${charName} is online`)}”</div>
              <div class="ms-mood"><b>Mood:</b> ${esc(p.mood || 'restless')}</div>
              <div class="ms-hits">HITS: ${String(p.hits || 1337).padStart(6, '0')}</div>
            </div>
          </div>

          ${renderBlinkiesRow(decor)}

          <div class="ms-player">
            <button type="button" class="ms-play-btn" data-play-prof="bot" title="Play / Pause Music">${audio.playing ? '⏸' : '▶'}</button>
            <div class="ms-song-txt">♪ ${esc(p.songTitle || 'Welcome to the Black Parade')} — ${esc(p.songArtist || 'My Chemical Romance')}</div>
          </div>

          ${p.aboutMe ? `<div class="ms-box orange"><div class="ms-box-head"><span>${esc(charName)}'s Blurbs</span></div><div class="ms-box-body">${esc(p.aboutMe)}</div></div>` : ''}

          <div class="ms-box orange">
            <div class="ms-box-head"><span>${esc(charName)}'s Bulletins</span><span>vagueposts</span></div>
            <div class="ms-box-body">${bulletinsHtml}</div>
          </div>

          <div class="ms-box">
            <div class="ms-box-head"><span>${esc(charName)}'s Top Friends</span><button type="button" class="xp-btn" data-ms-panel="friends" style="padding:2px 6px !important;font-size:9.5px !important;">Edit</button></div>
            <div class="ms-box-body">${renderFriendsGrid('bot')}</div>
          </div>

          <div class="ms-box orange">
            <div class="ms-box-head"><span>${esc(charName)}'s Wall Comments</span><span>${(data.wall || []).length}</span></div>
            <div class="ms-box-body">
              <div class="ms-post-row">
                <input type="text" class="ms-input" id="ms_wall_input" maxlength="320" placeholder="Leave a comment on ${esc(charName)}'s wall…" ${!currentChatId ? 'disabled' : ''} />
                <button type="button" class="xp-btn blue" data-act="postWall" ${busy || !currentChatId ? 'disabled' : ''}>Post</button>
              </div>
              ${wallHtml}
            </div>
          </div>
        </div>
      `;
    }

    return `
      ${scopedCustomCss}
      <div class="ie-addr">
        <b>Address</b>
        <div class="ie-url">http://www.myspace.com/${esc(slug)}</div>
        ${msTab === 'bot' ? `<button type="button" class="xp-btn blue" data-act="syncMySpace" ${busy || !currentChatId ? 'disabled' : ''}>${busy ? '…' : '↻ Refresh'}</button>` : ''}
      </div>
      <div class="ms-page${decor.sparkles && msTab !== 'group' ? ' has-sparkles' : ''}" data-ms-theme="${msTab === 'group' ? 'classic' : esc(decor.theme || 'classic')}" data-ms-font="${msTab === 'group' ? 'verdana' : esc(decor.font || 'verdana')}" ${inlineStyle}>
        <div class="ms-nav">
          <div class="ms-logo">MySpace.com<span>a place for friends</span></div>
          <div style="font-size:9.5px;">${data.injectEnabled ? '📌 RP Sync ON' : '2006'}</div>
        </div>
        <div class="ms-subnav">
          <button type="button" class="ms-tab-link${msTab === 'bot' ? ' on' : ''}" data-ms-tab="bot">👤 ${esc(charName)}'s Page</button>
          <button type="button" class="ms-tab-link${msTab === 'my' ? ' on' : ''}" data-ms-tab="my">★ My Profile</button>
          <button type="button" class="ms-tab-link${msTab === 'group' ? ' on' : ''}" data-ms-tab="group">💬 Group Chat</button>
        </div>
        ${contentHtml}
      </div>
    `;
  }

  function renderMessengerHtml(): string {
    const charName = info?.characterName || 'Character';
    const imLines = (data.im || []).length
      ? data.im.map((m: any) =>
          m.isNudge
            ? `<div class="im-line im-nudge-line">— ${esc(m.sender)} just sent a Nudge! —</div>`
            : `<div class="im-line"><span class="im-sender ${m.isUser ? 'u' : 'c'}">${esc(m.sender)}:</span>${esc(m.text)}${m.fromChat ? `<span class="im-sync-tag">from chat</span>` : ''}</div>`
        ).join('')
      : `<div style="color:#666;font-style:italic;font-size:11.5px;">Start an instant message chat with ${esc(charName)}—or turn on <b>2-Way Chat Sync</b> so you can reply either here OR straight in the Lumiverse chat!</div>`;

    return `
      <div class="im-wrap">
        <div class="im-away">
          <span><b>Away:</b> ${esc(data.profile?.awayMsg || "brb, don't wait up.")}</span>
          <button type="button" class="xp-btn ${data.chatSyncEnabled ? 'blue' : ''}" data-act="toggleChatSync" ${!currentChatId ? 'disabled' : ''} style="padding:2px 7px !important;font-size:10px !important;flex:none;">
            ${data.chatSyncEnabled ? '🔗 2-Way Sync: ON' : '🔗 2-Way Sync: OFF'}
          </button>
        </div>
        ${errText ? `<div class="cp-err" style="margin:6px;">${esc(errText)}</div>` : ''}
        <div class="im-log" id="im_log">${imLines}</div>
        <div class="im-bar">
          <input type="text" class="ms-input" id="im_input" maxlength="280" placeholder="Send an IM to ${esc(charName)}…" ${!currentChatId ? 'disabled' : ''} />
          <button type="button" class="xp-btn" data-act="nudge" ${busy || !currentChatId ? 'disabled' : ''}>🔔 Nudge</button>
          <button type="button" class="xp-btn blue" data-act="sendIm" ${busy || !currentChatId ? 'disabled' : ''}>Send</button>
        </div>
      </div>
    `;
  }

  function renderWinampHtml(): string {
    const cur = tracks[winampIdx] || tracks[0];
    return `
      <div class="wa-wrap${audio.playing ? ' playing' : ''}">
        <div class="wa-lcd">
          <div style="font-size:10px;opacity:0.75;">WINAMP 5.2 · ${cur?.url ? 'CUSTOM AUDIO' : 'SYNTH ENGINE'} · REAL AUDIO</div>
          <div style="font-size:12.5px;font-weight:800;color:#fff;">♪ ${cur ? `${esc(cur.title)} — ${esc(cur.artist)}` : 'Playlist empty — upload an MP3!'}</div>
          <div class="wa-eq">${Array.from({ length: 14 }, (_, i) => `<i style="animation-delay:${(i * 0.08).toFixed(2)}s"></i>`).join('')}</div>
          <div class="wa-vol">
            <span>🔊 Vol</span>
            <input type="range" id="wa_vol" min="0" max="100" value="${Math.round(audio.volume * 100)}" />
            <span>${Math.round(audio.volume * 100)}%</span>
          </div>
          <div class="cp-row">
            <button type="button" class="xp-btn" data-wa="prev" ${!tracks.length ? 'disabled' : ''}>⏮</button>
            <button type="button" class="xp-btn blue" data-wa="toggle" ${!tracks.length ? 'disabled' : ''}>${audio.playing ? '⏸ Pause' : '▶ Play'}</button>
            <button type="button" class="xp-btn" data-wa="next" ${!tracks.length ? 'disabled' : ''}>⏭</button>
            <button type="button" class="xp-btn pink" data-wa-pin="my" ${!currentChatId || !cur ? 'disabled' : ''}>Set My Song</button>
            <button type="button" class="xp-btn" data-wa-pin="bot" ${!currentChatId || !cur ? 'disabled' : ''}>Set Bot Song</button>
          </div>
          <div class="cp-row" style="margin-top:4px;">
            <label class="xp-btn" style="cursor:pointer;">
              📁 Upload MP3 / Audio
              <input type="file" id="wa_file" accept="audio/*" style="display:none;" />
            </label>
            ${tracks.length < DEFAULT_TRACKS.length ? `<button type="button" class="xp-btn" data-wa="reset">↺ Restore Defaults</button>` : ''}
          </div>
        </div>
        <div class="wa-list">
          ${tracks.map((t, i) => `
            <div class="wa-track-row">
              <button type="button" class="wa-track${i === winampIdx ? ' on' : ''}" data-wa-idx="${i}">
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${i + 1}. ${esc(t.artist)} - ${esc(t.title)}</span>
                <span style="flex:none;">${t.url ? 'MP3' : t.len}</span>
              </button>
              <button type="button" class="wa-del" data-wa-del="${i}" title="Delete song">×</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderEightBallHtml(): string {
    return `
      <div class="eb-wrap">
        <div style="font-size:13px;font-weight:800;color:#003399;">🎱 Magic 8-Ball (2006 Edition)</div>
        <div class="eb-orb"><div class="eb-win">${esc(eightBallText)}</div></div>
        <input type="text" class="ms-input" id="eb_q" placeholder="Ask about your crush or RP plot…" style="max-width:300px;" />
        <button type="button" class="xp-btn blue" data-act="shake8">Shake the 8-Ball</button>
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
          <div class="cp-title">🖼️ Desktop Wallpaper</div>
          <div class="cp-row">
            ${wps.map((w) => `<button type="button" class="xp-btn ${settings.wallpaper === w.id ? 'blue' : ''}" data-wp-pick="${w.id}">${w.label}</button>`).join('')}
          </div>
          <div class="cp-row">
            <label class="xp-btn pink" style="cursor:pointer;">📁 Upload Custom Wallpaper <input type="file" id="cp_wp_upload" accept="image/*" style="display:none;" /></label>
            ${customWallpaperUrl ? `<button type="button" class="xp-btn" data-act="clearWp">Reset Custom</button>` : ''}
          </div>
        </div>

        <div class="cp-group">
          <div class="cp-title">💬 2006 Vibe & Notifications</div>
          <div class="cp-row">
            <button type="button" class="xp-btn ${settings.slangMode === 'y2k' ? 'blue' : ''}" data-slang="y2k">Authentic '06 Slang</button>
            <button type="button" class="xp-btn ${settings.slangMode === 'natural' ? 'blue' : ''}" data-slang="natural">Natural In-Character</button>
            <button type="button" class="xp-btn ${settings.imToastEnabled ? 'blue' : ''}" data-act="toggleToast">
              ${settings.imToastEnabled ? '🔔 In-Chat Toasts: ON' : '🔕 In-Chat Toasts: OFF'}
            </button>
          </div>
        </div>

        <div class="cp-group">
          <div class="cp-title">📌 Chat Sync & Prompt Injection</div>
          <div style="color:#444;line-height:1.4;">
            <b>2-Way Chat Sync</b> mirrors Messenger texts into your main chat so you can reply either from Messenger OR straight from the chat box (with MSN pop-up notifications!).
          </div>
          <div class="cp-row">
            <button type="button" class="xp-btn ${data.chatSyncEnabled ? 'blue' : ''}" data-act="toggleChatSync" ${!currentChatId ? 'disabled' : ''}>
              ${data.chatSyncEnabled ? '🔗 2-Way Chat Sync: ON' : '🔗 2-Way Chat Sync: OFF'}
            </button>
            <button type="button" class="xp-btn ${data.injectEnabled ? 'blue' : ''}" data-act="toggleInject" ${!currentChatId ? 'disabled' : ''}>
              ${data.injectEnabled ? '📌 MySpace Injection: ON' : '📌 MySpace Injection: OFF'}
            </button>
            <button type="button" class="xp-btn" data-act="clearIm" ${!currentChatId ? 'disabled' : ''}>Clear IM</button>
          </div>
        </div>

        <div class="cp-group">
          <div class="cp-title">🖥️ Floating PC Icon</div>
          <div class="cp-row">
            <button type="button" class="xp-btn ${!pillHidden ? 'blue' : ''}" data-act="togglePill">
              ${pillHidden ? 'Show Circular PC Icon' : 'Hide Circular PC Icon'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function applyWallpaper() {
    screenEl.dataset.wp = settings.wallpaper;
    screenEl.style.backgroundImage = settings.wallpaper === 'custom' && customWallpaperUrl
      ? `url('${customWallpaperUrl}')`
      : '';
  }

  function renderWindow(preserveScroll = true) {
    applyWallpaper();
    smHeadEl.textContent = info?.userName ? `${info.userName}'s PC ('06)` : "LumiOS '06";
    stickyTxtEl.textContent = info?.characterName
      ? `${info.characterName} is online! Check MySpace or Group Chat.`
      : 'Open a chat to view their MySpace & Messenger.';

    startMenuEl.classList.toggle('open', startMenuOpen);

    if (activeApp === 'desktop') {
      winEl.classList.remove('open');
      taskMidEl.innerHTML = '';
      return;
    }

    const prevScroll = preserveScroll ? winBodyEl.scrollTop : 0;

    const titles: Record<Exclude<AppId, 'desktop'>, string> = {
      myspace: `🌐 MySpace.com — Internet Explorer`,
      messenger: `💬 Messenger — ${info?.characterName || 'Buddy'}`,
      winamp: `🎵 Winamp '06`,
      eightball: `🎱 Magic 8-Ball`,
      notepad: `📝 Notepad`,
      control: `⚙️ Control Panel`,
    };
    winTitleEl.textContent = titles[activeApp];

    const bodyHtml =
      activeApp === 'myspace'
        ? renderMySpaceHtml()
        : activeApp === 'messenger'
          ? renderMessengerHtml()
          : activeApp === 'winamp'
            ? renderWinampHtml()
            : activeApp === 'eightball'
              ? renderEightBallHtml()
              : activeApp === 'notepad'
                ? renderNotepadHtml()
                : renderControlPanelHtml();

    winBodyEl.innerHTML = bodyHtml;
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

    if (activeApp === 'messenger') {
      const log = winBodyEl.querySelector('#im_log');
      if (log) log.scrollTop = log.scrollHeight;
    } else if (activeApp === 'myspace' && msTab === 'group') {
      const log = winBodyEl.querySelector('#gc_log');
      if (log) log.scrollTop = log.scrollHeight;
    } else if (preserveScroll) {
      winBodyEl.scrollTop = prevScroll;
    } else {
      winBodyEl.scrollTop = 0;
    }
  }

  async function saveDecor(target: 'bot' | 'my', patch: any) {
    if (!currentChatId) return;
    const prev = target === 'my' ? (data.myDecor || {}) : (data.botDecor || {});
    const next = { ...prev, ...patch };
    if (target === 'my') data.myDecor = next;
    else data.botDecor = next;
    renderWindow(true);
    const res = await rpc('rpc06_save_decor', { chatId: currentChatId, target, decor: next }).catch(() => null);
    if (res?.data) data = res.data;
    renderWindow(true);
  }

  async function saveFriends(target: 'bot' | 'my' | 'group', friends: any[]) {
    if (!currentChatId) return;
    const clipped = friends.slice(0, 8);
    if (target === 'my') data.myTopFriends = clipped;
    else if (target === 'group') data.groupMembers = clipped;
    else data.botTopFriends = clipped;
    renderWindow(true);
    const res = await rpc('rpc06_save_friends', { chatId: currentChatId, target, friends: clipped }).catch(() => null);
    if (res?.data) data = res.data;
    renderWindow(true);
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
    renderWindow(true);
  }

  function openPC() {
    isOpen = true;
    startMenuOpen = false;
    toastEl.classList.remove('show');
    overlay.classList.add('open');
    renderWindow(false);
    void loadPC();
  }

  function closePC() {
    isOpen = false;
    startMenuOpen = false;
    audio.stop();
    overlay.classList.remove('open');
  }

  // ---------- Event Delegation ----------
  overlay.addEventListener('click', async (e) => {
    const target = e.target as HTMLElement;

    const openBtn = target?.closest?.('[data-open]') as HTMLElement | null;
    if (openBtn) {
      activeApp = openBtn.dataset.open as AppId;
      startMenuOpen = false;
      msPanel = '';
      errText = '';
      renderWindow(false);
      return;
    }

    const msTabBtn = target?.closest?.('[data-ms-tab]') as HTMLElement | null;
    if (msTabBtn) {
      msTab = msTabBtn.dataset.msTab as MySpaceTab;
      msPanel = '';
      errText = '';
      renderWindow(false);
      return;
    }

    const panelBtn = target?.closest?.('[data-ms-panel]') as HTMLElement | null;
    if (panelBtn) {
      msPanel = (panelBtn.dataset.msPanel || '') as any;
      renderWindow(true);
      return;
    }

    const playProfBtn = target?.closest?.('[data-play-prof]') as HTMLElement | null;
    if (playProfBtn) {
      const p = playProfBtn.dataset.playProf === 'my' ? data.myProfile : data.profile;
      playProfileTrack(p?.songTitle || '', p?.songArtist || '', p?.songUrl || '');
      return;
    }

    const decorThemeBtn = target?.closest?.('[data-decor-theme]') as HTMLElement | null;
    if (decorThemeBtn) {
      const tgt = decorThemeBtn.dataset.target === 'my' ? 'my' : 'bot';
      await saveDecor(tgt, { theme: decorThemeBtn.dataset.decorTheme });
      return;
    }

    const decorFontBtn = target?.closest?.('[data-decor-font]') as HTMLElement | null;
    if (decorFontBtn) {
      const tgt = decorFontBtn.dataset.target === 'my' ? 'my' : 'bot';
      await saveDecor(tgt, { font: decorFontBtn.dataset.decorFont });
      return;
    }

    const decorBorderBtn = target?.closest?.('[data-decor-border]') as HTMLElement | null;
    if (decorBorderBtn) {
      const tgt = decorBorderBtn.dataset.target === 'my' ? 'my' : 'bot';
      await saveDecor(tgt, { borderStyle: decorBorderBtn.dataset.decorBorder });
      return;
    }

    const sparkBtn = target?.closest?.('[data-toggle-sparkles]') as HTMLElement | null;
    if (sparkBtn) {
      const tgt = sparkBtn.dataset.toggleSparkles === 'my' ? 'my' : 'bot';
      const cur = Boolean((tgt === 'my' ? data.myDecor : data.botDecor)?.sparkles);
      await saveDecor(tgt, { sparkles: !cur });
      return;
    }

    const resetColBtn = target?.closest?.('[data-reset-colors]') as HTMLElement | null;
    if (resetColBtn) {
      const tgt = resetColBtn.dataset.resetColors === 'my' ? 'my' : 'bot';
      await saveDecor(tgt, { accentColor: '', cardColor: '' });
      return;
    }

    const saveMarqBtn = target?.closest?.('[data-save-marquee]') as HTMLElement | null;
    if (saveMarqBtn) {
      const tgt = saveMarqBtn.dataset.saveMarquee === 'my' ? 'my' : 'bot';
      const inp = winBodyEl.querySelector('#ms_marquee_inp') as HTMLInputElement | null;
      await saveDecor(tgt, { marquee: inp?.value?.trim() || '' });
      return;
    }

    const saveCssBtn = target?.closest?.('[data-save-css]') as HTMLElement | null;
    if (saveCssBtn) {
      const tgt = saveCssBtn.dataset.saveCss === 'my' ? 'my' : 'bot';
      const inp = winBodyEl.querySelector('#ms_css_inp') as HTMLInputElement | null;
      await saveDecor(tgt, { customCss: inp?.value?.trim() || '' });
      return;
    }

    const blinkBtn = target?.closest?.('[data-toggle-blinkie]') as HTMLElement | null;
    if (blinkBtn) {
      const tgt = blinkBtn.dataset.target === 'my' ? 'my' : 'bot';
      const id = blinkBtn.dataset.toggleBlinkie!;
      const cur = Array.isArray((tgt === 'my' ? data.myDecor : data.botDecor)?.blinkies)
        ? [...(tgt === 'my' ? data.myDecor : data.botDecor).blinkies]
        : [];
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      await saveDecor(tgt, { blinkies: next });
      return;
    }

    const clearBgBtn = target?.closest?.('[data-clear-msbg]') as HTMLElement | null;
    if (clearBgBtn && currentChatId) {
      const tgt = clearBgBtn.dataset.clearMsbg === 'my' ? 'my' : 'bot';
      try { localStorage.removeItem(msBgKey(currentChatId, tgt)); } catch {}
      renderWindow(true);
      return;
    }

    const rmFrBtn = target?.closest?.('[data-rm-friend]') as HTMLElement | null;
    if (rmFrBtn) {
      const tgt = rmFrBtn.dataset.target as 'bot' | 'my' | 'group';
      const idx = Number(rmFrBtn.dataset.rmFriend);
      const list = [...getActiveFriends(tgt)];
      if (idx >= 0 && idx < list.length) {
        list.splice(idx, 1);
        await saveFriends(tgt, list);
      }
      return;
    }

    const addCustomFrBtn = target?.closest?.('[data-add-custom-fr]') as HTMLElement | null;
    if (addCustomFrBtn) {
      const tgt = addCustomFrBtn.dataset.addCustomFr as 'bot' | 'my' | 'group';
      const inp = winBodyEl.querySelector('#ms_add_fr_inp') as HTMLInputElement | null;
      const name = inp?.value?.trim();
      if (!name) return;
      await saveFriends(tgt, [...getActiveFriends(tgt), { id: `cfr_${Date.now()}`, name, emoji: '★' }]);
      return;
    }

    const addRandFrBtn = target?.closest?.('[data-add-rand-fr]') as HTMLElement | null;
    if (addRandFrBtn) {
      const tgt = addRandFrBtn.dataset.addRandFr as 'bot' | 'my' | 'group';
    const waDelBtn = target?.closest?.('[data-wa-del]') as HTMLElement | null;
    if (waDelBtn) {
      const idx = Number(waDelBtn.dataset.waDel);
      if (Number.isInteger(idx) && idx >= 0 && idx < tracks.length) {
        const removed = tracks[idx];
        if (removed?.url && removed.url.startsWith('blob:')) {
          try { URL.revokeObjectURL(removed.url); } catch {}
        }
        if (idx === winampIdx && audio.playing) audio.stop();
        tracks.splice(idx, 1);
        winampIdx = tracks.length ? Math.min(winampIdx, tracks.length - 1) : 0;
        renderWindow(true);
      }
      return;
    }

    const waBtn = target?.closest?.('[data-wa]') as HTMLElement | null;
    if (waBtn) {
      const a = waBtn.dataset.wa;
      if (a === 'reset') {
        tracks = [...DEFAULT_TRACKS];
        winampIdx = 0;
      } else if (a === 'prev' && tracks.length) {
        winampIdx = (winampIdx - 1 + tracks.length) % tracks.length;
        audio.play(tracks[winampIdx]);
      } else if (a === 'next' && tracks.length) {
        winampIdx = (winampIdx + 1) % tracks.length;
        audio.play(tracks[winampIdx]);
      } else if (a === 'toggle' && tracks.length) {
        if (audio.playing) audio.stop();
        else audio.play(tracks[winampIdx]);
      }
      renderWindow(true);
      return;
    }

    const waIdxBtn = target?.closest?.('[data-wa-idx]') as HTMLElement | null;
    if (waIdxBtn) {
      winampIdx = Number(waIdxBtn.dataset.waIdx) || 0;
      audio.play(tracks[winampIdx]);
      renderWindow(true);
      return;
    }

    const waPinBtn = target?.closest?.('[data-wa-pin]') as HTMLElement | null;
    if (waPinBtn && currentChatId) {
      const cur = tracks[winampIdx] || tracks[0];
      const res = await rpc('rpc06_set_song', {
        chatId: currentChatId,
        target: waPinBtn.dataset.waPin,
        songTitle: cur.title,
        songArtist: cur.artist,
        songUrl: cur.url || '',
      }).catch(() => null);
      if (res?.data) data = res.data;
      waPinBtn.textContent = 'Set ✓';
      setTimeout(() => renderWindow(true), 800);
      return;
    }

    const slangBtn = target?.closest?.('[data-slang]') as HTMLElement | null;
    if (slangBtn) {
      const slangMode = slangBtn.dataset.slang === 'natural' ? 'natural' : 'y2k';
      settings.slangMode = slangMode;
      renderWindow(true);
      await rpc('rpc06_save_settings', { settings: { slangMode } }).catch(() => {});
      return;
    }

    const wpBtn = target?.closest?.('[data-wp-pick]') as HTMLElement | null;
    if (wpBtn) {
      const wallpaper = wpBtn.dataset.wpPick as WallpaperId;
      settings.wallpaper = wallpaper;
      renderWindow(true);
      await rpc('rpc06_save_settings', { settings: { wallpaper } }).catch(() => {});
      return;
    }

    const actBtn = target?.closest?.('[data-act]') as HTMLElement | null;
    if (!actBtn) return;
    const act = actBtn.dataset.act;

    if (act === 'close') closePC();
    else if (act === 'desktop') { activeApp = 'desktop'; startMenuOpen = false; renderWindow(false); }
    else if (act === 'toggleStart') { startMenuOpen = !startMenuOpen; startMenuEl.classList.toggle('open', startMenuOpen); }
    else if (act === 'togglePill') {
      pillHidden = !pillHidden;
      pill.hidden = pillHidden;
    else if (act === 'clearWp') {
      customWallpaperUrl = '';
      settings.wallpaper = 'bliss';
      try { localStorage.removeItem(WP_IMG_KEY); } catch {}
      renderWindow(true);
      await rpc('rpc06_save_settings', { settings: { wallpaper: 'bliss' } }).catch(() => {});
    } else if (act === 'clearMyPfp') {
      myAvatarUrl = '';
      try { localStorage.removeItem(MY_AVATAR_KEY); } catch {}
      renderWindow(true);
    } else if (act === 'clearDraftPic') {
      draftPostPhoto = '';
      renderWindow(true);
    } else if (act === 'shake8') {
      triggerNudgeShake();
      eightBallText = EIGHT_BALL_ANSWERS[Math.floor(Math.random() * EIGHT_BALL_ANSWERS.length)];
      renderWindow(true);
    } else if (act === 'saveMyProfile' && currentChatId) {
      const displayName = (winBodyEl.querySelector('#my_name_inp') as HTMLInputElement | null)?.value || '';
      const mood = (winBodyEl.querySelector('#my_mood_inp') as HTMLInputElement | null)?.value || '';
      const status = (winBodyEl.querySelector('#my_status_inp') as HTMLInputElement | null)?.value || '';
      const aboutMe = (winBodyEl.querySelector('#my_about_inp') as HTMLTextAreaElement | null)?.value || '';
      const res = await rpc('rpc06_save_my_profile', { chatId: currentChatId, myProfile: { displayName, mood, status, aboutMe } }).catch(() => null);
      if (res?.data) data = res.data;
      msPanel = '';
      renderWindow(true);
    } else if (act === 'toggleInject' && currentChatId) {
      data.injectEnabled = !data.injectEnabled;
      renderWindow(true);
      await rpc('rpc06_set_flags', { chatId: currentChatId, injectEnabled: data.injectEnabled }).catch(() => {});
    } else if (act === 'toggleChatSync' && currentChatId) {
      data.chatSyncEnabled = !data.chatSyncEnabled;
      renderWindow(true);
      await rpc('rpc06_set_flags', { chatId: currentChatId, chatSyncEnabled: data.chatSyncEnabled }).catch(() => {});
    } else if (act === 'clearIm' && currentChatId) {
      const res = await rpc('rpc06_clear_im', { chatId: currentChatId }).catch(() => null);
      if (res?.data) data = res.data;
      renderWindow(true);
    } else if (act === 'clearGroup' && currentChatId) {
      const res = await rpc('rpc06_clear_group', { chatId: currentChatId }).catch(() => null);
      if (res?.data) data = res.data;
      renderWindow(true);
    } else if (act === 'syncMySpace' && currentChatId && !busy) {
      busy = true; errText = ''; renderWindow(true);
      try {
        const res = await rpc('rpc06_myspace_sync', { chatId: currentChatId }, 0);
        if (res?.data) data = res.data;
      } catch (err: any) { errText = err?.message || String(err); }
      finally { busy = false; renderWindow(true); }
    } else if (act === 'postWall' && currentChatId && !busy) {
      const text = (winBodyEl.querySelector('#ms_wall_input') as HTMLInputElement | null)?.value?.trim();
      if (!text) return;
      busy = true; errText = ''; renderWindow(true);
      try {
        const res = await rpc('rpc06_wall_post', { chatId: currentChatId, text }, 0);
        if (res?.data) data = res.data;
      } catch (err: any) { errText = err?.message || String(err); }
      finally { busy = false; renderWindow(true); }
    } else if (act === 'userPost' && currentChatId && !busy) {
      const subject = (winBodyEl.querySelector('#my_post_subj') as HTMLInputElement | null)?.value?.trim() || '';
      const body = (winBodyEl.querySelector('#my_post_body') as HTMLTextAreaElement | null)?.value?.trim() || '';
      const photoCaption = (winBodyEl.querySelector('#my_post_cap') as HTMLInputElement | null)?.value?.trim() || '';
      if (!body && !draftPostPhoto) return;
      busy = true; errText = ''; renderWindow(true);
      try {
        const res = await rpc('rpc06_user_post', {
          chatId: currentChatId,
          subject,
          body,
          photoUrl: draftPostPhoto,
          photoCaption,
        }, 0);
        if (res?.data) data = res.data;
        draftPostPhoto = '';
      } catch (err: any) { errText = err?.message || String(err); }
      finally { busy = false; renderWindow(true); }
    } else if (act === 'sendGroup' && currentChatId && !busy) {
      const text = (winBodyEl.querySelector('#gc_input') as HTMLInputElement | null)?.value?.trim();
      if (!text) return;
      busy = true; errText = ''; renderWindow(true);
      try {
        const res = await rpc('rpc06_group_send', { chatId: currentChatId, text }, 0);
        if (res?.data) data = res.data;
      } catch (err: any) { errText = err?.message || String(err); }
      finally { busy = false; renderWindow(true); }
    } else if ((act === 'sendIm' || act === 'nudge') && currentChatId && !busy) {
      const isNudge = act === 'nudge';
      const text = isNudge ? '' : (winBodyEl.querySelector('#im_input') as HTMLInputElement | null)?.value?.trim() || '';
      if (!isNudge && !text) return;
      if (isNudge) triggerNudgeShake();
      busy = true; errText = ''; renderWindow(true);
      try {
        const res = await rpc('rpc06_im_send', { chatId: currentChatId, text, isNudge }, 0);
        if (res?.data) data = res.data;
      } catch (err: any) { errText = err?.message || String(err); }
      finally { busy = false; renderWindow(true); }
    }
  });

  overlay.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key !== 'Enter') return;
    const target = e.target as HTMLElement;
    if (target?.id === 'ms_wall_input') { e.preventDefault(); (winBodyEl.querySelector('[data-act="postWall"]') as HTMLElement | null)?.click(); }
    else if (target?.id === 'im_input') { e.preventDefault(); (winBodyEl.querySelector('[data-act="sendIm"]') as HTMLElement | null)?.click(); }
    else if (target?.id === 'gc_input') { e.preventDefault(); (winBodyEl.querySelector('[data-act="sendGroup"]') as HTMLElement | null)?.click(); }
  });

  overlay.addEventListener('change', async (e: Event) => {
    const target = e.target as HTMLElement;
    if (target?.id === 'cp_conn') {
      const connectionId = (target as HTMLSelectElement).value;
      settings.connectionId = connectionId;
      void rpc('rpc06_save_settings', { settings: { connectionId } }).catch(() => {});
    } else if (target?.id === 'ms_accent_col') {
      const inp = target as HTMLInputElement;
      const tgt = inp.dataset.target === 'my' ? 'my' : 'bot';
      void saveDecor(tgt, { accentColor: inp.value });
    } else if (target?.id === 'ms_card_col') {
      const inp = target as HTMLInputElement;
      const tgt = inp.dataset.target === 'my' ? 'my' : 'bot';
      void saveDecor(tgt, { cardColor: inp.value });
    } else if (target?.id === 'wa_file') {
      const file = (target as HTMLInputElement).files?.[0];
      if (!file) return;
      const objUrl = URL.createObjectURL(file);
      const cleanName = file.name.replace(/\.[^.]+$/, '');
      tracks.unshift({ title: cleanName, artist: 'My Upload', len: 'MP3', url: objUrl });
      winampIdx = 0;
      audio.play(tracks[0]);
      renderWindow(true);
    } else if (target?.id === 'cp_wp_upload') {
      const file = (target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        customWallpaperUrl = await compressImage(file, 720, 0.74);
        try { localStorage.setItem(WP_IMG_KEY, customWallpaperUrl); } catch {}
        settings.wallpaper = 'custom';
        renderWindow(true);
        void rpc('rpc06_save_settings', { settings: { wallpaper: 'custom' } }).catch(() => {});
      } catch (err: any) { errText = err?.message || String(err); renderWindow(true); }
    } else if (target?.id === 'my_pfp_upload') {
      const file = (target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        myAvatarUrl = await compressImage(file, 320, 0.78);
        try { localStorage.setItem(MY_AVATAR_KEY, myAvatarUrl); } catch {}
        renderWindow(true);
      } catch (err: any) { errText = err?.message || String(err); renderWindow(true); }
    } else if (target?.id === 'my_post_pic') {
      const file = (target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        draftPostPhoto = await compressImage(file, 440, 0.72);
        renderWindow(true);
      } catch (err: any) { errText = err?.message || String(err); renderWindow(true); }
    } else if (target?.id === 'ms_bg_upload' && currentChatId) {
      const inp = target as HTMLInputElement;
      const file = inp.files?.[0];
      if (!file) return;
      const tgt = inp.dataset.target === 'my' ? 'my' : 'bot';
      try {
        const dataUrl = await compressImage(file, 680, 0.72);
        try { localStorage.setItem(msBgKey(currentChatId, tgt), dataUrl); } catch {}
        renderWindow(true);
      } catch (err: any) { errText = err?.message || String(err); renderWindow(true); }
    }
  });

  overlay.addEventListener('input', (e: Event) => {
    const target = e.target as HTMLElement;
    if (target?.id === 'wa_vol') {
      const v = Number((target as HTMLInputElement).value) / 100;
      audio.setVolume(v);
      const lbl = target.nextElementSibling;
      if (lbl) lbl.textContent = `${Math.round(v * 100)}%`;
    } else if (target?.id === 'np_area' && currentChatId) {
      data.notes = (target as HTMLTextAreaElement).value;
      const st = winBodyEl.querySelector('#np_status');
      if (st) st.textContent = 'Saving…';
      if (notesSaveTimer) clearTimeout(notesSaveTimer);
      notesSaveTimer = setTimeout(() => {
        void rpc('rpc06_save_notes', { chatId: currentChatId, notes: data.notes })
          .then(() => { const s = winBodyEl.querySelector('#np_status'); if (s) s.textContent = 'Saved ✓'; })
          .catch(() => {});
      }, 450);
    }
  });

  // Subscribe to Lumiverse chat switches & new replies (for 2-Way Chat Sync + MSN Toasts)
  const unsubs: Array<() => void> = [];
  if (typeof ctx.events?.on === 'function') {
    const u1 = ctx.events.on('CHAT_SWITCHED', (p: any) => {
      currentChatId = p?.chatId || null;
      errText = '';
      msPanel = '';
      if (currentChatId) void loadPC();
      else { info = null; renderWindow(false); }
    });
    if (typeof u1 === 'function') unsubs.push(u1);

    const u2 = ctx.events.on('GENERATION_ENDED', (p: any) => {
      const cid = p?.chatId || currentChatId || detectChatId();
      if (!cid) return;
      currentChatId = cid;
      void rpc('rpc06_sync_chat_turn', { chatId: cid }, 12000)
        .then((res) => {
          if (res?.data) data = res.data;
          if (res?.toast) {
            showImToast(res.toast.sender, res.toast.text, res.toast.imageId);
          }
          if (isOpen && activeApp === 'messenger') renderWindow(true);
        })
        .catch(() => {});
    });
    if (typeof u2 === 'function') unsubs.push(u2);
  }

  currentChatId = detectChatId();
  if (currentChatId) void loadPC();

  return () => {
    clearInterval(clockTimer);
    if (toastTimer) clearTimeout(toastTimer);
    if (notesSaveTimer) clearTimeout(notesSaveTimer);
    audio.destroy();
    window.removeEventListener('resize', onResize);
    window.removeEventListener('keydown', onKeyDown);
    unsubBackend?.();
    unsubActionClick?.();
    composerAction?.destroy?.();
    for (const [, entry] of pending) entry.reject(new Error('Extension unloaded'));
    pending.clear();
    pill.remove();
    toastEl.remove();
    overlay.remove();
    styleEl.remove();
  };
}
