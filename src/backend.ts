/**
 * LumiOS '06 (v2.0.0) — Lumiverse Spindle Backend
 *
 * Powers the 2006 Nostalgia Desktop PC:
 * - Bot's MySpace '06: Scene-aware profile, mood, song, vaguepost bulletins, wall comments, custom decor & Top Friends
 * - My MySpace '06: Your own customizable profile, custom decor, Top Friends, and posts that the bot & friends comment on!
 * - MySpace Group Chat: Multi-character 2006 group chat with your bot + Top Friends
 * - AIM / MSN Messenger: 1-on-1 instant messaging + Nudge reactions
 * - Winamp '06, Notepad, & Optional Prompt Injection
 *
 * Operator-scoped safe: forwards `userId` and replies with `frontendSessionId`.
 */

declare const spindle: any;

type SlangMode = 'y2k' | 'natural';
type WallpaperId = 'bliss' | 'midnight' | 'pink06' | 'matrix' | 'custom';
type MySpaceTheme = 'classic' | 'scene' | 'y2k' | 'goth' | 'pastel' | 'cyber';

interface PCSettings {
  connectionId: string;
  slangMode: SlangMode;
  wallpaper: WallpaperId;
}

interface ProfileDecor {
  theme: MySpaceTheme;
  marquee: string;
  blinkies: string[];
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
  isUser: boolean;
  text: string;
  isNudge?: boolean;
  createdAt: number;
}

interface ChatPCData {
  profile: {
    mood: string;
    status: string;
    songTitle: string;
    songArtist: string;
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
    aboutMe: string;
    hits: number;
  };
  myDecor: ProfileDecor;
  myTopFriends: FriendItem[] | null;
  myPosts: UserPost[];
  bulletins: Bulletin[];
  wall: WallComment[];
  groupChat: GroupMessage[];
  im: ImMessage[];
  notes: string;
  injectEnabled: boolean;
}

interface ConnectionSummary {
  id: string;
  name: string;
  provider: string;
  model: string;
  isDefault: boolean;
}

const VALID_THEMES = new Set<MySpaceTheme>(['classic', 'scene', 'y2k', 'goth', 'pastel', 'cyber']);

function defaultDecor(theme: MySpaceTheme = 'classic'): ProfileDecor {
  return {
    theme,
    marquee: '',
    blinkies: ['2006_vibes', 'music_life'],
  };
}

function defaultChatData(charName = 'Character', userName = 'You'): ChatPCData {
  return {
    profile: {
      mood: 'contemplative',
      status: `${charName} is online`,
      songTitle: 'Welcome to the Black Parade',
      songArtist: 'My Chemical Romance',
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
      aboutMe: 'welcome to my page!! leave a comment b4 u go <3',
      hits: 420,
    },
    myDecor: defaultDecor('y2k'),
    myTopFriends: null,
    myPosts: [],
    bulletins: [],
    wall: [],
    groupChat: [],
    im: [],
    notes: '',
    injectEnabled: false,
  };
}

function replyTo(payload: Record<string, unknown>, userId?: string, frontendSessionId?: string) {
  const opts = frontendSessionId ? { frontendSessionId } : undefined;
  spindle.sendToFrontend(payload, userId, opts);
}

function cleanProse(raw: string): string {
  let t = String(raw || '');
  t = t.replace(/```[\s\S]*?```/g, ' ');
  t = t.replace(/<(?:think|thinking|reasoning|analysis|status|tracker|hud)\b[^>]*>[\s\S]*?<\/(?:think|thinking|reasoning|analysis|status|tracker|hud)\s*>/gi, ' ');
  t = t.replace(/<(?:think|thinking|reasoning)\b[^>]*>[\s\S]*$/i, ' ');
  t = t.replace(/<[^>]+>/g, ' ');
  return t.replace(/\s+/g, ' ').trim();
}

function dataKey(chatId: string): string {
  return `pc06/${String(chatId).replace(/[^\w.-]/g, '_')}.json`;
}

