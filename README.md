# kganti9.github.io

Karthik Ganti's engineering portfolio: React, Vite and TypeScript, prerendered to static pages for GitHub Pages.

## Edit content
All copy and figures are in `src/data/content.ts`. To add a project, copy an entry in `projects`; its page, archive row and sitemap entry follow. `featured` picks the two on the homepage.

**Bottom bar and track record:** edit `ticker` and `milestones` in `src/data/content.ts`.

**Replace the resume:** overwrite `public/resumes/karthik-ganti-resume.pdf` and push. Page previews are regenerated on every build. To add a version, put the PDF beside it and add a line to `resumes`; it opens at `/resume?v=<id>`.

## Commands
- `npm install`, then `npm run dev`
- `npm run build` makes resume previews, type-checks, builds and prerenders to `dist/`. It fails if content is empty, contains a TODO or names a missing file.
- `npm test` runs browser checks on `dist/`. It needs Playwright with Chromium.

## Summon form
Set the repository secret `VITE_WEB3FORMS_KEY` to send messages straight to your inbox. Without it, the form opens a filled-in email draft for the visitor to send. Edit the wording and topics in `summon` in `src/data/content.ts`. The key is sent by the visitor's browser, so anyone can find it in the built site. That is how Web3Forms works: the key can only send mail to its owner's inbox, but it can be used for spam.

## Deploy
In Settings, Pages, set the source to GitHub Actions. Every push to `main` deploys.
