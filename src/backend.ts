/**
 * LumiOS '06 (v2.3.2) — Lumiverse Spindle Backend (Freeze & Performance Fix)
 *
 * - Never fetches 120 character cards on open or per-reply sync (lazy-loads library only
 *   when the user opens the Top Friends / Group Room picker via `rpc06_list_chars`)
 * - `rpc06_sync_chat_turn` returns only `{ im, toast }` (tiny payload, no photo re-transfer)
 * - Per-chat in-flight lock prevents overlapping syncs from piling up during rapid swipes
 * - Full Regen/Swipe-aware MySpace/AIM/MSN parser + Single/Bulk Delete + Post Delete
 * - Operator-scoped safe (`userId` + `frontendSessionId`)
 */

declare const spindle: any;

type SlangMode = 'y2k' | 'natural';
type WallpaperId = 'bliss' | 'midnight' | 'pink06' | 'matrix' | 'custom';
type MySpaceTheme =
  | 'classic' | 'scene' | 'y2k' | 'goth' | 'pastel' | 'cyber' | 'mcbling' | 'grunge' | 'vapor' | 'coquette';
type MySpaceFont = 'verdana' | 'comic' | 'mono' | 'serif' | 'impact';
type MySpaceBorder = 'solid' | 'dashed' | 'dotted' | 'double' | 'groove';

interface PCSettings {
  connectionId: string;
  slangMode: SlangMode;
  wallpaper: WallpaperId;
  imToastEnabled: boolean;
}

interface ProfileDecor {
  theme: MySpaceTheme;
  accentColor: string;
  cardColor: string;
  font: MySpaceFont;
  borderStyle: MySpaceBorder;
  sparkles: boolean;
  marquee: string;
  blinkies: string[];
  customCss: string;
}

interface FriendItem {
  id: string;
  name: string;
  imageId?: string | null;
  emoji?: string;
}

interface Bulletin {
  id: string;
  subject: string;
  body: string;
  createdAt: number;
}

interface WallComment {
  id: string;
  author: string;
  isUser: boolean;
  text: string;
  createdAt: number;
}

interface UserPost {
  id: string;
  subject: string;
  body: string;
  photoUrl?: string;
  photoCaption?: string;
  createdAt: number;
  comments: WallComment[];
}

interface GroupMessage {
  id: string;
  sender: string;
  isUser: boolean;
  text: string;
  createdAt: number;
}

interface ImMessage {
  id: string;
  sender: string;
  subject?: string;
  isUser: boolean;
  text: string;
  isNudge?: boolean;
  fromChat?: boolean;
  createdAt: number;
}

interface ChatPCData {
  profile: {
    mood: string;
    status: string;
    songTitle: string;
    songArtist: string;
    songUrl?: string;
    aboutMe: string;
    awayMsg: string;
    hits: number;
    updatedAt: number;
  };
  botDecor: ProfileDecor;
  botTopFriends: FriendItem[] | null;
  myProfile: {
    displayName: string;
    mood: string;
    status: string;
    songTitle: string;
    songArtist: string;
    songUrl?: string;
    aboutMe: string;
    hits: number;
  };
  myDecor: ProfileDecor;
  myTopFriends: FriendItem[] | null;
  groupMembers: FriendItem[] | null;
  myPosts: UserPost[];
  bulletins: Bulletin[];
  wall: WallComment[];
  groupChat: GroupMessage[];
  im: ImMessage[];
  dismissedSyncIds: string[];
  notes: string;
  injectEnabled: boolean;
  chatSyncEnabled: boolean;
  lastSyncedChatMsgId: string;
}

interface ConnectionSummary {
  id: string;
  name: string;
  provider: string;
  model: string;
  isDefault: boolean;
}

const VALID_THEMES = new Set<MySpaceTheme>([
  'classic', 'scene', 'y2k', 'goth', 'pastel', 'cyber', 'mcbling', 'grunge', 'vapor', 'coquette',
]);
const VALID_FONTS = new Set<MySpaceFont>(['verdana', 'comic', 'mono', 'serif', 'impact']);
const VALID_BORDERS = new Set<MySpaceBorder>(['solid', 'dashed', 'dotted', 'double', 'groove']);

const syncInFlight = new Set<string>();

function defaultDecor(theme: MySpaceTheme = 'classic'): ProfileDecor {
  return {
    theme,
    accentColor: '',
    cardColor: '',
    font: 'verdana',
    borderStyle: 'solid',
    sparkles: false,
    marquee: '',
    blinkies: ['2006_vibes', 'music_life'],
    customCss: '',
  };
}

function defaultChatData(charName = 'Character', userName = 'You'): ChatPCData {
  return {
    profile: {
      mood: 'contemplative',
      status: `${charName} is online`,
      songTitle: 'Welcome to the Black Parade',
      songArtist: 'My Chemical Romance',
      songUrl: '',
      aboutMe: '',
      awayMsg: "brb, don't wait up.",
      hits: 1337,
      updatedAt: 0,
    },
    botDecor: defaultDecor('classic'),
    botTopFriends: null,
    myProfile: {
      displayName: userName,
      mood: 'vibing',
      status: 'listening to music & ignoring homework',
      songTitle: 'Decode',
      songArtist: 'Paramore',
      songUrl: '',
      aboutMe: 'welcome to my page!! leave a comment b4 u go <3',
      hits: 420,
    },
    myDecor: defaultDecor('y2k'),
    myTopFriends: null,
    groupMembers: null,
    myPosts: [],
    bulletins: [],
    wall: [],
    groupChat: [],
    im: [],
    dismissedSyncIds: [],
    notes: '',
    injectEnabled: false,
    chatSyncEnabled: false,
    lastSyncedChatMsgId: '',
  };
}

function replyTo(payload: Record<string, unknown>, userId?: string, frontendSessionId?: string) {
  const opts = frontendSessionId ? { frontendSessionId } : undefined;
  spindle.sendToFrontend(payload, userId, opts);
}

function getActiveMessageContent(m: any): string {
  const swipeId = typeof m?.swipe_id === 'number' && m.swipe_id >= 0 ? m.swipe_id : 0;
  if (Array.isArray(m?.swipes) && typeof m.swipes[swipeId] === 'string' && m.swipes[swipeId].trim()) {
    return m.swipes[swipeId];
  }
  return typeof m?.content === 'string' ? m.content : '';
}

function cleanProse(raw: string): string {
  let t = String(raw || '').slice(0, 12_000);
  t = t.replace(/```[\s\S]*?```/g, ' ');
  t = t.replace(/<(?:think|thinking|reasoning|analysis|status|tracker|hud)\b[^>]*>[\s\S]*?<\/(?:think|thinking|reasoning|analysis|status|tracker|hud)\s*>/gi, ' ');
  t = t.replace(/<(?:think|thinking|reasoning)\b[^>]*>[\s\S]*$/i, ' ');
  t = t.replace(/<[^>]+>/g, ' ');
  return t.replace(/\s+/g, ' ').trim();
}

function escapeHtml(s: string): string {
  return String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c));
}

function dataKey(chatId: string): string {
  return `pc06/${String(chatId).replace(/[^\w.-]/g, '_')}.json`;
}

