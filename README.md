# Rishab Ohri · Engineering & Design

[Live portfolio](https://rishabohri.com/) · [Projects](https://rishabohri.com/#archive) · [Launch films](https://rishabohri.com/#films) · [Résumé](https://rishabohri.com/assets/Rishab-Ohri.pdf)

[![Rishab Ohri portfolio](assets/portfolio.jpg)](https://rishabohri.com/)

My computer engineering work at UT Dallas, from a robot vacuum and Verilog datapaths to native apps for Mac and iPhone. The archive includes interactive demos, design work and launch videos.

## Portfolio Studio

The [private editor](https://rishabohri.com/admin) uses owner-only GitHub sign-in. Changes autosave to named drafts. Select fields in the Publish panel to preview them against the current live content. Only the selected changes go to GitHub. Published files remain publicly accessible through Git history even if later hidden or removed from the page.

A release creates a commit on main. Vercel builds the site and the editor checks production for the selected version. If it takes longer than expected, check Deployments before retrying. History lists content commits since Studio was introduced, including any commits that did not finish deploying. Restoring content creates a new release and keeps other drafts.

## Development

Run `npm ci`, `npm test` and `npm run build`. Serve the generated site with `python3 -m http.server 8000 --directory dist --bind 127.0.0.1`. Production handles authenticated routes. The static preview has no access to the private store.

- `content.json` stores published records. Keep IDs stable when editing.
- `studio/render.js` lays out the site. `site.js`, `archive.js` and `silk.js` provide interactive features.
- `studio/editor.jsx` and `studio/model.js` manage the editor and release selection.
- `api/studio.js` requires production-only STUDIO_CLIENT_ID, STUDIO_CLIENT_SECRET, STUDIO_SESSION (32 random bytes as hex) and a private BLOB_READ_WRITE_TOKEN. Never commit environment files. The GitHub App callback is https://rishabohri.com/api/studio?op=callback.
- The uploader accepts JPEG, PNG, WebP, MP4 and a one-page PDF. Files are limited to 35 MB each. Retaining drafts and media consumes storage.

Inter is distributed under the [SIL Open Font License](assets/Inter-LICENSE.txt).
