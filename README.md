# Winamp Music Caster

This is a small WIP Next.js based web app I created to leverage the [Google Cast SDK](https://developers.google.com/cast/docs/overview) to allow playing of local music over cast supported devices while maintaining Winamp song data such as ratings.

Currently, casting individual songs and organizing by rating is functional but I've been too preoccupied to implement some basic features such as autoplay of the next song.
Also, the Cast SDK is limited to Chromium-based browsers.

## How To Use

1. Export your Winamp Library XML data to the `data/` directory as `music_db.xml`  by clicking the 'Library' button under your Winamp libraries
2. Create a symbolic link to your music directory in `public/` (You will likely also need to modify `SongLoader.ts` as the paths are hard-coded right now)
3. Install dependencies using `npm i`
4. Run with `npm run dev`
5. Access in your browser at `http://localhost:4050`!

If this is something that interests you, feel free to make some pull requests!
