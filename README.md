# Parhai

A working prototype of an exam-preparation platform for Cambridge O Level, IGCSE, AS and A Level students.

## Run it

```powershell
npm install
```

```powershell
npm run dev
```

Then open http://localhost:5300. On the welcome screen, choose **Explore with a sample student** for a filled-in account, or set up a new one.

| Command | What it does |
| --- | --- |
| `npm run check` | Type check, tests and production build |
| `npm run papers` | Regenerates the sample PDFs in `public/papers/` (uses Microsoft Edge) |
| `npm run preview` | Serves the production build on port 5301 |

## Host it

It is a static site, so no server or environment variables are needed.

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Publish folder | `dist` |
| Node version | 24 |

Netlify, Vercel and Cloudflare Pages pick these up from the files in this repository. The app expects to sit at the root of its domain, so GitHub Pages under `/repository-name/` would need a base path set first.

## Presenting it

A five-minute route:

1. **Home**: today's plan, what to continue, and where marks are being lost.
2. **AI Tutor**: ask "When should I use the sine rule and when the cosine rule?"
3. **Past Papers**: open 4024/22, then its marking scheme, then download the PDF.
4. **Paper Checker**: use the sample script and open Question 5 in the report.
5. **Practice weak areas** from the report, submit an answer, and show **My Progress**.

## What is real and what is simulated

| Area | In this prototype |
| --- | --- |
| Accounts | None. Everything is stored in the browser. |
| AI Tutor | Prepared lessons, matched to the question. It says when it has no answer. |
| Paper Checker | Files are validated and previewed on your device, but never marked or sent anywhere. The report is a sample assessment of a sample script, and does not change progress. |
| Practice marking | Rule and keyword checks on the original questions, with optional self-marking. |
| Past papers | Original sample papers, clearly marked as not Cambridge documents. Other library entries are an index only, with no download. |
| Exam dates | Sample dates. |
| Progress | The sample student's history is made up; a new student's record comes only from their own practice. |

Parhai is not affiliated with or endorsed by Cambridge.

## Where a real backend goes

```
src/
  pages/        screens
  components/   ui (design system), shell (navigation), academic (papers, marking, charts)
  services/     tutor, checker, marking, insights: replace these with API calls
  data/         sample subjects, syllabus, questions, papers, resources
  store/        app state; all writes go through actions.ts
  types/        shared data shapes
```

The tutor and checker services are the places to connect a model. Replace `store/store.ts` persistence with a database and sign-in. Publishing real past papers needs permission from the rights holder.
