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

- Viewer committed as 96a621a and pushed. Waiting for user to sign up for Supabase (then Vercel).
- Coordination: a separate thread works on in-frame photo pan/zoom on its own branch + PR. When changing the book data shape for Supabase, keep page.photos compatible and expect merge overlap in Slot.jsx / book.js. That thread adds optional `page.crops` (per-slot photo position/scale); server save must persist it too.

- Step 4 code written (uncommitted, untested against a real Supabase): supabase/schema.sql (books table with RLS, get_shared_book RPC, public 'photos' bucket with per-user folder policies); src/lib/supabase.js, api.js, auth.jsx; pages Login (email+password), Books (list/create/delete/copy link/import local IndexedDB book), Editor now /edit/:id with server autosave (1s debounce) and photo upload to Storage; Viewer handles /view/:id and public /b/:shareId. Env vars VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY in .env.local (gitignored).
- Supabase project https://oqxjkdudropljeabasls.supabase.co is set up (schema run, confirm email off, grant to authenticated run). .env.local holds URL + publishable key.
- Tested end to end with test account feltbook-test@example.com (password in .scratch/test-account.txt, gitignored): signup, list, import local book with photo upload, autosave + reload, editor upload, logged-out /b/:shareId view, delete book. Test books deleted; 3 test photos remain in Storage until the new "users read own photos" policy is run (storage delete needs a select policy). User should delete the test user afterwards.
- Photo pan/zoom inside frames (branch claude/project-thread-q9a9nt): optional `page.crops[i] = { x, y, z }` next to `page.photos[i]` (x/y like object-position 0–100, z zoom 1–4). Missing = centred. Drag / pinch / wheel / slider in the editor; Slot.jsx renders it everywhere (editor, thumbnails, viewer). Replacing/removing a photo resets its crop.
- Known gaps: removing/replacing a photo in a slot leaves the old file in Storage; password reset emails will not arrive (built-in SMTP).

## Next
- Step 4: Supabase auth/storage replaces IndexedDB; photos move from data URLs to Storage. Vercel deploy (vercel.json has SPA rewrite).
