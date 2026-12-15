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

- Step 4 committed as b5cd23a. Deployed by user on Vercel: https://feltbook.vercel.app (env vars set there). Verified live 2026-12-10: deep links, login, create, photo upload, autosave, logged-out share link, cleanup. Test data deleted; user to delete the test auth user.

- Sticker polish (2026-12-10, user-approved look): tree/heart/stocking/mitten/bell stitches are hand-drawn insets; candy cane is a striped hook; gift stitches run along both ribbon edges. Button is `felt: false`, `ownShadow: true`: radial height map lit by an SVG lighting filter (soft, no specular), sharp holes with shaded inner walls, two-layer floor shadow, same-hue warm highlights (glowTone) on the upper-left rim and the lower-right inner wall. Sewn with a flat-colour X thread; item.thread picks its colour in the editor (default white). Iterated many times with the user; do not re-add white highlights, wide glows, or thread shading.

- More stickers (branch claude/project-thread-x4hn4u): 21 felt stickers in EXTRA_STICKERS (Sticker.jsx) with a `group` field: daily (strawberry, cherry, apple, cake, cupcake), nature (cloud, rainbow, moon, sparkle, flower, clover, mushroom), deco (bunting, letter, notes), friends (bear, bunny; original faces, no characters), christmas (gingerbread, wreath, santaHat, mug). stitchOn() gives pale felt tan stitches. Sticker panel now has group chips (STICKER_GROUPS / stickerGroup(); ungrouped = christmas, felt:false = button).

- Templates + one palette (branch claude/project-thread-9cl6sx, PR 4): the user did not like auto-generated themed templates, so templates are now made by the site owner in the editor. Supabase tables `templates` (theme, name, page jsonb = { layout, bg, items }, no photos; readable by anon + authenticated) and `template_admins` (user ids allowed to insert/update/delete; `is_template_admin()` RPC). SQL is at the end of supabase/schema.sql (tested on local Postgres 16 with stubbed auth: admin can write, others/anon only read; reruns cleanly). src/lib/templates.js: pageToTemplate / templateToPage / groupTemplates / useTemplates (cached list + admin flag). Editor 템플릿 tab (first, default): admins see "템플릿으로 저장" (theme name, this page or all pages) and a delete ✕ on each template; everyone picks a theme, then "지금 페이지에 입히기" (keeps photos, confirms if the page has items) or "새 페이지로 추가". Books "+ 새 펠트북 만들기" opens a chooser (blank or a whole theme = all its pages in save order) when templates exist, else creates blank directly. Pages from a template carry `page.template` = theme name. Editor "색 테마" chips removed (user asked): colors.js FELT_COLORS is one 62-colour palette merged from the old themes, near-duplicates (Lab ΔE < ~7) dropped, grouped by colour family.
- User must run the template SQL in Supabase and add their login email to template_admins (snippet in project files templates/templates.sql).

- Felt-art sticker redesign (branch claude/project-thread-lsnx5d): the user found the vector stickers not felt-like enough and gave reference photos (local `스티커레퍼런스/`, not in git: handmade felt ornaments). All 40 felt stickers were redrawn in src/components/feltStickers.jsx with a small sewing kit: `fat()` (soft rounded felt shapes), `Edge` (whip stitches over the edge: a dashed stroke masked to a thin edge band via #feltBand, ends rounded by #flossEdge, needle holes via #feltBandHole), `Run` (floss running stitch with needle holes), `Knots` (French knots), `Stars` (star stitches), `SnowStitch`, `Eyes` (bead eyes), `Blush`, `Piece` (#feltPiece: shaded edge + shadow for layered felt). FeltDefs adds #feltSticker (hand-cut edge wobble, mottled wool, stray fibres, lit like the buttons via FeltSheet: rounded-off cut edge, darker side of the sheet, contact + soft shadow; flat felt-book sheets, the user rejected a stuffed/3D look but wants button-level depth), #feltPiece, #floss, #feltBand(+Wide), #feltBlush; #felt is unchanged for photo frames. Same keys, names, groups and colours (rudolph default became beige like the reference; snowman lost its top hat). Letters keep their fonts/shapes and get the new filter and floss stitches. Buttons untouched.

## Next
- User should delete the test auth user feltbook-test@example.com in Supabase, then .scratch/test-account.txt can go.
- Known: replaced photos stay in Storage; no Google/Kakao login yet.
