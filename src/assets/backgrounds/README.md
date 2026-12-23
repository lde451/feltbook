# Page background felt photos

One seamless square felt photo per background colour in `src/lib/backgrounds.js`,
named by its key: `red`, `green`, `black`, `purewhite`, `white` (cream), `yellow`, `pink`, `sky`, `navy`
(`.webp`, `.jpg` or `.png`, e.g. `red.webp`). A colour without a file keeps the
flat colour + noise look. Each photo is drawn once per page width, so about
1024 × 1024 is enough; compress to WebP/JPEG (~100–300 KB) before adding.
Prompts: project files `backgrounds/gemini-background-prompts.md`.