function sanitizeColor(v: unknown): string {
  const s = String(v || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s : '';
}

function sanitizeDecor(raw: any, fallbackTheme: MySpaceTheme): ProfileDecor {
  const theme: MySpaceTheme = VALID_THEMES.has(raw?.theme) ? raw.theme : fallbackTheme;
  const font: MySpaceFont = VALID_FONTS.has(raw?.font) ? raw.font : 'verdana';
  const borderStyle: MySpaceBorder = VALID_BORDERS.has(raw?.borderStyle) ? raw.borderStyle : 'solid';
  return {
    theme,
    accentColor: sanitizeColor(raw?.accentColor),
    cardColor: sanitizeColor(raw?.cardColor),
    font,
    borderStyle,
    sparkles: Boolean(raw?.sparkles),
    marquee: typeof raw?.marquee === 'string' ? raw.marquee.trim().slice(0, 120) : '',
    blinkies: Array.isArray(raw?.blinkies)
      ? raw.blinkies.map(String).filter(Boolean).slice(0, 10)
      : defaultDecor(theme).blinkies,
    customCss: typeof raw?.customCss === 'string' ? raw.customCss.slice(0, 600) : '',
  };
}

function sanitizeFriends(raw: any): FriendItem[] | null {
  if (!Array.isArray(raw)) return null;
  return raw
    .filter((f) => f && typeof f.name === 'string' && f.name.trim())
    .slice(0, 8)
    .map((f, idx) => ({
      id: String(f.id || `fr_${Date.now()}_${idx}`),
      name: String(f.name).trim().slice(0, 32),
      imageId: f.imageId ? String(f.imageId) : null,
      emoji: f.emoji ? String(f.emoji).slice(0, 4) : undefined,
    }));
}

async function readSettings(userId?: string): Promise<PCSettings> {
  const uOpt = userId ? { userId } : {};
  const saved = await spindle.userStorage
    .getJson('settings.json', { fallback: {}, ...uOpt })
    .catch(() => ({}));
  const wp = saved?.wallpaper;
  const wallpaper: WallpaperId =
    wp === 'midnight' || wp === 'pink06' || wp === 'matrix' || wp === 'custom' ? wp : 'bliss';
  return {
    connectionId: typeof saved?.connectionId === 'string' ? saved.connectionId : '',
    slangMode: saved?.slangMode === 'natural' ? 'natural' : 'y2k',
    wallpaper,
    imToastEnabled: saved?.imToastEnabled !== false,
  };
}

async function saveSettings(patch: Partial<PCSettings>, userId?: string): Promise<PCSettings> {
  const uOpt = userId ? { userId } : {};
  const prev = await readSettings(userId);
  const wp = patch.wallpaper;
  const wallpaper: WallpaperId =
    wp === 'bliss' || wp === 'midnight' || wp === 'pink06' || wp === 'matrix' || wp === 'custom'
      ? wp
      : prev.wallpaper;
  const next: PCSettings = {
    connectionId: typeof patch.connectionId === 'string' ? patch.connectionId : prev.connectionId,
    slangMode: patch.slangMode === 'natural' ? 'natural' : patch.slangMode === 'y2k' ? 'y2k' : prev.slangMode,
    wallpaper,
    imToastEnabled: typeof patch.imToastEnabled === 'boolean' ? patch.imToastEnabled : prev.imToastEnabled,
  };
  await spindle.userStorage.setJson('settings.json', next, { ...uOpt });
  return next;
}

async function readChatData(chatId: string, charName: string, userName: string, userId?: string): Promise<ChatPCData> {
  const uOpt = userId ? { userId } : {};
  const saved = await spindle.userStorage
    .getJson(dataKey(chatId), { fallback: null, ...uOpt })
    .catch(() => null);
  const base = defaultChatData(charName, userName);
  if (!saved || typeof saved !== 'object') return base;
  return {
    profile: { ...base.profile, ...(saved.profile || {}) },
    botDecor: sanitizeDecor(saved.botDecor, 'classic'),
    botTopFriends: sanitizeFriends(saved.botTopFriends),
    myProfile: { ...base.myProfile, ...(saved.myProfile || {}) },
    myDecor: sanitizeDecor(saved.myDecor, 'y2k'),
    myTopFriends: sanitizeFriends(saved.myTopFriends),
    groupMembers: sanitizeFriends(saved.groupMembers),
    myPosts: Array.isArray(saved.myPosts) ? saved.myPosts : [],
    bulletins: Array.isArray(saved.bulletins) ? saved.bulletins : [],
    wall: Array.isArray(saved.wall) ? saved.wall : [],
    groupChat: Array.isArray(saved.groupChat) ? saved.groupChat : [],
    im: Array.isArray(saved.im) ? saved.im : [],
    dismissedSyncIds: Array.isArray(saved.dismissedSyncIds) ? saved.dismissedSyncIds.map(String).slice(-120) : [],
    notes: typeof saved.notes === 'string' ? saved.notes : '',
    injectEnabled: Boolean(saved.injectEnabled),
    chatSyncEnabled: Boolean(saved.chatSyncEnabled),
    lastSyncedChatMsgId: typeof saved.lastSyncedChatMsgId === 'string' ? saved.lastSyncedChatMsgId : '',
  };
}

async function writeChatData(chatId: string, data: ChatPCData, userId?: string) {
  const uOpt = userId ? { userId } : {};
  await spindle.userStorage.setJson(dataKey(chatId), data, { ...uOpt });
}

async function listConnections(userId?: string): Promise<ConnectionSummary[]> {
  try {
    const raw = await spindle.connections.list(userId);
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((c: any) => c && c.id)
      .map((c: any) => ({
        id: String(c.id),
        name: String(c.name || c.model || 'Connection').trim(),
        provider: String(c.provider || '').trim(),
        model: String(c.model || '').trim(),
        isDefault: Boolean(c.is_default ?? c.isDefault),
      }));
  } catch {
    return [];
  }
}

/**
 * Lightweight chat context: fetches ONLY the active chat, active character, and last N messages.
 * Does NOT scan 120 character cards!
 */
async function getChatContext(chatId: string, userId?: string, tailCount = 16) {
  let chat: any = null;
  try { chat = await spindle.chats.get(chatId); } catch {}

  const charId = chat?.character_id ? String(chat.character_id) : '';
  let character: any = null;
  if (charId) {
    try { character = await spindle.characters.get(charId); } catch {}
  }

  let messages: any[] = [];
  try {
    messages = await spindle.chat.getMessages(chatId, { tail: tailCount });
  } catch {
    try { messages = await spindle.chat.getMessages(chatId, { tail: tailCount, light: true }); } catch {}
  }

  const valid = (Array.isArray(messages) ? messages : [])
    .filter((m) => String(m?.role || '').toLowerCase() !== 'system' && getActiveMessageContent(m).trim());

  let userName = 'You';
  let fallbackCharName = '';
  for (let i = valid.length - 1; i >= 0; i--) {
    const role = String(valid[i].role).toLowerCase();
    if (role === 'user' && valid[i].name && userName === 'You') userName = String(valid[i].name).trim();
    if (role === 'assistant' && valid[i].name && !fallbackCharName) fallbackCharName = String(valid[i].name).trim();
  }

  const rawChatName = String(chat?.name || '').trim();
  const looksLikeDate = /^[A-Z][a-z]{2}\s+\d{1,2},\s+\d{4}/.test(rawChatName);
  const characterName = String(character?.name || fallbackCharName || (looksLikeDate ? 'Character' : rawChatName) || 'Character');

  const defaultMyFriends: FriendItem[] = charId
    ? [{ id: charId, name: characterName, imageId: character?.image_id ? String(character.image_id) : null }]
    : [];

  const transcript = valid
    .slice(-10)
    .map((m) => {
      const spk = String(m.role).toLowerCase() === 'user'
        ? (m.name || userName)
        : (m.name || characterName);
      return `${spk}: ${cleanProse(getActiveMessageContent(m)).slice(0, 600)}`;
    })
    .join('\n\n');

  return {
    characterId: charId,
    characterName,
    characterImageId: character?.image_id ? String(character.image_id) : null,
    personality: String(character?.personality || character?.description || '').slice(0, 750),
    userName,
    defaultBotFriends: [] as FriendItem[],
    defaultMyFriends,
    validMessages: valid,
    transcript,
  };
}

/**
 * Lazy-loaded character library list (only called when user opens Edit Top Friends / Group Room).
 */
async function listLibraryChars(userId?: string): Promise<FriendItem[]> {
  const uOpt = userId ? { userId } : {};
  try {
    const res = await spindle.characters.list({ limit: 80, offset: 0, ...uOpt });
    const list = Array.isArray(res?.data) ? res.data : [];
    return list
      .filter((c: any) => c && c.id && c.name)
      .map((c: any) => ({
        id: String(c.id),
        name: String(c.name).trim().slice(0, 36),
        imageId: c.image_id ? String(c.image_id) : null,
      }));
  } catch {
    return [];
  }
}

function pickConnectionId(requested: string, settings: PCSettings, connections: ConnectionSummary[]): string {
  if (!connections.length) {
    throw new Error('No Lumiverse connection profiles found. Add an API connection in Settings → Connections first.');
  }
  let chosen = requested || settings.connectionId || '';
  if (chosen && !connections.some((c) => c.id === chosen)) chosen = '';
  if (!chosen && !connections.some((c) => c.isDefault)) chosen = connections[0].id;
  return chosen;
}

function parseJsonLoose(raw: string): any {
  const cleaned = String(raw || '')
    .replace(/<think(?:ing)?>[\s\S]*?<\/think(?:ing)?>/gi, '')
    .trim();
  const a = cleaned.indexOf('{');
  const b = cleaned.lastIndexOf('}');
  if (a >= 0 && b > a) {
    try { return JSON.parse(cleaned.slice(a, b + 1)); } catch {}
  }
  const aa = cleaned.indexOf('[');
  const bb = cleaned.lastIndexOf(']');
  if (aa >= 0 && bb > aa) {
    try { return JSON.parse(cleaned.slice(aa, bb + 1)); } catch {}
  }
  return null;
}

function slangRule(mode: SlangMode): string {
  return mode === 'y2k'
    ? 'Channel authentic 2006 internet / MySpace / AIM energy—casual lowercase, dramatic vagueposting, subtle 2006 touches (like "...", "lol", "smh", "idk", "<3", "xD" only when it fits the speaker—keep stoic/grumpy characters dry and terse, never OOC).'
    : "Keep the writing grounded and natural in each character's normal voice—still formatted for a 2006 MySpace page or group chat, just without forced 2006 slang.";
}

function formatCuteImHtml(sender: string, text: string, isUser: boolean, isNudge: boolean): string {
  const barBg = isUser
    ? 'linear-gradient(90deg,#ec4899,#f472b6)'
    : 'linear-gradient(90deg,#2563eb,#60a5fa)';
  const borderCol = isUser ? '#f472b6' : '#60a5fa';
  const bodyBg = isUser ? '#fff5fa' : '#f0f7ff';
  const nameCol = isUser ? '#be185d' : '#1d4ed8';
  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const bodyHtml = isNudge
    ? `<div style="font-style:italic;font-weight:700;color:#d97706;">🔔 ${escapeHtml(sender)} just sent a Nudge!</div>`
    : `<div style="color:#1f2937;line-height:1.4;word-break:break-word;"><b style="color:${nameCol};">${escapeHtml(sender)}:</b> ${escapeHtml(text)}</div>`;

  return `<div data-lumios-im="1" style="max-width:340px;margin:4px 0;border:1.5px solid ${borderCol};border-radius:9px;overflow:hidden;font-family:Tahoma,Verdana,sans-serif;font-size:12px;box-shadow:0 3px 10px rgba(0,0,0,0.22);background:${bodyBg};"><div style="display:flex;justify-content:space-between;align-items:center;padding:3px 8px;background:${barBg};color:#fff;font-size:10px;font-weight:800;letter-spacing:0.03em;"><span>💬 AIM / MSN '06</span><span style="opacity:0.9;">${escapeHtml(timeStr)}</span></div><div style="padding:7px 9px;">${bodyHtml}</div></div>`;
}

function parseMailHeaders(
  blockText: string,
  defaultSender: string,
): { sender: string; subject?: string; text: string } | null {
  const lines = blockText
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.replace(/(\*{1,3}|_{2,3})/g, '').trim());

  let sender = '';
  let subject = '';
  let hasSecondHeader = false;
  let bodyStartIdx = -1;
  let foundHeader = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) {
      if (foundHeader && bodyStartIdx < 0) bodyStartIdx = i + 1;
      continue;
    }
    const mFrom = line.match(/^From:\s*(.+)$/i);
    if (mFrom) {
      sender = mFrom[1].replace(/\s*\(Online Now!?\)/i, '').trim().slice(0, 40);
      foundHeader = true;
      continue;
    }
    const mSubj = line.match(/^Subject:\s*(.+)$/i);
    if (mSubj) {
      subject = mSubj[1].trim().slice(0, 90);
      hasSecondHeader = true;
      foundHeader = true;
      continue;
    }
    if (/^(?:Date|Sent|Time|To|Re|Status):\s*.+$/i.test(line)) {
      hasSecondHeader = true;
      foundHeader = true;
      continue;
    }
    if (foundHeader && bodyStartIdx < 0) {
      bodyStartIdx = i;
      break;
    }
    if (!foundHeader) return null;
  }

  if (!foundHeader || !sender || !hasSecondHeader || bodyStartIdx < 0) return null;

  const body = lines
    .slice(bodyStartIdx)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!body) return null;
  return {
    sender: sender || defaultSender,
    ...(subject ? { subject } : {}),
    text: body.slice(0, 900),
  };
}

