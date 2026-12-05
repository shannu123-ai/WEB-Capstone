# GraphMind

GraphMind is a browser-based knowledge workspace for exploring concepts, relationships, uploaded documents, and workspace analytics.

## Features

- **Dashboard** — View workspace totals, a knowledge-network preview, and recent activity.
- **Document Library** — Drag and drop or browse for TXT and PDF files up to 5 MB.
- **Knowledge Graph** — Explore an interactive sample graph and inspect entities and connections.
- **Semantic Search** — Search sample entities and view relevance-ranked results.
- **Query Explorer** — Find paths between two entities in the knowledge graph.
- **Analytics** — Review entity categories and relationship types with Chart.js.
- **Search History** — Repeat previous searches and review their result counts.
- **Local persistence** — Documents and search history are stored in browser `localStorage`.

## Technology

- HTML5 and CSS3
- Vanilla JavaScript
- [Vis Network](https://visjs.github.io/vis-network/docs/network/) for graph visualization
- [Chart.js](https://www.chartjs.org/) for analytics charts
- [Lucide](https://lucide.dev/) for icons
- Google Fonts

## Run Locally

No build step or package installation is required.

1. Open `index.html` directly in a modern browser, or serve the project locally:

   ```powershell
   cd C:\Users\Shannu\OneDrive\Desktop\GraphMind
   python -m http.server 8000
   ```

2. Visit `http://localhost:8000`.

Using a local HTTP server is recommended for consistent browser behavior.

## Project Structure

```text
GraphMind/
├── index.html  # Application markup and page structure
├── style.css   # Responsive layout and visual design
├── script.js   # Interactions, graph data, search, and local storage
└── README.md
```

## Current Prototype Notes

- The knowledge graph contains built-in sample entities and relationships.
- TXT uploads are read as text and stored in the browser. PDF uploads save file metadata; this prototype does not extract PDF text.
- Browser storage is local to the current browser profile and origin.
- Uploaded documents are not sent to a backend or third-party service by this application.
