<img src="./nexplay-icon-brand.png" width="84" height="84" align="right" alt="Nagic logo">

# Nagic Music Player

Nagic is a music and video player for Windows, web, and mobile. Import your own files, build playlists, and switch between local tracks and online music in one player.

**[Open the web player](https://gamerhoobh1290.github.io/Nagic/play/)** · **[Download Nagic for Windows](https://github.com/Gamerhoobh1290/Nagic/releases/latest)** · [Release history](https://github.com/Gamerhoobh1290/Nagic/releases) · [Nagic for iOS](https://github.com/Gamerhoobh1290/Nagic-IOS)

## Get started on Windows

1. Open the [latest release](https://github.com/Gamerhoobh1290/Nagic/releases/latest) and download the Windows installer ending in `.exe` under **Assets**.
2. Run the installer for Windows x64. The current installer is unsigned, so Windows may show a publisher warning.
3. Open **Library** and choose **Import Songs**, or drag your music files into the window.

The desktop app checks for updates automatically. If you used NexPlay, install Nagic over your existing copy to keep your library, playlists, and settings.

## Explore your music

- **Library and playlists** — Search by song or artist, save favorites, and revisit recently played tracks.
- **Lyrics and bookmarks** — Follow synced lyrics when available and mark a spot to return to later.
- **Video playback** — Watch local videos or open supported online video links. Use picture-in-picture to keep watching while you work.
- **Listening stats and games** — See your most played songs or try Guess the Song with your own collection.

Some online features require extra tools. Desktop track resolution uses [yt-dlp](https://github.com/yt-dlp/yt-dlp), and MP3 conversion also requires [FFmpeg](https://ffmpeg.org/).

## Run from source

With Git, Node.js, and npm installed, run the following commands.

```sh
git clone https://github.com/Gamerhoobh1290/Nagic.git
cd Nagic
npm ci
npm start
```

For the web version, run `npm run build:web-site` and serve the generated `output/nexplay-web-site` directory over HTTP or HTTPS. For GitHub Pages, run `npm run build:web-site -- --pages` and publish the contents of that directory under `play/` on the `gh-pages` branch.

[Report a bug or suggest a feature](https://github.com/Gamerhoobh1290/Nagic/issues)