function sanitizeDecor(raw: any, fallbackTheme: MySpaceTheme): ProfileDecor {
  const theme: MySpaceTheme = VALID_THEMES.has(raw?.theme) ? raw.theme : fallbackTheme;
  return {
    theme,
    marquee: typeof raw?.marquee === 'string' ? raw.marquee.trim().slice(0, 100) : '',
    blinkies: Array.isArray(raw?.blinkies)
      ? raw.blinkies.map(String).filter(Boolean).slice(0, 8)
      : defaultDecor(theme).blinkies,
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
    myPosts: Array.isArray(saved.myPosts) ? saved.myPosts : [],
    bulletins: Array.isArray(saved.bulletins) ? saved.bulletins : [],
    wall: Array.isArray(saved.wall) ? saved.wall : [],
    groupChat: Array.isArray(saved.groupChat) ? saved.groupChat : [],
    im: Array.isArray(saved.im) ? saved.im : [],
    notes: typeof saved.notes === 'string' ? saved.notes : '',
    injectEnabled: Boolean(saved.injectEnabled),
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

async function getChatContext(chatId: string, userId?: string) {
  const uOpt = userId ? { userId } : {};
  let chat: any = null;
  try { chat = await spindle.chats.get(chatId); } catch {}
  if (!chat) {
    try {
      const all = await spindle.chats.list({ limit: 200, offset: 0, ...uOpt });
      chat = (all?.data || []).find((c: any) => String(c.id) === String(chatId)) || null;
    } catch {}
  }

  let allChars: any[] = [];
  try {
    const res = await spindle.characters.list({ limit: 100, offset: 0, ...uOpt });
    allChars = Array.isArray(res?.data) ? res.data : [];
  } catch {}

  const charId = chat?.character_id ? String(chat.character_id) : '';
  let character: any = charId ? allChars.find((c) => String(c.id) === charId) || null : null;
  if (!character && charId) {
    try { character = await spindle.characters.get(charId); } catch {}
  }

  let messages: any[] = [];
  try {
    messages = await spindle.chat.getMessages(chatId, { tail: 16, light: true });
  } catch {
    try { messages = await spindle.chat.getMessages(chatId, { tail: 16 }); } catch {}
  }

  const valid = (Array.isArray(messages) ? messages : [])
    .filter((m) => String(m?.role || '').toLowerCase() !== 'system' && typeof m?.content === 'string' && m.content.trim());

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

  const libraryChars: FriendItem[] = allChars
    .filter((c) => c && c.name)
    .slice(0, 60)
    .map((c) => ({
      id: String(c.id),
      name: String(c.name),
      imageId: c.image_id ? String(c.image_id) : null,
    }));

  const defaultBotFriends = libraryChars.filter((c) => c.id !== charId).slice(0, 4);
  const defaultMyFriends: FriendItem[] = [
    ...(charId ? [{ id: charId, name: characterName, imageId: character?.image_id ? String(character.image_id) : null }] : []),
    ...defaultBotFriends.slice(0, 3),
  ];

  const transcript = valid
    .slice(-14)
    .map((m) => {
      const spk = String(m.role).toLowerCase() === 'user'
        ? (m.name || userName)
        : (m.name || characterName);
      return `${spk}: ${cleanProse(m.content).slice(0, 700)}`;
    })
    .join('\n\n');

  return {
    characterId: charId,
    characterName,
    characterImageId: character?.image_id ? String(character.image_id) : null,
    personality: String(character?.personality || character?.description || '').slice(0, 800),
    userName,
    libraryChars,
    defaultBotFriends,
    defaultMyFriends,
    transcript,
  };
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

async function syncMySpace(chatId: string, userId?: string) {
  const uOpt = userId ? { userId } : {};
  const [ctxInfo, connections, settings] = await Promise.all([
    getChatContext(chatId, userId),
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
    data.bulletins = data.bulletins.slice(0, 25);
  }

  if (parsed.wallComment?.text) {
    data.wall.unshift({
      id: `wc_${now}_${Math.random().toString(36).slice(2, 6)}`,
      author: String(parsed.wallComment.author || ctxInfo.characterName).trim().slice(0, 40),
      isUser: false,
      text: String(parsed.wallComment.text).trim().slice(0, 320),
      createdAt: now,
    });
    data.wall = data.wall.slice(0, 40);
  }

  await writeChatData(chatId, data, userId);
  return data;
}

async function postWallComment(chatId: string, userText: string, userId?: string) {
  const uOpt = userId ? { userId } : {};
  const clean = String(userText || '').trim().slice(0, 320);
  if (!clean) throw new Error('Write a comment first.');

  const [ctxInfo, connections, settings] = await Promise.all([
    getChatContext(chatId, userId),
    listConnections(userId),
    readSettings(userId),
  ]);
  const connId = pickConnectionId('', settings, connections);
  const data = await readChatData(chatId, ctxInfo.characterName, ctxInfo.userName, userId);

  const now = Date.now();
  const displayUser = data.myProfile.displayName || ctxInfo.userName;
  data.wall.unshift({
    id: `wc_${now}_u`,
    author: displayUser,
    isUser: true,
    text: clean,
    createdAt: now,
  });

  const prompt = `You are ${ctxInfo.characterName} replying to a comment ${displayUser} just left on your 2006 MySpace wall.
${ctxInfo.personality ? `\nCharacter notes:\n${ctxInfo.personality}\n` : ''}
Recent roleplay context:
<scene>
${ctxInfo.transcript.slice(-1600)}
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
      text: replyText.slice(0, 360),
      createdAt: Date.now(),
    });
  }

  data.wall = data.wall.slice(0, 40);
  await writeChatData(chatId, data, userId);
  return data;
}

/**
 * User posts a status/bulletin on their OWN MySpace page — the bot and Top Friends comment on it!
 */
async function createUserPost(chatId: string, subject: string, body: string, userId?: string) {
  const uOpt = userId ? { userId } : {};
  const cleanBody = String(body || '').trim().slice(0, 500);
  const cleanSubj = String(subject || '').trim().slice(0, 80) || 'new post ★';
  if (!cleanBody) throw new Error('Write something to post on your MySpace first!');

  const [ctxInfo, connections, settings] = await Promise.all([
    getChatContext(chatId, userId),
    listConnections(userId),
    readSettings(userId),
  ]);
  const connId = pickConnectionId('', settings, connections);
  const data = await readChatData(chatId, ctxInfo.characterName, ctxInfo.userName, userId);

  const displayUser = data.myProfile.displayName || ctxInfo.userName;
  const friendsPool = (data.myTopFriends && data.myTopFriends.length ? data.myTopFriends : ctxInfo.defaultMyFriends)
    .map((f) => f.name);
  const commenters = [...new Set([ctxInfo.characterName, ...friendsPool])].slice(0, 5);

  const prompt = `${displayUser} just posted a new update on their 2006 MySpace page!
${ctxInfo.personality ? `\nMain character (${ctxInfo.characterName}) notes:\n${ctxInfo.personality}\n` : ''}
Recent roleplay context:
<scene>
${ctxInfo.transcript.slice(-1400)}
</scene>

${displayUser}'s MySpace post:
Subject: "${cleanSubj}"
Body: "${cleanBody}"

Available commenters (from ${displayUser}'s Top Friends): ${commenters.join(', ')}

Style: ${slangRule(settings.slangMode)}
Match the language of the post/scene.
Generate 2 to 3 short, fun MySpace comments reacting to ${displayUser}'s post. Make sure ${ctxInfo.characterName} leaves one of the comments, and 1–2 other Top Friends chime in!

Return ONLY valid JSON matching this shape (no markdown fences):
{"comments":[{"author":"Name from list","text":"1–2 sentence comment"}]}`;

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
    createdAt: now,
    comments,
  };

  data.myPosts.unshift(post);
  data.myPosts = data.myPosts.slice(0, 30);
  data.myProfile.hits = (data.myProfile.hits || 420) + Math.floor(Math.random() * 14) + 2;
  await writeChatData(chatId, data, userId);
  return data;
}

/**
 * MySpace Group Chat: user sends a message and 2–3 characters (bot + Top Friends) banter back!
 */
async function sendGroupMessage(chatId: string, userText: string, userId?: string) {
  const uOpt = userId ? { userId } : {};
  const clean = String(userText || '').trim().slice(0, 320);
  if (!clean) throw new Error('Type a message for the group chat first.');

  const [ctxInfo, connections, settings] = await Promise.all([
    getChatContext(chatId, userId),
    listConnections(userId),
    readSettings(userId),
  ]);
  const connId = pickConnectionId('', settings, connections);
  const data = await readChatData(chatId, ctxInfo.characterName, ctxInfo.userName, userId);

  const displayUser = data.myProfile.displayName || ctxInfo.userName;
  const friends = (data.myTopFriends && data.myTopFriends.length ? data.myTopFriends : ctxInfo.defaultMyFriends)
    .map((f) => f.name);
  const members = [...new Set([ctxInfo.characterName, ...friends])].slice(0, 5);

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
Members online: ${displayUser} (user), ${members.join(', ')}
${ctxInfo.personality ? `\nMain character (${ctxInfo.characterName}) notes:\n${ctxInfo.personality}\n` : ''}
Recent roleplay context (optional background):
<scene>
${ctxInfo.transcript.slice(-1000)}
</scene>

Group chat transcript:
${recentLog}

Style: ${slangRule(settings.slangMode)}
Match the language used by ${displayUser}.
Write 2 to 3 short, punchy group-chat replies from the members above (include ${ctxInfo.characterName} and 1–2 others reacting to ${displayUser} or teasing each other). Keep each line quick and chatty (1–2 sentences max).

Return ONLY valid JSON (no markdown fences):
{"replies":[{"sender":"Member Name","text":"short group chat line"}]}`;

  const res = await spindle.generate.quiet({
    messages: [{ role: 'user', content: prompt }],
    parameters: { temperature: 0.9 },
    ...(connId ? { connection_id: connId } : {}),
    ...uOpt,
  });

  const parsed = parseJsonLoose(String(res?.content || ''));
  const rawReplies = Array.isArray(parsed?.replies) ? parsed.replies : Array.isArray(parsed) ? parsed : [];

  rawReplies
    .filter((r: any) => r && typeof r.text === 'string' && r.text.trim())
    .slice(0, 4)
    .forEach((r: any, idx: number) => {
      data.groupChat.push({
        id: `gc_${Date.now()}_${idx}`,
        sender: String(r.sender || ctxInfo.characterName).trim().slice(0, 36),
        isUser: false,
        text: String(r.text).trim().slice(0, 300),
        createdAt: Date.now() + (idx + 1) * 1000,
      });
    });

  data.groupChat = data.groupChat.slice(-80);
  await writeChatData(chatId, data, userId);
  return data;
}

async function sendImMessage(chatId: string, userText: string, isNudge: boolean, userId?: string) {
  const uOpt = userId ? { userId } : {};
  const clean = isNudge ? '*sent a Nudge!*' : String(userText || '').trim().slice(0, 280);
  if (!clean) throw new Error('Type a message first.');

  const [ctxInfo, connections, settings] = await Promise.all([
    getChatContext(chatId, userId),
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

  const recentIm = data.im.slice(-10).map((m) => `${m.sender}: ${m.text}`).join('\n');

  const prompt = `You are ${ctxInfo.characterName} chatting with ${displayUser} on 2006 AIM / MSN Messenger.
${ctxInfo.personality ? `\nCharacter notes:\n${ctxInfo.personality}\n` : ''}
Recent roleplay context:
<scene>
${ctxInfo.transcript.slice(-1400)}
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
  if (replyText) {
    data.im.push({
      id: `im_${Date.now()}_c`,
      sender: ctxInfo.characterName,
      isUser: false,
      text: replyText.slice(0, 300),
      createdAt: Date.now(),
    });
  }

  data.im = data.im.slice(-60);
  await writeChatData(chatId, data, userId);
  return data;
}

// Optional Prompt Injection
if (typeof spindle.registerInterceptor === 'function') {
  spindle.registerInterceptor(async (messages: any[], context: any) => {
    const chatId = context?.chatId ? String(context.chatId) : '';
    const targetUserId = context?.userId ? String(context.userId) : undefined;
    if (!chatId) return messages;

    const data = await readChatData(chatId, 'Character', 'You', targetUserId);
    if (!data.injectEnabled) return messages;

    const parts: string[] = [];
    if (data.profile.updatedAt) {
      parts.push(`Current MySpace Mood: ${data.profile.mood} | Status: "${data.profile.status}" | Profile Song: ${data.profile.songTitle} - ${data.profile.songArtist}`);
    }
    if (data.bulletins[0]) {
      parts.push(`Latest MySpace Bulletin ("${data.bulletins[0].subject}"): ${data.bulletins[0].body}`);
    }
    if (data.myPosts[0]) {
      parts.push(`User's Latest MySpace Post ("${data.myPosts[0].subject}"): ${data.myPosts[0].body}`);
    }
    if (data.wall.length) {
      const recentWall = data.wall.slice(0, 3).reverse().map((w) => `${w.author}: "${w.text}"`).join('\n');
      parts.push(`Recent MySpace Wall Comments:\n${recentWall}`);
    }
    if (!parts.length) return messages;

    const block = `[2006 MySpace Activity — Reference Context]\nBoth characters have active 2006 MySpace profiles. Do not bring it up unprompted, but if the user mentions a MySpace post, bulletin, song, or comment, react naturally in-character.\n\n${parts.join('\n\n')}`;
    const nextMessages = Array.isArray(messages) ? [...messages] : [];
    const insertIdx = nextMessages.length > 0 ? nextMessages.length - 1 : 0;
    nextMessages.splice(insertIdx, 0, { role: 'system' as const, content: block });

    return {
      messages: nextMessages,
      breakdown: [{ messageIndex: insertIdx, name: "LumiOS '06 (MySpace)" }],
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
        const info = await getChatContext(chatId, userId);
        const data = await readChatData(chatId, info.characterName, info.userName, userId);
        ok({
          empty: false,
          connections,
          settings,
          info: {
            characterId: info.characterId,
            characterName: info.characterName,
            characterImageId: info.characterImageId,
            userName: info.userName,
            libraryChars: info.libraryChars,
            defaultBotFriends: info.defaultBotFriends,
            defaultMyFriends: info.defaultMyFriends,
          },
          data,
        });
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
        ok({ data });
        break;
      }

      case 'rpc06_save_my_profile': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await readChatData(chatId, 'Character', 'You', userId);
        const p = payload.myProfile || {};
        data.myProfile = {
          displayName: String(p.displayName ?? data.myProfile.displayName).trim().slice(0, 36) || 'You',
          mood: String(p.mood ?? data.myProfile.mood).trim().slice(0, 32),
          status: String(p.status ?? data.myProfile.status).trim().slice(0, 100),
          songTitle: String(p.songTitle ?? data.myProfile.songTitle).trim().slice(0, 64),
          songArtist: String(p.songArtist ?? data.myProfile.songArtist).trim().slice(0, 64),
          aboutMe: String(p.aboutMe ?? data.myProfile.aboutMe).trim().slice(0, 420),
          hits: data.myProfile.hits || 420,
        };
        await writeChatData(chatId, data, userId);
        ok({ data });
        break;
      }

      case 'rpc06_save_friends': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await readChatData(chatId, 'Character', 'You', userId);
        const target = payload.target === 'my' ? 'my' : 'bot';
        const friends = sanitizeFriends(payload.friends);
        if (target === 'my') data.myTopFriends = friends;
        else data.botTopFriends = friends;
        await writeChatData(chatId, data, userId);
        ok({ data });
        break;
      }

      case 'rpc06_set_song': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await readChatData(chatId, 'Character', 'You', userId);
        const songTitle = String(payload.songTitle || '').trim().slice(0, 64);
        const songArtist = String(payload.songArtist || '').trim().slice(0, 64);
        if (payload.target === 'bot') {
          data.profile.songTitle = songTitle;
          data.profile.songArtist = songArtist;
        } else {
          data.myProfile.songTitle = songTitle;
          data.myProfile.songArtist = songArtist;
        }
        await writeChatData(chatId, data, userId);
        ok({ data });
        break;
      }

      case 'rpc06_save_notes': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await readChatData(chatId, 'Character', 'You', userId);
        data.notes = String(payload.notes || '').slice(0, 8000);
        await writeChatData(chatId, data, userId);
        ok({ data });
        break;
      }

      case 'rpc06_set_inject': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await readChatData(chatId, 'Character', 'You', userId);
        data.injectEnabled = Boolean(payload.injectEnabled);
        await writeChatData(chatId, data, userId);
        ok({ data });
        break;
      }

      case 'rpc06_myspace_sync': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a roleplay chat first to load their MySpace!');
        const data = await syncMySpace(chatId, userId);
        ok({ data });
        break;
      }

      case 'rpc06_wall_post': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await postWallComment(chatId, String(payload.text || ''), userId);
        ok({ data });
        break;
      }

      case 'rpc06_user_post': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await createUserPost(chatId, String(payload.subject || ''), String(payload.body || ''), userId);
        ok({ data });
        break;
      }

      case 'rpc06_group_send': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await sendGroupMessage(chatId, String(payload.text || ''), userId);
        ok({ data });
        break;
      }

      case 'rpc06_clear_group': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await readChatData(chatId, 'Character', 'You', userId);
        data.groupChat = [];
        await writeChatData(chatId, data, userId);
        ok({ data });
        break;
      }

      case 'rpc06_im_send': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await sendImMessage(chatId, String(payload.text || ''), Boolean(payload.isNudge), userId);
        ok({ data });
        break;
      }

      case 'rpc06_clear_im': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first.');
        const data = await readChatData(chatId, 'Character', 'You', userId);
        data.im = [];
        await writeChatData(chatId, data, userId);
        ok({ data });
        break;
      }

      default:
        break;
    }
  } catch (err) {
    fail(err);
  }
});
