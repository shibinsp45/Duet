# Duet — Extract what you need

[Open the live app](https://duet-vocal-studio-sp45.majoroatmeal128.chatgpt.site/)

## Run the source copy

Extract the entire ZIP. With Python 3.9 or newer installed, double-click Start-Windows.cmd on Windows, or run `python3 start.py` from this folder on macOS or Linux. The launcher opens a local address in your browser. Keep the terminal open until you finish downloading your edits. Opening index.html by itself will prevent the audio workers from loading.

For static hosting, serve the contents of dist over HTTPS. The server must support JavaScript modules and application/wasm. No installation or build step is needed on the server.

## Edit a song

1. Upload audio from Files or choose Try a sample. This sample contains three synthetic voices, percussion and test tones.
2. Start with Vocals and Music. Play, seek, solo or mute a track and adjust its volume. Set start and end in seconds.
3. For more isolation, use Improve vocal separation with AI. For a four-track mixer, choose Separate instruments below the export controls. Other includes instruments such as guitar and piano. The app does not identify individual singers.
4. Choose Karaoke for the backing track, a single track for its volume-adjusted audio, or Edited mix to include solo and mute settings. Save your result before closing the page.
5. WAV preserves the processed 44.1 kHz stereo signal in 32-bit float. MP3 uses lossy 320 kbps encoding. Neither restores source detail lost during separation or sample-rate conversion.

## Limits and privacy

The app accepts up to 10 minutes and 120 MB. Codec support and available memory depend on your browser and device. Quick mode works best for centered stereo vocals. Mono and overlapping sounds may bleed through. For demanding AI jobs use a desktop browser and keep the tab active.

Audio is processed in your browser. Quick mode works from this local copy without internet. AI processing requires fetching the Demucs 1.0.0 package (about 98 MB) from the npm registry. Browser caching may vary. The model is not included in this archive. Demucs weights are for personal and research use only. Use material you have permission to edit.

## Files

- dist/index.html, responsive.css and app.js provide the interface, splash, playback and editing.
- dist/engine.js and split.js perform separation. Demucs, ONNX Runtime Web and lamejs components and their notices are in dist.
- dist/encode.js creates WAV and MP3 downloads.
- TESTS.md documents the checks and remaining limits.
