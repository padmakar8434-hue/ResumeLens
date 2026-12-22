# ResumeLens · AI Résumé Analyzer and Job Match Platform

Run locally with Node.js 24 and npm. From this folder:

```sh
npm install
npm test
npm start
```

Open http://127.0.0.1:3000 and open **Workspace**. Select **Load example**, then **Analyze match**. Upload text-based PDFs (up to 80 pages) DOCX or TXT files, or paste text directly. Files are processed in memory. For scanned PDFs, paste OCR text.

## PostgreSQL and Gemini

For a fresh installation, copy `.env.example` to `.env`. Keep an existing `.env` when updating. To use an existing server, set DATABASE_URL to a PostgreSQL database your user can create tables in. Restart the app. The server creates the reports table and returns a unique report link. Stored reports include matched evidence excerpts and any AI feedback. Anyone with the link can read the report. By default the app starts its own PostgreSQL instance on loopback port 55432 and persists reports under .folio/data. Keep the .folio folder between restarts. DATABASE_URL overrides the local instance.

Set GEMINI_API_KEY in .env and restart the app. Use a free-tier Google AI Studio project with billing disabled. The optional feedback checkbox sends only recognized skill names and whether each appears in the résumé. A failed Gemini request still returns the skill report.

## Score

Every distinct recognized job skill has equal weight. The score is 100 times the number mentioned in the résumé divided by the number recognized in the job description, rounded to an integer. No recognized skills yields an unscored report. The version-one vocabulary and aliases live in match.js. This measures textual overlap, not hiring probability, proficiency, or years of experience. Review excerpts for context, particularly negated mentions.

## Local scope

This single-user app listens on loopback. Add authentication, ownership checks, upload rate limits and a retention policy before exposing private résumés on a public deployment.


## Résumé studio

Home includes a before-and-after bullet example. Sample shows a fictional student résumé. Builder provides six editable sections, a live preview, a local draft, and a print layout for PDF export. Clear draft removes the saved copy from this browser. Check this résumé sends the draft to the matching workspace.

Workspace accepts pasted text, PDF, DOCX, and TXT files. Simplify wording makes reversible phrase substitutions. Select a role profile to score against an example skill set, or provide a job description to override the profile. Download report saves a standalone HTML file.
