# Wavelord Entertainment Decrypted

Movies, anime and series decoded through symbolism, etymology, philology and geometria.

## Stack
- Stack B: Plain HTML + JS, no React, no Vite, no TypeScript
- GitHub = source of truth
- Netlify = hosting + functions, publish = .
- Capacitor: capacitor.config.js, webDir = www
- appId: com.wavelord.entertainmentdecrypted

## Files
- index.html / style.css / app.js / data.js at root
- manifest.json / sw.js at root
- assets/icon-192.png + assets/icon-512.png
- netlify/functions/groq-chat.js
- overlay/AndroidManifest.xml
- overlay/MainActivity.java
- overlay/FloatingBuddyService.java
- .github/workflows/build-apk.yml

## Rules
- Guest = view-only
- Admin = hidden link, PIN unlock, sessionStorage only, relock on tab close
- No PINs or API keys in code. Keys in Netlify env vars only
- Groq only via Netlify Function, openai/gpt-oss-120b
- Wave Buddy = clapperboard, one bubble layer at a time
- Shared likes/comments/profiles = Supabase server store, not localStorage-only

## Content
98 titles: 73 Core + 17 from 2025 list + 8 Anime 2025.
Each title uses Notion-style toggles.
Admin populates from Markdown: # = toggle, ## = sub-toggle.
