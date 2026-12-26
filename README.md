# DSA Tracker

A personal, GitHub-backed Data Structures & Algorithms tracker.

## Stack

- React
- Vite
- Lucide icons

## Run locally

```bash
npm install
npm run dev
```

## Current preview

The first frontend screen includes topic navigation, progress cards, problem search and difficulty filtering, completion toggles, and a problem workspace with Notes, Java solution, and Trace tabs. New topics and problems can be added using inline forms (no modal dialogs).

**Current limitation:** this is a frontend prototype. Changes are held in browser memory and reset on refresh. GitHub-backed persistence and the secure Cloudflare Worker API will be added in later steps.

## Planned architecture

- **Frontend:** static React app hosted with GitHub Pages.
- **Backend:** Cloudflare Worker to securely access the GitHub API.
- **Storage:** tracker metadata and Markdown problem notes in this repository.
- **Security:** the GitHub token will be stored as a Cloudflare Worker secret, never in browser code.
