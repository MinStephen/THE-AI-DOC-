# THE AIDOC — brand intro video

`aidoc-intro.mp4`: 16s, 1920×1080, 30fps. It was made entirely in code, with no editing app.

- `scene.html`: every frame is drawn by `render(t)` using the site palette (#161D27 / #4FE8E2 / #A78BFA) and `avatar.jpg`.
- `audio.js`: synthesizes an original soundtrack synced to the cuts (`node audio.js soundtrack.wav`).
- `render.js`: screenshots each frame with Playwright (`node render.js <framesDir> 30`).
- Encode: `ffmpeg -framerate 30 -i frames/f%04d.png -i soundtrack.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -shortest aidoc-intro.mp4`

## Stephen Wisdom personal brand intro

`stephen-wisdom/stephen-wisdom-intro.mp4`: 20s, 1920×1080, 30fps. It is built from the Stephen Wisdom portfolio site, using its noir/ivory/gold-foil palette, the Instrument Serif/Sans fonts, the SW lock-and-key gate, the hero line, the services list and the concept-commercial posters in `stephen-wisdom/assets/`. It closes on the house creator credit card from the Swap with Bread ad (photo in purple ring, STEPHEN WISDOM, Full Stack Digital Creative, fade to black).
Render: `cd video/stephen-wisdom && node audio.js sw.wav && SCENE=scene.html node ../render.js <framesDir> 30`, then encode with ffmpeg as above.