function extractInlineImLines(rawText: string): Array<{ sender: string; text: string }> {
  const NON_HANDLE = /^(?:chapter|part|act|scene|location|status|mood|time|date|sent|from|to|subject|re|weather|outfit|clothes|clothing|inventory|note|notes|ooc|system|summary|recap|setting|warning|author|title|ps|p\.s\.|away|status\s*message|thought|thoughts|action)$/i;

  const forInline = rawText
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|li)>/gi, '\n')
    .replace(/<(?:b|strong)\b[^>]*>([\s\S]*?)<\/(?:b|strong)>/gi, '**$1**')
    .replace(/<[^>]+>/g, '');

  const inlineResults: Array<{ sender: string; text: string }> = [];
  for (const rawLine of forInline.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.length > 900) continue;

    const noTs = line
      .replace(/^(?:\[[^\]]{1,16}\]|\([^)]{1,16}\))\s*/, '')
      .replace(/\*{3}/g, '**')
      .replace(/_{3}/g, '__')
      .replace(/^[*_]\s*(?=\*\*|__)/, '')
      .replace(/^\*(?!\*)/, '');

    let handle = '';
    let rawMsg = '';

    const boldMatch = noTs.match(/^(?:\*\*|__)([^*\n]+?)(?:\*\*|__)\s*(.*)$/);
    if (boldMatch) {
      const boldPart = boldMatch[1].replace(/^[*_]+|[*_]+$/g, '').trim();
      const rest = boldMatch[2].trim();
      if (boldPart.endsWith(':') && rest) {
        handle = boldPart.slice(0, -1).replace(/\s*(?:\[[^\]]{1,16}\]|\([^)]{1,16}\))\s*$/, '').trim();
        rawMsg = rest;
      } else {
        const restMatch = rest.match(/^(?:(?:\[[^\]]{1,16}\]|\([^)]{1,16}\))\s*)?:\s*(.+)$/);
        if (restMatch) {
          handle = boldPart.replace(/\s*(?:\[[^\]]{1,16}\]|\([^)]{1,16}\))\s*$/, '').trim();
          rawMsg = restMatch[1].trim();
        }
      }
      if (!/^[A-Za-z0-9_.\- ]{2,30}$/.test(handle)) {
        handle = '';
        rawMsg = '';
      }
    }

    if (!handle) {
      const plainMatch = noTs.match(/^([A-Za-z0-9_.-]{2,26})(?:\s*(\[[^\]]{1,16}\]|\([^)]{1,16}\)))?:\s+(.+)$/);
      if (plainMatch && (plainMatch[2] || /[_.\d]/.test(plainMatch[1]))) {
        handle = plainMatch[1].trim();
        rawMsg = plainMatch[3].trim();
      }
    }

    if (!handle || !rawMsg || NON_HANDLE.test(handle)) continue;

    let msgText = rawMsg
      .replace(/(\*\*|__|\*|(?<!\w)_|_(?!\w))/g, '')
      .trim();

    if (
      (msgText.startsWith('"') && msgText.endsWith('"')) ||
      (msgText.startsWith('“') && msgText.endsWith('”')) ||
      (msgText.startsWith('「') && msgText.endsWith('」')) ||
      (msgText.startsWith('『') && msgText.endsWith('』'))
    ) {
      msgText = msgText.slice(1, -1).trim();
    }

    if (msgText) {
      inlineResults.push({ sender: handle.slice(0, 40), text: msgText.slice(0, 600) });
    }
  }
  return inlineResults;
}

