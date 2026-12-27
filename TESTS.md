# Duet verification

## Browser checks

- Checked the upload screen and two-track editor in Chromium at widths 320, 390, 430, 600, 768, 844, 1024 and 1440 CSS pixels. No horizontal overflow was detected.
- Checked the Help & Support dialog at 320 px. Confirmed local audio and free-use notices.
- Loaded MP3, mono M4A, WAV and 48 kHz FLAC with the file picker. A corrupt MP3 showed an error and a subsequent valid upload worked.
- Tested the sample, playback, mute, solo, original preview, start and end fields and reset controls. Verified standalone browser downloads of trimmed karaoke WAV and vocal MP3. A nested test frame created the WAV link but did not report an automatic download event.
- Confirmed Duet branding, the opening tagline and automatic splash dismissal.

## Signal and export checks

- Used a seven-second synthetic test of three speech voices with bass, percussion and additional tones. Demucs returned four finite stereo tracks. Maximum absolute error after adding the four tracks was below 0.000001.
- Decoded all four test tracks in each output format. Checked 320 kbps MP3 and 44.1 kHz float WAV. WAV samples matched the processed test input to the encoder.
- Ran nine quick separation checks combining silence, mono and stereo with different buffer lengths.

## Scope

Screen widths were simulated, not tested on physical iPhones or Android devices. No live singers, full-length concert recordings or subjective listening tests were used. Separation quality varies. File support on individual browsers and memory use on long recordings may differ.
