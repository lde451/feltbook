# Handoff

## Goal
Felt photobook website "feltbook" for year-end/Christmas use. Users sign up, build their own book, share a view-only link.
Plan: (1) repo + React/Vite + Supabase + Vercel free, felt design tokens; (2) editor: 6–8 frame layouts from the design sheet (single, 2x2, vertical 4-cut, circle, heart, arch), photo upload, felt text labels, backgrounds, recolorable hand-drawn Christmas stickers (no copyrighted characters), drag/resize/rotate; (3) page-flip viewer, mobile friendly; (4) accounts, save, public share link. Login: email first (Google maybe), Kakao later.

## Decisions
- Name: feltbook. No custom domain; use free vercel.app address.
- Repo: `https://github.com/lde451/feltbook`, created by the user on 2026-12-10 (gh CLI not installed; browser pane not signed in to GitHub).
- Plain JavaScript (no TS) for speed. `레퍼런스/` is gitignored (personal images, ~17 MB).

## Done
- Scaffold files written by hand: package.json, vite.config.js, index.html, src/main.jsx, src/App.jsx, src/styles/felt.css (palette, felt noise texture, stitched dashed border), .gitignore, .env.example, README.md.

## Next
- Await user approval: `npm install`, `git init` + first commit, push to GitHub.
- Then step 2 (editor).
