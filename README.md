# Rooms

Download the ZIP, unzip it, and open `nap.html` in a WebGL 2 browser. Use the top-left button to enter the room. Drag to rotate, scroll or pinch to zoom, and select any of the 160 objects.

## Make your own room from a video

The video is a visual reference, not an automatic import. You’ll need Python 3.9+ and a coding assistant that can read images.

1. Film a slow pan of all four walls, then close-ups of desks and shelves. Measure one large object for scale.
2. Save a few clear frames as screenshots. Crop out faces, screens, addresses, and private details. Keep the video and frames outside the repo.
3. Open the project in your coding assistant, attach the frames, and paste this prompt:

   > Recreate my room in this pixel-art style. My desk is ___ cm wide. Sketch the floor plan and list visible objects first. Ask about anything unclear. Update the walls in `nap/scene.js`, models in `src/accessories.cjs`, items in `src/catalog.js`, positions in `nap/layout.js`, and gallery order in `nap/places.js`. Keep the controls working. Use drawn shapes, not my photos.

4. Run `python3 -I nap/build.py` from the project folder. Reopen `nap.html`, compare it with your video, and adjust the layout. Share only the finished `nap.html` after reviewing it.

`create-room.html` exports the existing scene with optional weather. Choosing **Use my area** embeds readable approximate coordinates. Choose **Download without location** for public copies.

Weather: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Font: [Albert Sans](src/OFL.txt).
