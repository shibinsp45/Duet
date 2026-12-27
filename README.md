![Duet cover art featuring a studio microphone and peach and lavender sound waves](dist/cover.webp)

# Duet — Extract what you need

**[Open Duet](https://duet-vocal-studio-sp45.majoroatmeal128.chatgpt.site/) · [Run locally](#run-locally) · [Test notes](TESTS.md)**

## About Duet

Duet is a free vocal remover and karaoke maker that runs in your browser. Turn a song into a backing track for rehearsal, isolate a vocal to study a phrase, or mute the drums to play along. You can start without an account, and your audio stays on your device.

Duet starts with two tracks, **Vocals** and **Music**. Quick separation uses stereo position and frequency to estimate the vocal. For more control, the optional Demucs model separates vocals, drums, bass and other instruments. Guitar, piano and remaining sounds share the **Other** track.

## Make a karaoke track

1. Choose an MP3, M4A, WAV or FLAC file, or try the included sample.
2. Mute **Vocals** to hear the backing track. If you still hear too much of the singer, try **Improve vocal separation with AI**.
3. Trim the section you want, adjust the levels and compare the result with the original.
4. Choose **Karaoke (music only)** and save. You can also export a single track or your edited mix.

| Format | Audio settings | Best for |
| --- | --- | --- |
| WAV | 32-bit float, 44.1 kHz stereo | Further editing without additional compression |
| MP3 | 320 kbps, 44.1 kHz stereo | Smaller files for sharing and practice |

## Run locally

Clone the repository or extract the downloaded ZIP. With Python 3.9 or newer installed, run the following from the project folder.

```sh
python3 start.py
```

On Windows, double-click `Start-Windows.cmd`. The launcher opens a local address in your browser. Keep the terminal open while you work. Opening `index.html` directly prevents the audio workers from loading.

For static hosting, serve the contents of `dist/` over HTTPS with support for JavaScript modules and `application/wasm`. No build step is required.

## Limits and privacy

- Files can be up to 10 minutes long and 120 MB. Codec support and available memory vary by browser and device.
- Quick mode works best with centered stereo vocals. Instruments and voices may bleed into each other, especially in mono recordings. Duet groups singers together.
- The local copy supports Quick mode offline. AI separation downloads the Demucs 1.0.0 package from npm (about 98 MB) and runs it on your device. A desktop browser is recommended for longer tracks.
- Save your work before closing the tab. Duet keeps no cloud copy of your audio.

## Technology and credits

Duet uses the Web Audio API, Web Workers and WebAssembly. [Demucs](dist/Demucs.txt) and [ONNX Runtime Web](dist/ORT.txt) handle AI separation. [lamejs](https://www.npmjs.com/package/lamejs) encodes MP3 files under the [LGPL](dist/LGPL.txt).

The Demucs model weights are for personal and research use only. Use audio you own or have permission to edit.
