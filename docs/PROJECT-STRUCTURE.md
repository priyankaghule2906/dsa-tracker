# Project structure

```text
dsa-tracker/
├── index.html                 # GitHub Pages frontend
├── assets/
│   ├── css/
│   └── js/
├── data/
│   ├── tracker.json            # Topics, problem metadata, completion state
│   └── problems/               # One Markdown file per problem
├── images/                     # Images embedded in problem notes
├── worker/
│   ├── src/
│   │   └── index.js            # Cloudflare Worker API
│   └── wrangler.toml
├── docs/
│   └── PROJECT-STRUCTURE.md
├── .gitignore
└── README.md
```

The browser will communicate with the Worker. The Worker will validate requests and read or write repository files using a GitHub token stored as a Worker secret.