function extractChatImBlocks(
  rawContent: string,
  defaultSender: string,
): Array<{ sender: string; subject?: string; text: string }> {
  const cleaned = String(rawContent || '')
    .slice(0, 12_000)
    .replace(/<think(?:ing)?>[\s\S]*?<\/think(?:ing)?>/gi, '')
    .replace(/<(?:reasoning|analysis|status|tracker|hud)\b[^>]*>[\s\S]*?<\/(?:reasoning|analysis|status|tracker|hud)\s*>/gi, '')
    .replace(/\r/g, '');

  const results: Array<{ sender: string; subject?: string; text: string }> = [];
  const seenText = new Set<string>();
  const pushUnique = (item: { sender: string; subject?: string; text: string }) => {
    const key = `${item.sender.toLowerCase()}|${item.text.trim().toLowerCase()}`;
    if (seenText.has(key)) return;
    seenText.add(key);
    results.push(item);
  };

  const htmlQuotes = [...cleaned.matchAll(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi)];
  for (const m of htmlQuotes) {
    const inner = m[1]
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(?:p|div|li)>/gi, '\n')
      .replace(/<(?:b|strong)\b[^>]*>([\s\S]*?)<\/(?:b|strong)>/gi, '**$1**')
      .replace(/<[^>]+>/g, '')
      .trim();
    const mail = parseMailHeaders(inner, defaultSender);
    if (mail) pushUnique(mail);
    else for (const im of extractInlineImLines(inner)) pushUnique(im);
  }

  const rawLines = cleaned.replace(/<(?!\/?(?:b|strong)\b)[^>]+>/gi, '').split('\n');
  const quoteGroups: string[] = [];
  const nonQuoteLines: string[] = [];
  let curGroup: string[] = [];
  for (const line of rawLines) {
    if (/^[ \t]*>/.test(line)) {
      curGroup.push(line.replace(/^[ \t]*>+[ \t]?/, ''));
    } else {
      if (curGroup.length > 0) {
        quoteGroups.push(curGroup.join('\n'));
        curGroup = [];
      }
      nonQuoteLines.push(line);
    }
  }
  if (curGroup.length > 0) quoteGroups.push(curGroup.join('\n'));

  for (const grp of quoteGroups) {
    const mail = parseMailHeaders(grp, defaultSender);
    if (mail) pushUnique(mail);
    else for (const im of extractInlineImLines(grp)) pushUnique(im);
  }

  const outsideRaw = nonQuoteLines.join('\n');
  const plainOutside = outsideRaw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/(\*{1,3}|_{2,3})/g, '');

  const headerStartRe = /(?:^|\n)[ \t]*From:[ \t]*[^\n]+\n(?:[ \t]*(?:Date|Sent|Time|To|Subject):[ \t]*[^\n]+\n?)+/gi;
  const headerMatches = [...plainOutside.matchAll(headerStartRe)];
  if (headerMatches.length > 0) {
    for (let i = 0; i < headerMatches.length; i++) {
      const m = headerMatches[i];
      const start = m.index ?? 0;
      const nextStart = i + 1 < headerMatches.length ? (headerMatches[i + 1].index ?? plainOutside.length) : plainOutside.length;
      const chunk = plainOutside.slice(start, nextStart).trim();
      const parsed = parseMailHeaders(chunk, defaultSender);
      if (parsed) {
        const paras = parsed.text.split(/\n{2,}/);
        const kept = paras.filter((p, idx) => {
          if (idx === 0) return true;
          return !/^(?:down in the|a second|another|moments later|seconds later|outside the|the screen|the inbox|a small pop|he |she |they )/i.test(p.trim());
        });
        pushUnique({ ...parsed, text: (kept.length ? kept : [paras[0]]).join('\n\n') });
      }
    }
  }

  for (const im of extractInlineImLines(outsideRaw)) {
    pushUnique(im);
  }

  if (results.length > 0) return results;

  const trimmed = plainOutside.trim();
  const tagMatch = trimmed.match(/^\[(?:AIM|MSN|IM|MySpace|Text|DM)\s*\]\s*:?\s*([\s\S]+)$/i);
  if (tagMatch && tagMatch[1].trim()) {
    return [{ sender: defaultSender, text: tagMatch[1].trim().slice(0, 450) }];
  }

  return [];
}

function mergeSyncedMainChatMessages(
  data: ChatPCData,
  ctxInfo: any,
  rebuildSynced = false,
): { changed: boolean; newestBotIm: ImMessage | null } {
  if (!Array.isArray(ctxInfo.validMessages) || !ctxInfo.validMessages.length) {
    return { changed: false, newestBotIm: null };
  }

  let changed = false;

  if (rebuildSynced) {
    data.dismissedSyncIds = [];
    const beforeLen = data.im.length;
    data.im = data.im.filter((m) => !m.fromChat);
    if (data.im.length !== beforeLen) changed = true;
  }

  const dismissed = new Set(data.dismissedSyncIds || []);
  const msgs = ctxInfo.validMessages;
  const startIdx = Math.max(0, msgs.length - 12);
  const recentMids = new Set<string>();
  let newestBotIm: ImMessage | null = null;

  for (let i = startIdx; i < msgs.length; i++) {
    const m = msgs[i];
    const mid = String(m.id || '');
    const raw = getActiveMessageContent(m).trim();
    if (!mid || !raw) continue;
    recentMids.add(mid);

    if (m.metadata?.lumios_06_origin || raw.includes('data-lumios-im="1"')) {
      data.lastSyncedChatMsgId = mid;
      continue;
    }

    const isUser = String(m.role || '').toLowerCase() === 'user';
    const defaultSender = isUser ? (data.myProfile.displayName || ctxInfo.userName) : (m.name || ctxInfo.characterName);
    const blocks = extractChatImBlocks(raw, defaultSender);

    const prefix = `chat_sync_${mid}_`;
    const existingForMid = data.im.filter((x) => x.id.startsWith(prefix));

    const expected: ImMessage[] = [];
    blocks.forEach((blk, idx) => {
      const syncId = `${prefix}${idx}`;
      if (!rebuildSynced && dismissed.has(syncId)) return;
      expected.push({
        id: syncId,
        sender: blk.sender,
        ...(blk.subject ? { subject: blk.subject } : {}),
        isUser,
        text: blk.text,
        fromChat: true,
        createdAt: Date.now() + idx * 500,
      });
    });

    const sameAsExisting =
      existingForMid.length === expected.length &&
      existingForMid.every(
        (ex, idx) =>
          ex.id === expected[idx].id &&
          ex.text === expected[idx].text &&
          (ex.subject || '') === (expected[idx].subject || '') &&
          ex.sender === expected[idx].sender,
      );

    if (!sameAsExisting) {
      data.im = data.im.filter((x) => !x.id.startsWith(prefix));
      for (const item of expected) {
        data.im.push(item);
        if (!isUser) newestBotIm = item;
      }
      changed = true;
    }

    data.lastSyncedChatMsgId = mid;
  }

  if (rebuildSynced) {
    const pruned = data.im.filter((m) => {
      if (!m.fromChat || !m.id.startsWith('chat_sync_')) return true;
      const midPart = m.id.slice('chat_sync_'.length).replace(/_\d+$/, '');
      return recentMids.has(midPart);
    });
    if (pruned.length !== data.im.length) {
      data.im = pruned;
      changed = true;
    }
  }

  if (data.im.length > 60) data.im = data.im.slice(-60);
  return { changed, newestBotIm };
}

