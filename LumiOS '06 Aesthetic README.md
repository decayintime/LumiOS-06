<div align="center">

# 🖥️ LumiOS '06 for Lumiverse

*2006 desktop nostalgia tucked neatly into your Chat Composer—MySpace profiles, photo posts with NPC comments, multi-character Group Chat, AIM/MSN Messenger, Winamp '06, and Magic 8-Ball.*

[![Lumiverse](https://img.shields.io/badge/Platform-Lumiverse_(Spindle)-245edb?style=for-the-badge)](https://docs.lumiverse.chat)
[![Author](https://img.shields.io/badge/By-decayintime-ec4899?style=for-the-badge&logo=github)](https://github.com/decayintime)
[![Placement](https://img.shields.io/badge/UI-Chat_Composer-43b038?style=for-the-badge)](#composer-first-no-tabs)

<br />

`Zero Sidebar Tabs` · `10 MySpace Themes` · `Photo Posts + NPC Comments` · `Multi-Char Group Chat` · `2-Way Cute HTML Sync` · `Winamp '06`

</div>

---

<a id="composer-first-no-tabs"></a>

## ✨ Features

### ⌨️ Composer-First & Lightweight (Zero Sidebar Tabs)
- **Lives in Your Chat Composer:** Opens straight from the CRT Monitor icon in your native Lumiverse composer bar (reorder anytime in **Customize composer**).
- **Circular PC Pill (Optional):** A clean `38×38` icon-only circular desktop button you can toggle on/off in **Control Panel**.
- **Mobile-Friendly:** Lightweight GPU transitions with zero heavy backdrop blur and crisp WebP image uploads.

---

### 🌐 MySpace '06 (4 Tabs Inside Internet Explorer)

| Tab | What You Can Do |
| :--- | :--- |
| **👤 Character's Page** | Scene-aware **↻ Refresh** updates their mood, status, profile song, vaguepost **Bulletins**, and **Wall Comments** reacting to your current RP. |
| **★ My Page** | Upload your own **Profile Picture**, edit your bio/mood, and post **status updates or photos**—your character, Top Friends, and random 2006 MySpace NPCs (`xX_starlight_Xx`, `sk8r_dan06`, etc.) will comment! Includes a scrollable posts feed with per-post **🗑 Del**. |
| **📬 Inbox** | Auto-syncs formatted MySpace mail cards (`From: / Date: / Subject:`) from your main chat, updates automatically when you **regenerate/swipe**, and supports **single-message delete (`×`)** plus **☑ Select → Bulk Delete**. |
| **💬 Group Chat** | Tap **👥 Edit Room** to invite **any character from your Lumiverse library** (up to 8)—each pulls their real personality notes so everyone banters in-character together. |

#### 🎨 Full MySpace Customizer (For Both Your Page & Bot's Page)
- **10 Retro Themes:** *Classic Blue*, *Scene / Emo*, *Y2K Glitter*, *McBling Pink*, *Gothic*, *Coquette*, *Pastel*, *Vaporwave*, *Grunge*, and *Cyber*.
- **Personalize Everything:** Custom Accent & Card color pickers, **5 retro fonts**, **5 border styles**, **✨ Sparkles**, **Top Marquee Banner**, **2006 Blinkies/Stamps**, custom background image upload, and a **Custom CSS** box.
- **Custom Top Friends:** Mix & match characters from your Lumiverse library, custom names, or **🎲 Random** 2006 friends (`Tom`, `xX_Raven_Xx`, `sk8r_kai06`, etc.).

---

### 💬 AIM / MSN Messenger + Cute 2-Way Chat Sync
- **🔔 Nudge! Button:** Shakes the entire monitor window and makes your character react.
- **🔗 2-Way Sync:** Mirror instant messages directly into your main Lumiverse chat as compact **2006 retro HTML IM bubbles** (pink for you, sky-blue for your character).
- **MSN Pop-Up Toast + Chime:** Get a classic 2006 bottom-right MSN notification when a character sends an IM while the PC is closed.
- **Single & Bulk Delete:** Clean up unwanted or regenerated messages anytime with `×` or **☑ Select**.

---

### 🎵 Winamp '06, 🎱 Magic 8-Ball, 📝 Notepad & ⚙️ Control Panel
- **🎵 Winamp '06:** Classic dark media player with animated equalizer bars, 1-click **Set My Song / Set Bot Song**, per-track **🗑 Del**, **Clear All**, **↺ Defaults**, and **📁 Add MP3** to play your own local audio files.
- **🎱 Magic 8-Ball:** Ask a question about your roleplay and shake the orb.
- **📝 Notepad:** Per-chat monospace scratchpad with auto-save.
- **⚙️ Control Panel:** Pick your **Connection Profile**, upload a **Custom Desktop Wallpaper** (or choose from 4 built-in wallpapers: *Bliss Hill*, *XP Midnight*, *Y2K Pink*, *Matrix Grid*), switch between *Authentic '06* and *Natural* writing vibes, and toggle optional MySpace Prompt Injection.

> 🎵 **Music & Copyright Notice**
> The default songs listed inside **Winamp '06** are **retro WebAudio synthesizer placeholders only**—no real copyrighted songs, MP3s, or audio files are uploaded or distributed in this repository. If you want to listen to real music inside Winamp or your MySpace profile player, you can optionally load your own local audio files directly in your browser using **📁 Add MP3** (played locally and never uploaded anywhere).

---

## 📦 Installation

1. Open **Settings → Extensions** in Lumiverse.
2. Click **Install from URL** and paste:
   ```text
   https://github.com/decayintime/RetroPC06-Lumiverse
   ```
3. Approve the permissions (`characters`, `chats`, `chat_mutation`, `generation`, `images`, `interceptor`).
4. Tap the **Monitor** icon in your **Chat Composer**, pick your **Connection Profile** in **Control Panel**, and launch **MySpace '06**!

---

<details>
<summary><strong>📁 Repository Layout</strong></summary>

```text
RetroPC06-Lumiverse/
├── spindle.json
├── README.md
└── src/
    ├── backend.ts
    └── frontend.ts
```

</details>

## 🔒 Privacy & Safety

- Your API keys are never exposed to the extension—Lumiverse handles all provider credentials securely.
- All MySpace profiles, posts, and messages are stored privately per user in `spindle.userStorage` (operator-scoped safe).
- Local images and MP3s loaded in the browser stay strictly on your device.

---

<div align="center">

Crafted for Lumiverse by [**decayintime**](https://github.com/decayintime) ✦

</div>