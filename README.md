# Campus Check-In

Campus Check-In helps college students record moods and stressors, see what recurs across the week, and ask for one manageable next step. Inspired by [Somna on Product Hunt](https://www.producthunt.com/products/somna-2).

## Run locally

Use Node.js 20.9 or newer.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. For real suggestions, enter a Google AI Studio API key as `GEMINI_API_KEY` in `.env.local` and restart the server. Set `GEMINI_MODEL` to a model available to your key. The check-in and history work without an API key.

## App structure

- `/` has a controlled check-in form, an optional suggestion, and stressor counts for the last seven calendar days.
- `/history` lets students view, edit, and delete saved entries. A React Context provider shares state across both routes and persists it in browser storage.
- `POST /api/suggestion` validates the selected mood, stress level, and tags and asks Gemini to choose one action from a curated list. Only those structured fields are used. The user's journal note stays in browser storage.
- Tailwind CSS handles responsive layouts, spacing, and component styling.

## Deploy

Run `npm run build` to verify production compilation. Push the project to a GitHub repository and import it into a host that supports Next.js server routes. Add the environment variables in the host's project settings. Use a separate provider key with an appropriate quota for a public demo. Keep `.env.local` out of Git.


## Live demo walkthrough

1. Open the [live app](https://campus-check-in-sourcecampus-check.vercel.app/) and choose **Okay** for a fictional check-in. Set stress to **4/5**, select **Exams**, and click **Save check-in**.
2. Look for **Exams** under **Weekly patterns**. Click **Get AI suggestion** to see one action selected by Gemini using the mood, stress level, and tags. The optional journal note stays in the browser.
3. Open **My history**, find the sample entry, and click **Edit**. Change the stress level, save, and reload to see the saved change in the same browser.