async function syncMySpace(chatId: string, userId?: string) {
  const uOpt = userId ? { userId } : {};
  const [ctxInfo, connections, settings] = await Promise.all([
    getChatContext(chatId, userId, 14),
    listConnections(userId),
    readSettings(userId),
  ]);
  const connId = pickConnectionId('', settings, connections);
  const data = await readChatData(chatId, ctxInfo.characterName, ctxInfo.userName, userId);

  const friendsList = (data.botTopFriends && data.botTopFriends.length ? data.botTopFriends : ctxInfo.defaultBotFriends)
    .map((f) => f.name)
    .join(', ');

  const prompt = `You are generating a 2006 MySpace profile update for ${ctxInfo.characterName} reacting to the recent roleplay scene.
${ctxInfo.personality ? `\nCharacter notes:\n${ctxInfo.personality}\n` : ''}
${friendsList ? `Their Top Friends include: ${friendsList}\n` : ''}
Recent scene:
<scene>
${ctxInfo.transcript || '(New chat — generate an authentic baseline 2006 MySpace profile for this character.)'}
</scene>

Style: ${slangRule(settings.slangMode)}
Match the exact language used in the scene.

Return ONLY valid JSON (no markdown fences, no commentary) with this exact shape:
{
  "mood": "1–2 word MySpace mood",
  "status": "short status line (max 70 chars)",
  "songTitle": "a real 2000s/classic song title that fits their current vibe",
  "songArtist": "the song's artist",
  "aboutMe": "short 2–3 sentence MySpace 'About Me' blurb in their voice",
  "awayMsg": "short 2006 AIM/MSN away message (max 80 chars)",
  "bulletin": {
    "subject": "2006 MySpace bulletin subject line (vaguepost or mood update)",
    "body": "short 2–4 sentence bulletin reacting subtly to what just happened in the scene"
  },
  "wallComment": {
    "author": "either one of their Top Friends or ${ctxInfo.characterName}",
    "text": "1–2 sentence MySpace wall comment"
  }
}`;

  const result = await spindle.generate.quiet({
    messages: [{ role: 'user', content: prompt }],
    parameters: { temperature: 0.88 },
    ...(connId ? { connection_id: connId } : {}),
    ...uOpt,
  });

  const parsed = parseJsonLoose(String(result?.content || ''));
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Could not read the MySpace update from the model. Try again or switch Connection Profile in Control Panel.');
  }

  const now = Date.now();
  data.profile = {
    ...data.profile,
    mood: String(parsed.mood || data.profile.mood).trim().slice(0, 32),
    status: String(parsed.status || data.profile.status).trim().slice(0, 90),
    songTitle: String(parsed.songTitle || data.profile.songTitle).trim().slice(0, 64),
    songArtist: String(parsed.songArtist || data.profile.songArtist).trim().slice(0, 64),
    aboutMe: String(parsed.aboutMe || data.profile.aboutMe).trim().slice(0, 420),
    awayMsg: String(parsed.awayMsg || data.profile.awayMsg).trim().slice(0, 100),
    hits: (data.profile.hits || 1337) + Math.floor(Math.random() * 19) + 3,
    updatedAt: now,
  };

  if (parsed.bulletin?.body) {
    data.bulletins.unshift({
      id: `bul_${now}_${Math.random().toString(36).slice(2, 6)}`,
      subject: String(parsed.bulletin.subject || 'whatever').trim().slice(0, 80),
      body: String(parsed.bulletin.body).trim().slice(0, 500),
      createdAt: now,
    });
    data.bulletins = data.bulletins.slice(0, 20);
  }

  if (parsed.wallComment?.text) {
    data.wall.unshift({
      id: `wc_${now}_${Math.random().toString(36).slice(2, 6)}`,
      author: String(parsed.wallComment.author || ctxInfo.characterName).trim().slice(0, 40),
      isUser: false,
      text: String(parsed.wallComment.text).trim().slice(0, 320),
      createdAt: now,
    });
    data.wall = data.wall.slice(0, 30);
  }

  await writeChatData(chatId, data, userId);
  return data;
}

