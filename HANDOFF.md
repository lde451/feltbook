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

- npm install, build OK, first commit 8a17e3a pushed to origin/main (2026-12-10).
- Step 2 editor at /edit (uncommitted, awaiting commit/push approval): 9 layouts in src/lib/layouts.js (cover, single, big, trio, grid4, fourcut, circles, arch, heart) drawn as SVG felt frames (Slot.jsx); photo upload downscaled to 1600px JPEG data URLs; 14 recolorable felt stickers (Sticker.jsx); felt text labels with auto width; drag/resize/rotate (Transformable.jsx, handles drawn in an unclipped overlay layer); bg colour + 5 patterns; add/delete/reorder pages; autosave to IndexedDB key 'local' (storage.js). Tested in browser pane desktop + mobile.

- Editor committed as ce48561 and pushed.
- Step 3 viewer at /view (uncommitted, awaiting approval): components/FlipBook.jsx, no dependency. Desktop shows two-page spreads (leaf = front+back page, CSS 3D rotateY around the spine, book shifts to centre the closed cover/back); phones (<=760px) show one page at a time. Tap halves, swipe, arrow keys, buttons. Editor has a 미리보기 link. Tested in browser pane desktop + mobile.

## Next
- Step 4: Supabase auth/storage replaces IndexedDB; photos move from data URLs to Storage. Vercel deploy (vercel.json has SPA rewrite).
- Known: photo always center-cropped (no pan/zoom inside frame yet).
