# Replacing the temporary Sunwash rinse

The simulated rinse is a placeholder. Replace these six files in public/lagoon in one change. Keep the names and the player will select the correct orientation, codec and poster. The older light.* assets are unrelated.

| Cut | Silent video | Matching opening frame |
| --- | --- | --- |
| Portrait | sunwash-phone.mp4 and sunwash-phone.webm | sunwash-phone.webp |
| Landscape | sunwash-desktop.mp4 and sunwash-desktop.webm | sunwash-desktop.webp |

Use MP4 with H.264, yuv420p and fast start, and WebM with VP9. Use a short continuous loop with no audio. Keep each phone video below 1,500,000 bytes. Current video sizes are 480 × 800 (about 370 KB) and 960 × 640 (about 850 KB); the posters are smaller (400 and 800 wide, under 90 KB) so they arrive quickly. On a slow line the video waits for the visitor to press Play. Keep the action near the upper middle since the phone banner crops vertically. Review at 360 and 390 px as well as desktop. Export each poster from the first frame. Confirm permission to use the footage commercially and replace the placeholder credit in app/pages/credits.vue with the actual source and licence.

Open design-brief/astra-concepts/sunwash/video.html locally to compare the raw cuts. For the site, run NUXT_PUBLIC_BOOKING_API=1 pnpm build and pnpm preview. Check the home and QR views, reduced motion, pause, rotation and iPhone Safari. A GET with Range bytes=0-1 should return 206 and two bytes. Keep the filename stems so the Node range handler still matches. The site caches media for a week, so bump the media revision in app/utils/sunwash.ts when changing files.