async function postWallComment(chatId: string, userText: string, userId?: string) {
  const uOpt = userId ? { userId } : {};
  const clean = String(userText || '').trim().slice(0, 320);
  if (!clean) throw new Error('Write a comment first.');

  const [ctxInfo, connections, settings] = await Promise.all([
    getChatContext(chatId, userId, 12),
    listConnections(userId),
    readSettings(userId),
  ]);
  const connId = pickConnectionId('', settings, connections);
  const data = await readChatData(chatId, ctxInfo.characterName, ctxInfo.userName, userId);

  const now = Date.now();
  const displayUser = data.myProfile.displayName || ctxInfo.userName;
  data.wall.unshift({ id: `wc_${now}_u`, author: displayUser, isUser: true, text: clean, createdAt: now });

  const prompt = `You are ${ctxInfo.characterName} replying to a comment ${displayUser} just left on your 2006 MySpace wall.
${ctxInfo.personality ? `\nCharacter notes:\n${ctxInfo.personality}\n` : ''}
Recent roleplay context:
<scene>
${ctxInfo.transcript.slice(-1400)}
</scene>

${displayUser} commented on your MySpace wall:
"${clean}"

Style: ${slangRule(settings.slangMode)}
Reply in-character as a short MySpace wall comment (1–3 sentences max). Output ONLY the comment text—no quotes, no preamble.`;

  const res = await spindle.generate.quiet({
    messages: [{ role: 'user', content: prompt }],
    parameters: { temperature: 0.85 },
    ...(connId ? { connection_id: connId } : {}),
    ...uOpt,
  });

  const replyText = cleanProse(String(res?.content || '')).replace(/^["']|["']$/g, '').trim();
  if (replyText) {
    data.wall.unshift({
      id: `wc_${Date.now()}_c`,
      author: ctxInfo.characterName,
      isUser: false,
      text: replyText.slice(0, 320),
      createdAt: Date.now(),
    });
  }

  data.wall = data.wall.slice(0, 30);
  await writeChatData(chatId, data, userId);
  return data;
}

async function createUserPost(
  chatId: string,
  subject: string,
  body: string,
  photoUrl: string,
  photoCaption: string,
  userId?: string,
) {
  const uOpt = userId ? { userId } : {};
  const cleanBody = String(body || '').trim().slice(0, 500);
  const cleanSubj = String(subject || '').trim().slice(0, 80) || (photoUrl ? 'new pic ★' : 'new post ★');
  const cleanCaption = String(photoCaption || '').trim().slice(0, 180);
  const safePhoto =
    typeof photoUrl === 'string' && photoUrl.startsWith('data:image/') && photoUrl.length <= 280_000
      ? photoUrl
      : '';
  if (!cleanBody && !safePhoto) throw new Error('Write something or attach a picture to post!');

  const [ctxInfo, connections, settings] = await Promise.all([
    getChatContext(chatId, userId, 12),
    listConnections(userId),
    readSettings(userId),
  ]);
  const connId = pickConnectionId('', settings, connections);
  const data = await readChatData(chatId, ctxInfo.characterName, ctxInfo.userName, userId);

  const displayUser = data.myProfile.displayName || ctxInfo.userName;
  const friendsPool = (data.myTopFriends && data.myTopFriends.length ? data.myTopFriends : ctxInfo.defaultMyFriends)
    .map((f) => f.name);
  const commenters = [...new Set([ctxInfo.characterName, ...friendsPool])].slice(0, 6);

  const photoNote = safePhoto
    ? `\nAttached Picture: YES${cleanCaption ? ` — Photo shows: "${cleanCaption}"` : ' — (a cute/aesthetic selfie or candid snapshot)'}`
    : '';

  const prompt = `${displayUser} just posted a new update on their 2006 MySpace page!
${ctxInfo.personality ? `\nMain character (${ctxInfo.characterName}) notes:\n${ctxInfo.personality}\n` : ''}
Recent roleplay context:
<scene>
${ctxInfo.transcript.slice(-1100)}
</scene>

${displayUser}'s MySpace post:
Subject: "${cleanSubj}"
Body: "${cleanBody || '(posted a picture)'}"${photoNote}

Known friends: ${commenters.join(', ')}

Style: ${slangRule(settings.slangMode)}
Match the language of the post/scene.
Generate 3 to 4 short, fun MySpace comments reacting to ${displayUser}'s post${safePhoto ? ' and picture' : ''}:
- 1 comment MUST be from ${ctxInfo.characterName} (strictly in-character!).
- 1 comment from one of their known Top Friends (if any).
- 1 to 2 comments from random 2006 MySpace NPCs / mutuals with authentic 2006 screennames (e.g. "xX_starlight_Xx", "sk8r_dan06", "cherry.kiss", "DJ_Kuro", etc.) hyping up the post or pic!

Return ONLY valid JSON matching this shape (no markdown fences):
{"comments":[{"author":"Name or 2006 handle","text":"1–2 sentence comment"}]}`;

  const res = await spindle.generate.quiet({
    messages: [{ role: 'user', content: prompt }],
    parameters: { temperature: 0.9 },
    ...(connId ? { connection_id: connId } : {}),
    ...uOpt,
  });

  const parsed = parseJsonLoose(String(res?.content || ''));
  const rawComments = Array.isArray(parsed?.comments) ? parsed.comments : Array.isArray(parsed) ? parsed : [];
  const now = Date.now();

  const comments: WallComment[] = rawComments
    .filter((c: any) => c && typeof c.text === 'string' && c.text.trim())
    .slice(0, 4)
    .map((c: any, i: number) => ({
      id: `upc_${now}_${i}`,
      author: String(c.author || ctxInfo.characterName).trim().slice(0, 36),
      isUser: false,
      text: String(c.text).trim().slice(0, 320),
      createdAt: now + (i + 1) * 15000,
    }));

  const post: UserPost = {
    id: `up_${now}_${Math.random().toString(36).slice(2, 6)}`,
    subject: cleanSubj,
    body: cleanBody,
    ...(safePhoto ? { photoUrl: safePhoto } : {}),
    ...(cleanCaption ? { photoCaption: cleanCaption } : {}),
    createdAt: now,
    comments,
  };

  data.myPosts.unshift(post);
  data.myPosts = data.myPosts.slice(0, 15);
  data.myProfile.hits = (data.myProfile.hits || 420) + Math.floor(Math.random() * 14) + 2;
  await writeChatData(chatId, data, userId);
  return data;
}

async function sendGroupMessage(chatId: string, userText: string, userId?: string) {
  const uOpt = userId ? { userId } : {};
  const clean = String(userText || '').trim().slice(0, 320);
  if (!clean) throw new Error('Type a message for the group chat first.');

  const [ctxInfo, connections, settings] = await Promise.all([
    getChatContext(chatId, userId, 10),
    listConnections(userId),
    readSettings(userId),
  ]);
  const connId = pickConnectionId('', settings, connections);
  const data = await readChatData(chatId, ctxInfo.characterName, ctxInfo.userName, userId);

  const displayUser = data.myProfile.displayName || ctxInfo.userName;
  const membersList: FriendItem[] =
    data.groupMembers && data.groupMembers.length
      ? data.groupMembers
      : ctxInfo.defaultMyFriends.length
        ? ctxInfo.defaultMyFriends
        : [{ id: ctxInfo.characterId || 'char', name: ctxInfo.characterName }];

  // Fetch personality notes ONLY for the <= 8 members actually in this room
  const bios = await Promise.all(
    membersList.slice(0, 8).map(async (m) => {
      if (!m.id || m.id.startsWith('c_') || m.id.startsWith('r_') || m.id === 'char') {
        return `- ${m.name}`;
      }
      try {
        const card = await spindle.characters.get(String(m.id));
        const bio = card ? String(card.personality || card.description || '').replace(/\s+/g, ' ').trim().slice(0, 180) : '';
        return bio ? `- ${m.name}: ${bio}` : `- ${m.name}`;
      } catch {
        return `- ${m.name}`;
      }
    }),
  );

  const now = Date.now();
  data.groupChat.push({
    id: `gc_${now}_u`,
    sender: displayUser,
    isUser: true,
    text: clean,
    createdAt: now,
  });

  const recentLog = data.groupChat
    .slice(-14)
    .map((m) => `${m.sender}: ${m.text}`)
    .join('\n');

  const prompt = `This is a lively 2006 MySpace Group Chat room.
User in room: ${displayUser}
Other characters in this room:
${bios.join('\n')}

Recent main-chat context (optional background):
<scene>
${ctxInfo.transcript.slice(-800)}
</scene>

Group chat transcript:
${recentLog}

Style: ${slangRule(settings.slangMode)}
Match the language used by ${displayUser}.
Write 2 to 4 short, punchy group-chat replies from DIFFERENT characters in the room list above, keeping each character strictly in their own voice/personality as they react to ${displayUser} and banter with each other. Keep each message 1–2 short lines.

Return ONLY valid JSON (no markdown fences):
{"replies":[{"sender":"Exact Name From Room List","text":"short group chat line"}]}`;

  const res = await spindle.generate.quiet({
    messages: [{ role: 'user', content: prompt }],
    parameters: { temperature: 0.9 },
    ...(connId ? { connection_id: connId } : {}),
    ...uOpt,
  });

  const parsed = parseJsonLoose(String(res?.content || ''));
  const rawReplies = Array.isArray(parsed?.replies) ? parsed.replies : Array.isArray(parsed) ? parsed : [];
  let lastReply: { sender: string; text: string } | null = null;

  rawReplies
    .filter((r: any) => r && typeof r.text === 'string' && r.text.trim())
    .slice(0, 4)
    .forEach((r: any, idx: number) => {
      const sender = String(r.sender || membersList[0]?.name || ctxInfo.characterName).trim().slice(0, 36);
      const text = String(r.text).trim().slice(0, 300);
      data.groupChat.push({
        id: `gc_${Date.now()}_${idx}`,
        sender,
        isUser: false,
        text,
        createdAt: Date.now() + (idx + 1) * 1000,
      });
      lastReply = { sender, text };
    });

  data.groupChat = data.groupChat.slice(-70);
  await writeChatData(chatId, data, userId);
  return { data, lastReply };
}

async function sendImMessage(chatId: string, userText: string, isNudge: boolean, userId?: string) {
  const uOpt = userId ? { userId } : {};
  const clean = isNudge ? '*sent a Nudge!*' : String(userText || '').trim().slice(0, 280);
  if (!clean) throw new Error('Type a message first.');

  const [ctxInfo, connections, settings] = await Promise.all([
    getChatContext(chatId, userId, 12),
    listConnections(userId),
    readSettings(userId),
  ]);
  const connId = pickConnectionId('', settings, connections);
  const data = await readChatData(chatId, ctxInfo.characterName, ctxInfo.userName, userId);
  const displayUser = data.myProfile.displayName || ctxInfo.userName;

  const now = Date.now();
  data.im.push({
    id: `im_${now}_u`,
    sender: displayUser,
    isUser: true,
    text: clean,
    isNudge,
    createdAt: now,
  });

  if (data.chatSyncEnabled && typeof spindle.chat?.appendMessage === 'function') {
    try {
      const appendedU = await spindle.chat.appendMessage(chatId, {
        role: 'user',
        name: displayUser,
        content: formatCuteImHtml(displayUser, clean, true, isNudge),
        metadata: { lumios_06_origin: true },
      });
      if (appendedU?.id) data.lastSyncedChatMsgId = String(appendedU.id);
    } catch {}
  }

  const recentIm = data.im.slice(-12).map((m) => `${m.sender}: ${m.text}`).join('\n');

  const prompt = `You are ${ctxInfo.characterName} chatting with ${displayUser} on 2006 AIM / MSN Messenger.
${ctxInfo.personality ? `\nCharacter notes:\n${ctxInfo.personality}\n` : ''}
Recent roleplay context:
<scene>
${ctxInfo.transcript.slice(-1200)}
</scene>

Recent IM window:
${recentIm}

${isNudge ? `${displayUser} just hit the MSN "Nudge!" button and shook your whole chat window!` : ''}
Style: ${slangRule(settings.slangMode)}
Write ONE short, punchy instant message reply (1–2 brief lines, like a real 2006 IM). Output ONLY the message text—no username prefix, no quotes.`;

  const res = await spindle.generate.quiet({
    messages: [{ role: 'user', content: prompt }],
    parameters: { temperature: 0.85 },
    ...(connId ? { connection_id: connId } : {}),
    ...uOpt,
  });

  const replyText = cleanProse(String(res?.content || '')).replace(/^["']|["']$/g, '').trim();
  let botIm: ImMessage | null = null;
  if (replyText) {
    botIm = {
      id: `im_${Date.now()}_c`,
      sender: ctxInfo.characterName,
      isUser: false,
      text: replyText.slice(0, 300),
      createdAt: Date.now(),
    };
    data.im.push(botIm);

    if (data.chatSyncEnabled && typeof spindle.chat?.appendMessage === 'function') {
      try {
        const appendedC = await spindle.chat.appendMessage(chatId, {
          role: 'assistant',
          name: ctxInfo.characterName,
          characterId: ctxInfo.characterId || undefined,
          content: formatCuteImHtml(ctxInfo.characterName, botIm.text, false, false),
          metadata: { lumios_06_origin: true },
        });
        if (appendedC?.id) data.lastSyncedChatMsgId = String(appendedC.id);
      } catch {}
    }
  }

  data.im = data.im.slice(-60);
  await writeChatData(chatId, data, userId);
  return { im: data.im, botIm, characterImageId: ctxInfo.characterImageId };
}

if (typeof spindle.registerInterceptor === 'function') {
  spindle.registerInterceptor(async (messages: any[], context: any) => {
    const chatId = context?.chatId ? String(context.chatId) : '';
    const targetUserId = context?.userId ? String(context.userId) : undefined;
    if (!chatId) return messages;

    const data = await readChatData(chatId, 'Character', 'You', targetUserId);
    if (!data.injectEnabled && !data.chatSyncEnabled) return messages;

    const parts: string[] = [];
    if (data.injectEnabled) {
      if (data.profile.updatedAt) {
        parts.push(`Current MySpace Mood: ${data.profile.mood} | Status: "${data.profile.status}" | Profile Song: ${data.profile.songTitle} - ${data.profile.songArtist}`);
      }
      if (data.bulletins[0]) {
        parts.push(`Latest MySpace Bulletin ("${data.bulletins[0].subject}"): ${data.bulletins[0].body}`);
      }
      if (data.myPosts[0]) {
        parts.push(`User's Latest MySpace Post ("${data.myPosts[0].subject}"): ${data.myPosts[0].body}${data.myPosts[0].photoCaption ? ` [Photo: ${data.myPosts[0].photoCaption}]` : ''}`);
      }
      if (data.wall.length) {
        const recentWall = data.wall.slice(0, 3).reverse().map((w) => `${w.author}: "${w.text}"`).join('\n');
        parts.push(`Recent MySpace Wall Comments:\n${recentWall}`);
      }
    }
    if (data.chatSyncEnabled && data.im.length) {
      const recentIm = data.im.slice(-5).map((m) => `${m.sender}: ${m.text}`).join('\n');
      parts.push(`Recent AIM/MSN Instant Messages:\n${recentIm}`);
    }
    if (!parts.length) return messages;

    const block = `[LumiOS '06 — MySpace & AIM/MSN Context]\nBoth characters have active 2006 MySpace/Messenger accounts. React naturally if the scene references these posts, songs, or instant messages.\n\n${parts.join('\n\n')}`;
    const nextMessages = Array.isArray(messages) ? [...messages] : [];
    const insertIdx = nextMessages.length > 0 ? nextMessages.length - 1 : 0;
    nextMessages.splice(insertIdx, 0, { role: 'system' as const, content: block });

    return {
      messages: nextMessages,
      breakdown: [{ messageIndex: insertIdx, name: "LumiOS '06 (MySpace/IM)" }],
    };
  }, 82);
}

spindle.onFrontendMessage(async (payload: any, userId?: string, frontendSessionId?: string) => {
  if (!payload || typeof payload !== 'object' || !payload.type) return;
  const reqId = payload.reqId;

  const ok = (data: unknown) => replyTo({ type: 'rpc06_res', reqId, ok: true, data }, userId, frontendSessionId);
  const fail = (err: unknown) => {
    const message = err instanceof Error ? err.message : String(err);
    spindle.log?.error?.(`[LumiOS '06] ${payload.type} failed:`, err);
    replyTo({ type: 'rpc06_res', reqId, ok: false, error: message }, userId, frontendSessionId);
  };

  try {
    switch (payload.type) {
      case 'rpc06_load': {
        const chatId = String(payload.chatId || '');
        const [connections, settings] = await Promise.all([
          listConnections(userId),
          readSettings(userId),
        ]);
        if (!chatId) {
          ok({ empty: true, connections, settings, info: null, data: defaultChatData() });
          break;
        }
        const info = await getChatContext(chatId, userId, 14);
        const data = await readChatData(chatId, info.characterName, info.userName, userId);
        const merged = mergeSyncedMainChatMessages(data, info, false);
        if (merged.changed) await writeChatData(chatId, data, userId);

        ok({
          empty: false,
          connections,
          settings,
          info: {
            characterId: info.characterId,
            characterName: info.characterName,
            characterImageId: info.characterImageId,
            userName: info.userName,
            defaultBotFriends: info.defaultBotFriends,
            defaultMyFriends: info.defaultMyFriends,
          },
          data,
        });
        break;
      }

      case 'rpc06_list_chars': {
        const libraryChars = await listLibraryChars(userId);
        ok({ libraryChars });
        break;
      }

      case 'rpc06_sync_chat_turn': {
        const chatId = String(payload.chatId || '');
        if (!chatId) { ok({ im: null, toast: null }); break; }
        const lockKey = `${userId || 'local'}:${chatId}`;
        if (syncInFlight.has(lockKey)) {
          ok({ im: null, toast: null });
          break;
        }
        syncInFlight.add(lockKey);
        try {
          const [info, settings] = await Promise.all([
            getChatContext(chatId, userId, 10),
            readSettings(userId),
          ]);
          const data = await readChatData(chatId, info.characterName, info.userName, userId);
          const merged = mergeSyncedMainChatMessages(data, info, false);
          if (merged.changed) await writeChatData(chatId, data, userId);

          const toast = settings.imToastEnabled && merged.newestBotIm
            ? {
                sender: merged.newestBotIm.sender,
                text: merged.newestBotIm.text,
                imageId: info.characterImageId,
                chatId,
              }
            : null;
          // Return ONLY `im` + `toast` (never resend all post photos on every turn!)
          ok({ im: merged.changed ? data.im : null, toast });
        } finally {
          syncInFlight.delete(lockKey);
        }
        break;
      }

      case 'rpc06_pull_from_chat': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const info = await getChatContext(chatId, userId, 16);
        const data = await readChatData(chatId, info.characterName, info.userName, userId);
        const merged = mergeSyncedMainChatMessages(data, info, true);
        await writeChatData(chatId, data, userId);
        ok({ im: data.im, pulled: merged.changed });
        break;
      }

      case 'rpc06_delete_im': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const ids = Array.isArray(payload.ids) ? payload.ids.map(String) : [];
        const idSet = new Set(ids);
        const data = await readChatData(chatId, 'Character', 'You', userId);
        const dismissed = new Set(data.dismissedSyncIds || []);
        for (const id of idSet) {
          if (id.startsWith('chat_sync_')) dismissed.add(id);
        }
        data.im = data.im.filter((m) => !idSet.has(m.id));
        data.dismissedSyncIds = [...dismissed].slice(-120);
        await writeChatData(chatId, data, userId);
        ok({ im: data.im });
        break;
      }

      case 'rpc06_delete_post': {
        const chatId = String(payload.chatId || '');
        const postId = String(payload.postId || '');
        if (!chatId || !postId) throw new Error('Missing post ID.');
        const data = await readChatData(chatId, 'Character', 'You', userId);
        data.myPosts = data.myPosts.filter((p) => p.id !== postId);
        await writeChatData(chatId, data, userId);
        ok({ myPosts: data.myPosts });
        break;
      }

      case 'rpc06_save_settings': {
        const settings = await saveSettings(payload.settings || {}, userId);
        ok({ settings });
        break;
      }

      case 'rpc06_save_decor': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await readChatData(chatId, 'Character', 'You', userId);
        const target = payload.target === 'my' ? 'my' : 'bot';
        const nextDecor = sanitizeDecor(payload.decor, target === 'my' ? 'y2k' : 'classic');
        if (target === 'my') data.myDecor = nextDecor;
        else data.botDecor = nextDecor;
        await writeChatData(chatId, data, userId);
        ok({ ok: true });
        break;
      }

      case 'rpc06_save_my_profile': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await readChatData(chatId, 'Character', 'You', userId);
        const p = payload.myProfile || {};
        data.myProfile = {
          ...data.myProfile,
          displayName: String(p.displayName ?? data.myProfile.displayName).trim().slice(0, 36) || 'You',
          mood: String(p.mood ?? data.myProfile.mood).trim().slice(0, 32),
          status: String(p.status ?? data.myProfile.status).trim().slice(0, 100),
          songTitle: String(p.songTitle ?? data.myProfile.songTitle).trim().slice(0, 64),
          songArtist: String(p.songArtist ?? data.myProfile.songArtist).trim().slice(0, 64),
          aboutMe: String(p.aboutMe ?? data.myProfile.aboutMe).trim().slice(0, 420),
          hits: data.myProfile.hits || 420,
        };
        await writeChatData(chatId, data, userId);
        ok({ myProfile: data.myProfile });
        break;
      }

      case 'rpc06_save_friends': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await readChatData(chatId, 'Character', 'You', userId);
        const target = payload.target === 'my' ? 'my' : payload.target === 'group' ? 'group' : 'bot';
        const friends = sanitizeFriends(payload.friends);
        if (target === 'my') data.myTopFriends = friends;
        else if (target === 'group') data.groupMembers = friends;
        else data.botTopFriends = friends;
        await writeChatData(chatId, data, userId);
        ok({ ok: true });
        break;
      }

      case 'rpc06_set_song': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await readChatData(chatId, 'Character', 'You', userId);
        const songTitle = String(payload.songTitle || '').trim().slice(0, 64);
        const songArtist = String(payload.songArtist || '').trim().slice(0, 64);
        const songUrl = typeof payload.songUrl === 'string' ? payload.songUrl.trim().slice(0, 500) : '';
        if (payload.target === 'bot') {
          data.profile.songTitle = songTitle;
          data.profile.songArtist = songArtist;
          data.profile.songUrl = songUrl;
        } else {
          data.myProfile.songTitle = songTitle;
          data.myProfile.songArtist = songArtist;
          data.myProfile.songUrl = songUrl;
        }
        await writeChatData(chatId, data, userId);
        ok({ profile: data.profile, myProfile: data.myProfile });
        break;
      }

      case 'rpc06_save_notes': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await readChatData(chatId, 'Character', 'You', userId);
        data.notes = String(payload.notes || '').slice(0, 8000);
        await writeChatData(chatId, data, userId);
        ok({ ok: true });
        break;
      }

      case 'rpc06_set_flags': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await readChatData(chatId, 'Character', 'You', userId);
        if (typeof payload.injectEnabled === 'boolean') data.injectEnabled = payload.injectEnabled;
        if (typeof payload.chatSyncEnabled === 'boolean') data.chatSyncEnabled = payload.chatSyncEnabled;
        await writeChatData(chatId, data, userId);
        ok({ ok: true });
        break;
      }

      case 'rpc06_myspace_sync': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a roleplay chat first to load their MySpace!');
        const data = await syncMySpace(chatId, userId);
        ok({ profile: data.profile, bulletins: data.bulletins, wall: data.wall });
        break;
      }

      case 'rpc06_wall_post': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await postWallComment(chatId, String(payload.text || ''), userId);
        ok({ wall: data.wall });
        break;
      }

      case 'rpc06_user_post': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await createUserPost(
          chatId,
          String(payload.subject || ''),
          String(payload.body || ''),
          String(payload.photoUrl || ''),
          String(payload.photoCaption || ''),
          userId,
        );
        ok({ myPosts: data.myPosts, myProfile: data.myProfile });
        break;
      }

      case 'rpc06_group_send': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const res = await sendGroupMessage(chatId, String(payload.text || ''), userId);
        ok({ groupChat: res.data.groupChat, lastReply: res.lastReply });
        break;
      }

      case 'rpc06_clear_group': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await readChatData(chatId, 'Character', 'You', userId);
        data.groupChat = [];
        await writeChatData(chatId, data, userId);
        ok({ groupChat: [] });
        break;
      }

      case 'rpc06_im_send': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const res = await sendImMessage(chatId, String(payload.text || ''), Boolean(payload.isNudge), userId);
        ok(res);
        break;
      }

      case 'rpc06_clear_im': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await readChatData(chatId, 'Character', 'You', userId);
        const dismissed = new Set(data.dismissedSyncIds || []);
        for (const m of data.im) {
          if (m.id.startsWith('chat_sync_')) dismissed.add(m.id);
        }
        data.im = [];
        data.dismissedSyncIds = [...dismissed].slice(-120);
        await writeChatData(chatId, data, userId);
        ok({ im: [] });
        break;
      }

      default:
        break;
    }
  } catch (err) {
    fail(err);
  }
});
