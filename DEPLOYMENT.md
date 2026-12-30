# Deploy Portfolio XP

Use `app` as the Vercel project root if you import its parent folder. The project uses Vite, `npm ci`, `npm run build`, and `dist`. Deploy the source project so Vercel builds the five Node functions in `api/` alongside the desktop. A static upload of `dist` alone omits those functions.

## Set environment variables

Copy the relevant values from your private `.env.local` to the project's environment settings for Preview and Production. Keep that file out of source control. The empty [example](.env.example) lists the names.

| Name | Purpose |
| --- | --- |
| `GROQ_API_KEY` | Enables Bell's AI replies. Local commands and built-in answers work without the key. |
| `GROQ_MODEL` | Optional model override. The default is `openai/gpt-oss-120b`. |
| `RESEND_API_KEY` | Enables the contact form. |
| `CONTACT_TO_EMAIL` | Optional recipient override. Defaults to the portfolio owner's email. |
| `RESEND_FROM` | Use a verified sender for production. The default uses the Resend test sender. |
| `VITE_MUSIC_BASE_URL` | Public HTTPS directory for the MP3 files, for example `https://media.example.com/music`. Leave empty for local files. |

Only the music URL belongs in client configuration. Keep API keys and storage credentials out of all `VITE_` variables. Set provider spending limits and request limits for public chat, contact, search and browsing endpoints before wider sharing.

## Music on Vercel

With local MP3s, the production build removes leading ID3 tags from the deployed copies. It also bundles the first 128 KiB of each song into two versioned files. Boot prepares the first two songs (256 KiB). Opening iPod or the Music tab prepares the rest (about 2.4 MiB for 19 songs). The original tracks in `public/xp/music/` stay intact.

Use `npm run build` and `npm run preview` to test this on localhost. On HTTPS or localhost, `/music-sw.js` serves cached openings to both players and streams the remaining bytes. A request for a cached song starting at zero should fetch the remaining MP3 from byte 131072. Check that playback continues beyond the opening and that seeking still works. The development server, external music storage, Data Saver and browsers without service workers use regular playback.

## Move music to Cloudflare R2

1. Run `npm run media:prepare` with Node 22.18 or newer. This copies the playlist into `r2-upload/` locally. The original files stay in `public/xp/music/`. The staging folder is excluded from Git and Vercel uploads.
2. Use [Cloudflare's R2 upload instructions](https://developers.cloudflare.com/r2/objects/upload-objects/) to upload only tracks cleared for public streaming. Keep the filenames unchanged, use `audio/mpeg`, and connect a public HTTPS media domain. If using a folder such as `music/`, include it in the base URL.
3. Set the [bucket CORS policy](https://developers.cloudflare.com/r2/buckets/cors/) for the actual site origins. The player uses anonymous cross-origin audio. Replace the example origin and add any preview origins you use.

```json
[
  {
    "AllowedOrigins": ["https://your-site.vercel.app"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["Range"],
    "ExposeHeaders": ["Accept-Ranges", "Content-Range", "Content-Length"]
  }
]
```

4. Set `VITE_MUSIC_BASE_URL` before building. In this mode all MP3s are omitted from `dist`. Covers stay local. For a Vercel CLI upload, uncomment the MP3 exclusion in `.vercelignore` so the old files also stay out of the source upload. Keep the exclusion commented if you need local audio in the build.
5. Test playback, seeking, and the visualizer in Media Player and iPod. A byte-range request should return HTTP 206 and the correct CORS origin. To revert, clear the URL, restore local files to the build input and rebuild.

## Verify before launch

Run `npm test`, `npm run lint`, `npm run build`, then `npm run preview`. Verify login, refresh for the faster boot, and choose Restart for the original sequence. The tests use mock services and never send email.

On a Vercel preview, check Bell, contact delivery to your own inbox, and IE6 web search, video search and Lite Reader. Lite Reader supports public IPv4 HTTP and HTTPS pages on standard ports. Pages that require JavaScript may need the live frame or an external browser. Video search depends on YouTube's public results format.

See [Vercel's Node.js runtime documentation](https://vercel.com/docs/functions/runtimes/node-js) for the function entry points.
