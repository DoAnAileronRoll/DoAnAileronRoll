# Building this profile

Everything you see on the profile is generated. Don't hand-edit `README.md` or `assets/`.

- `npm install` then `npm run build`: regenerates `assets/*.svg` (dark + light copies) and `README.md` from the data at the top of `scripts/build.mjs`.
- `npm run preview`: writes `preview-dark.html` / `preview-light.html` (README rendered by GitHub's markdown API inside a mock profile; needs `gh`). Serve the folder locally to view them.

Sources:
- `fonts/`: League Gothic, Michroma, Share Tech Mono (SIL Open Font License 1.1, via Fontsource). Subset per build and embedded in the SVGs.
- `shots/feed-*.jpg`: 640x400 screenshots of public sites only. Private apps (Terebithia) get a drawn schematic instead.
- `shots/hero/`: 15 grayscale 576x324 frames of the portfolio title reel at 6 fps (t = 19.0s to 21.5s), e.g.
  `ffmpeg -ss 19 -t 2.5 -i title.mp4 -vf "fps=6,format=gray,scale=576:324" -q:v 7 shots/hero/f%02d.jpg`

GitHub shows README images through its image proxy with no JavaScript, so the SVGs use only CSS and SMIL animation.
