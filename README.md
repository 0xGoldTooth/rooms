# Rooms

Download the ZIP, unzip it, and open `nap.html` in a WebGL 2 browser. Use the top-left button to enter the room. Drag to rotate, scroll or pinch to zoom, and select any of the 160 objects.

## Make your own room from a video

The video is a visual reference, not an automatic import. You’ll need Python 3.9+ and a coding assistant that can read images.

I recommend the latest version of GPT Astra for its strong spatial reasoning. It’s especially good at figuring out how furniture and objects fit together across different camera angles.

1. Film a slow pan of all four walls, then close-ups of desks and shelves.
2. Save a few clear frames as screenshots. Crop out faces, screens, addresses, and private details. Keep the video and frames outside the repo.
3. Open the project in your coding assistant, attach the frames, and paste this prompt:

   > Recreate my room in this pixel-art style. Sketch the floor plan and list visible objects first. Ask about anything unclear. Update the walls in `nap/scene.js`, models in `src/accessories.cjs`, items in `src/catalog.js`, positions in `nap/layout.js`, and gallery order in `nap/places.js`. Keep the controls working. Use drawn shapes, not my photos.

4. Run `python3 -I nap/build.py` from the project folder. Reopen `nap.html`, compare it with your video, and adjust the layout. Share only the finished `nap.html` after reviewing it.

`create-room.html` exports the existing scene with optional weather. Choosing **Use my area** embeds readable approximate coordinates. Choose **Download without location** for public copies.

## Render the 28-second demo

[film/](film/) contains the animation, sound effects, MP4 renderer and checks. The original recording is private. The book labels are hand-tracked, not automatic detection.

Use Python 3.9+, Node.js 22.12+, FFmpeg with ffprobe, and Chrome. Outside macOS, set `CHROME` to the browser executable. For your own footage, adjust the two timestamps and crops in `render-short.mjs`, screen masks and book corners in `short-timeline.js`, and shelf layout in `short-stage.js`. The defaults expect portrait 2160×3840 footage at 24 fps with shots at 84 and 107.25 seconds.

```sh
out=$(mktemp -d)
python3 -I film/short-foley.py "$out/effects.wav"
node film/render-short.mjs /path/to/source.mov "$out" "$out/effects.wav" "$out/demo.mp4"
python3 -I film/check-short.py "$out/demo.mp4"
```

Keep the output folder private. It includes unmasked frames and a browser profile. Review `demo.mp4` before sharing.

Weather: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Font: [Albert Sans](src/OFL.txt).
