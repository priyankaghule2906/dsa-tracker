# DSA Tracker

A personal, GitHub-backed Data Structures & Algorithms tracker.

## Planned features

- Organise problems by topic and pattern (for example, Trees, DFS, BFS, Graphs, and Dynamic Programming).
- Mark problems as complete and track progress.
- Open each problem in a focused workspace with its description, intuition, notes, Java solution, complexity, and traces.
- Add images to notes.
- Add, edit, and delete topics and problems.
- Search and filter the problem list.
- Save changes to this GitHub repository.

## Architecture

- **Frontend:** static web app hosted with GitHub Pages.
- **Backend:** Cloudflare Worker to securely access the GitHub API.
- **Storage:** Markdown problem notes and tracker data in this repository.
- **Security:** the GitHub token will be stored as a Cloudflare Worker secret, never in browser code.

## Project status

Initial repository scaffold. The application and backend will be added in guided steps.

## Setup

Deployment instructions will be added after the frontend and Worker are in place.
