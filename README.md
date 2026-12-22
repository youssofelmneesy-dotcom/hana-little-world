
# A Little World for Hana

A static HTML, CSS and JavaScript birthday experience.

No backend, build step, login, database server, or API keys required.

## Run locally

Open Terminal inside this folder and run:

```bash
python3 -m http.server 8000
```

Then open:

http://localhost:8000

## Deploy to Vercel

1. Push the project folder to GitHub.
2. Import the repository into Vercel.
3. Select Other as the framework.
4. Leave the build command empty.
5. Leave the output directory empty.
6. Deploy.

## Photos

The website uses:

- images/1.webp
- images/2.webp
- images/3.webp
- images/4.webp
- images/5.webp
- images/6.webp

Keep the original filenames.

## Music — Audio Only

The music player uses local MP3 files.

Add your legally obtained audio files to the music folder:

- one-day.mp3
- golden-hour.mp3
- a-sky-full-of-stars.mp3
- here-comes-the-sun.mp3

The website does not embed YouTube videos.

If an MP3 file is missing, the player displays an external Spotify search link instead.

Audio playback requires a user interaction.

## Content

Edit content.js to change:

- Birthday messages
- Compliments
- Happiness Jar messages
- Open When letters
- Final birthday letter
- Song titles and artists

The final birthday letter is already included.

## Local Storage

The website uses IndexedDB to save:

- Collected stars
- Opened letters
- Selected music track
- Music preferences

All progress stays in the visitor's browser.

## Privacy

The website includes noindex and nofollow metadata.

These settings do not provide access protection.

The secret room is a playful Easter egg, not a secure password system.

Only publish photos with the person's permission.

