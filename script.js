
/* =========================================================
   GRAPHMIND — FRONTEND APPLICATION
   HTML + CSS + JavaScript + LocalStorage
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  // ---------------------------------------------------------
  // 1. DOM HELPERS AND STORAGE
  // ---------------------------------------------------------

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);

  const STORAGE = {
    documents: "graphmind_documents_v1",
    history: "graphmind_history_v1"
  };

  function readStorage(key, fallback = []) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      showToast("Browser storage is full or unavailable.", "error");
      return false;
    }
  }

  function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function formatDate(value) {
    return new Date(value).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short"
    });
  }

  function formatSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function refreshIcons() {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  // ---------------------------------------------------------
  // 2. TOAST NOTIFICATIONS
  // ---------------------------------------------------------

  function showToast(message, type = "success") {
    const container = $("#toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  // ---------------------------------------------------------
  // 3. SAMPLE KNOWLEDGE GRAPH
  // ---------------------------------------------------------

  const entities = [
    {
      id: "ai",
      label: "Artificial Intelligence",
      category: "concept",
      description: "The field of creating computer systems capable of performing tasks that typically require human intelligence.",
      aliases: ["AI", "intelligent systems"]
    },
    {
      id: "ml",
      label: "Machine Learning",
      category: "concept",
      description: "A branch of AI that enables systems to learn patterns from data.",
      aliases: ["ML", "machine learning algorithms"]
    },
    {
      id: "dl",
      label: "Deep Learning",
      category: "concept",
      description: "A machine learning approach that uses multiple layers of neural networks.",
      aliases: ["deep neural learning"]
    },
    {
      id: "nn",
      label: "Neural Networks",
      category: "concept",
      description: "Computational models inspired by interconnected neurons.",
      aliases: ["artificial neural networks", "ANN"]
    },
    {
      id: "python",
      label: "Python",
      category: "technology",
      description: "A programming language widely used in AI, automation and data science.",
      aliases: ["python programming"]
    },
    {
      id: "ds",
      label: "Data Science",
      category: "concept",
      description: "The discipline of extracting useful insights from structured and unstructured data.",
      aliases: ["data analysis"]
    },
    {
      id: "nlp",
      label: "Natural Language Processing",
      category: "concept",
      description: "A field of AI focused on understanding and processing human language.",
      aliases: ["NLP", "language processing"]
    },
    {
      id: "cv",
      label: "Computer Vision",
      category: "concept",
      description: "A field of AI that enables computers to interpret visual information.",
      aliases: ["image recognition", "visual AI"]
    },
    {
      id: "tf",
      label: "TensorFlow",
      category: "technology",
      description: "A machine learning framework used to build and train models.",
      aliases: ["tensorflow framework"]
    },
    {
      id: "papers",
      label: "Research Papers",
      category: "document",
      description: "Academic publications that communicate scientific findings and research.",
      aliases: ["research articles", "academic papers"]
    },
    {
      id: "algo",
      label: "Algorithms",
      category: "concept",
      description: "Step-by-step procedures for solving computational problems.",
      aliases: ["computational algorithms"]
    },
    {
      id: "bigdata",
      label: "Big Data",
      category: "concept",
      description: "Large and complex datasets that require specialized processing methods.",
      aliases: ["large datasets", "big data analytics"]
    }
  ];

  const relationships = [
    { from: "ai", to: "ml", label: "includes" },
    { from: "ml", to: "dl", label: "includes" },
    { from: "dl", to: "nn", label: "uses" },
    { from: "python", to: "ml", label: "supports" },
    { from: "python", to: "ds", label: "used in" },
    { from: "ds", to: "bigdata", label: "analyzes" },
    { from: "ai", to: "nlp", label: "includes" },
    { from: "ai", to: "cv", label: "includes" },
    { from: "tf", to: "dl", label: "supports" },
    { from: "papers", to: "ai", label: "documents" },
    { from: "algo", to: "ml", label: "powers" },
    { from: "nlp", to: "python", label: "implemented with" },
    { from: "cv", to: "dl", label: "uses" }
  ];

  // ---------------------------------------------------------
  // 4. APPLICATION STATE
  // ---------------------------------------------------------

  let documents = readStorage(STORAGE.documents);
  let history = readStorage(STORAGE.history);
  let dashboardNetwork = null;
  let knowledgeNetwork = null;
  let entityChart = null;
  let relationshipChart = null;

  // ---------------------------------------------------------
  // 5. NAVIGATION
  // ---------------------------------------------------------

  const pageTitles = {
    dashboard: "Dashboard",
    documents: "Documents",
    "knowledge-graph": "Knowledge Graph",
    "semantic-search": "Semantic Search",
    "query-explorer": "Query Explorer",
    analytics: "Analytics",
    history: "Search History"
  };

  function showPage(pageName) {
    const page = $(`#page-${pageName}`);
    if (!page) return;

    $$(".page").forEach((item) => item.classList.remove("active"));

    page.classList.add("active");

    $$(".nav-link").forEach((link) => {
      link.classList.toggle(
        "active",
        link.dataset.page === pageName
      );
    });

    const title = $("#page-title");
    if (title) title.textContent = pageTitles[pageName] || "GraphMind";

    if (pageName === "knowledge-graph") {
      setTimeout(() => {
        initializeKnowledgeGraph();
        knowledgeNetwork?.fit({ animation: true });
      }, 100);
    }

    if (pageName === "analytics") {
      setTimeout(initializeAnalytics, 100);
    }

    refreshIcons();
  }

  $$(".nav-link[data-page]").forEach((link) => {
    link.addEventListener("click", () => {
      showPage(link.dataset.page);
    });
  });

  // ---------------------------------------------------------
  // 6. KNOWLEDGE GRAPH VISUALIZATION
  // ---------------------------------------------------------

  function graphNodeColor(category) {
    const colors = {
      concept: "#b68aff",
      technology: "#4ade80",
      document: "#60a5fa"
    };

    return colors[category] || "#f472b6";
  }

  function createNetwork(container, preview = false) {
    if (!container) return null;

    if (!window.vis || !window.vis.Network) {
      container.innerHTML =
        '<p class="empty-state">Graph visualization library could not be loaded. Check your internet connection and refresh the page.</p>';
      return null;
    }

    const nodes = new window.vis.DataSet(
      entities.map((entity) => ({
        id: entity.id,
        label: entity.label,
        title: entity.description,
        color: {
          background: graphNodeColor(entity.category),
          border: graphNodeColor(entity.category),
          highlight: {
            background: "#f472b6",
            border: "#ffffff"
          }
        },
        font: {
          color: "#f5f3ff",
          size: preview ? 12 : 15,
          face: "Inter"
        },
        shape: "dot",
        size: preview ? 17 : 23,
        borderWidth: 2
      }))
    );

    const edges = new window.vis.DataSet(
      relationships.map((relationship, index) => ({
        id: index + 1,
        from: relationship.from,
        to: relationship.to,
        label: relationship.label,
        color: {
          color: "#62577a",
          highlight: "#f472b6"
        },
        font: {
          color: "#a9a0bb",
          size: 10,
          align: "middle",
          background: "#11101a"
        },
        arrows: {
          to: {
            enabled: true,
            scaleFactor: 0.55
          }
        },
        smooth: {
          type: "continuous"
        }
      }))
    );

    const network = new window.vis.Network(
      container,
      { nodes, edges },
      {
        autoResize: true,
        interaction: {
          hover: true,
          navigationButtons: !preview,
          keyboard: true,
          multiselect: true
        },
        physics: {
          enabled: true,
          stabilization: {
            iterations: 180
          },
          barnesHut: {
            gravitationalConstant: -4500,
            centralGravity: 0.25,
            springLength: preview ? 115 : 175,
            springConstant: 0.035,
            damping: 0.12
          }
        },
        nodes: {
          shadow: {
            enabled: true,
            color: "rgba(0,0,0,0.35)",
            size: 10
          }
        },
        edges: {
          width: 1.5
        }
      }
    );

    if (!preview) {
      network.on("click", (event) => {
        if (event.nodes.length > 0) {
          showEntityDetails(event.nodes[0]);
        }
      });
    }

    network.once("stabilizationIterationsDone", () => {
      network.fit({ animation: true });
    });

    return network;
  }

  function initializeDashboardGraph() {
    const container = $("#dashboard-graph-preview");
    if (!container || dashboardNetwork) return;

    dashboardNetwork = createNetwork(container, true);
  }

  function initializeKnowledgeGraph() {
    const container = $("#knowledge-network");
    if (!container || knowledgeNetwork) return;

    knowledgeNetwork = createNetwork(container, false);
  }

  function showEntityDetails(entityId) {
    const entity = entities.find((item) => item.id === entityId);
    const panel = $("#entity-details");

    if (!entity || !panel) return;

    const connected = relationships
      .filter((item) => item.from === entityId || item.to === entityId)
      .map((item) => {
        const otherId = item.from === entityId ? item.to : item.from;
        const other = entities.find((entry) => entry.id === otherId);

        return {
          name: other?.label || otherId,
          relation: item.from === entityId
            ? item.label
            : `connected by ${item.label}`
        };
      });

    panel.innerHTML = `
      <div class="entity-detail-content">
        <span class="tag">${escapeHTML(entity.category)}</span>
        <h3>${escapeHTML(entity.label)}</h3>
        <p>${escapeHTML(entity.description)}</p>
        <h4>Connected entities (${connected.length})</h4>
        ${
          connected.length
            ? connected.map((item) => `
              <div class="activity-item">
                <span>${escapeHTML(item.name)}</span>
                <span class="tag">${escapeHTML(item.relation)}</span>
              </div>
            `).join("")
            : "<p>No connections found.</p>"
        }
      </div>
    `;
  }

  function resetGraph() {
    if (knowledgeNetwork) {
      knowledgeNetwork.unselectAll();
      knowledgeNetwork.fit({ animation: true });
    }

    const search = $("#graph-search");
    if (search) search.value = "";

    const details = $("#entity-details");
    if (details) {
      details.innerHTML =
        '<p class="empty-state">Select a node to explore its details and connections.</p>';
    }
  }

  $("#reset-graph")?.addEventListener("click", resetGraph);

  $("#show-all-graph")?.addEventListener("click", () => {
    resetGraph();
    showToast("All graph entities are displayed.");
  });

  $("#graph-search")?.addEventListener("input", (event) => {
    const query = event.target.value.trim().toLowerCase();
    if (!query || !knowledgeNetwork) return;

    const match = entities.find((entity) =>
      entity.label.toLowerCase().includes(query) ||
      entity.aliases.some((alias) => alias.toLowerCase().includes(query))
    );

    if (match) {
      knowledgeNetwork.selectNodes([match.id]);
      knowledgeNetwork.focus(match.id, {
        scale: 1.25,
        animation: true
      });
      showEntityDetails(match.id);
    }
  });

  // ---------------------------------------------------------
  // 7. SEMANTIC SEARCH DEMO
  // ---------------------------------------------------------

  function calculateRelevance(entity, query) {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);

    const searchableText = [
      entity.label,
      entity.description,
      ...entity.aliases
    ].join(" ").toLowerCase();

    let score = 0;

    terms.forEach((term) => {
      if (entity.label.toLowerCase() === term) score += 10;
      else if (entity.label.toLowerCase().includes(term)) score += 6;
      else if (entity.aliases.some((alias) => alias.toLowerCase().includes(term))) score += 5;
      else if (searchableText.includes(term)) score += 2;
    });

    return score;
  }

  function performSearch(query) {
    query = query.trim();

    if (!query) {
      showToast("Please enter a search query.", "error");
      return;
    }

    const results = entities
      .map((entity) => ({
        entity,
        score: calculateRelevance(entity, query)
      }))
      .filter((result) => result.score > 0)
      .sort((a, b) => b.score - a.score);

    renderSearchResults(results, query);
    addHistory(query, results.length);

    const searchCount = $("#total-searches");
    if (searchCount) {
      searchCount.textContent = history.length;
    }

    addActivity(`Searched for "${query}"`);
  }

  function renderSearchResults(results, query) {
    const container = $("#search-results");
    if (!container) return;

    if (results.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No matching entities found</h3>
          <p>Try searching for Artificial Intelligence, Python, Machine Learning or Data Science.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <p class="search-summary">
        ${results.length} matching entities for
        "<strong>${escapeHTML(query)}</strong>"
      </p>

      ${results.map(({ entity, score }) => `
        <article class="result-card">
          <div class="result-meta">
            <span class="tag">${escapeHTML(entity.category)}</span>
            <span class="tag">Relevance: ${score}</span>
          </div>
          <h3>${escapeHTML(entity.label)}</h3>
          <p>${escapeHTML(entity.description)}</p>
          <button class="secondary-button" data-open-entity="${escapeHTML(entity.id)}">
            Explore in graph
          </button>
        </article>
      `).join("")}

      <p class="search-summary">
        Demo note: results use browser-side keyword, alias and description matching.
        This prototype does not use an external AI or embedding model.
      </p>
    `;

    refreshIcons();
  }

  function runSearchFromInput(inputSelector) {
    const input = $(inputSelector);
    if (!input) return;

    performSearch(input.value);
  }

  $("#semantic-search-button")?.addEventListener("click", () => {
    runSearchFromInput("#semantic-search-input");
  });

  $("#semantic-search-input")?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      performSearch(event.target.value);
    }
  });

  $$(".suggestion-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const input = $("#semantic-search-input");
      if (!input) return;

      input.value = chip.textContent.trim();
      performSearch(input.value);
    });
  });

  $("#dashboard-search-button")?.addEventListener("click", () => {
    const input = $("#dashboard-search-input");
    const query = input?.value.trim();

    if (!query) {
      showToast("Enter something to search.", "error");
      return;
    }

    showPage("semantic-search");

    const searchInput = $("#semantic-search-input");
    if (searchInput) searchInput.value = query;

    performSearch(query);
  });

  $("#dashboard-search-input")?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      $("#dashboard-search-button")?.click();
    }
  });

  // ---------------------------------------------------------
  // 8. QUERY EXPLORER — BREADTH-FIRST SEARCH
  // ---------------------------------------------------------

  function populateEntityOptions() {
    const datalist = $("#entity-options");
    if (!datalist) return;

    datalist.innerHTML = entities.map((entity) => `
      <option value="${escapeHTML(entity.label)}"></option>
    `).join("");
  }

  function findEntityByName(name) {
    const normalized = name.trim().toLowerCase();

    return entities.find((entity) =>
      entity.label.toLowerCase() === normalized ||
      entity.aliases.some((alias) => alias.toLowerCase() === normalized)
    );
  }

  function findPath(startId, targetId) {
    const queue = [[startId]];
    const visited = new Set([startId]);

    while (queue.length > 0) {
      const path = queue.shift();
      const current = path[path.length - 1];

      if (current === targetId) return path;

      const neighbors = relationships
        .filter((edge) => edge.from === current || edge.to === current)
        .map((edge) => edge.from === current ? edge.to : edge.from);

      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push([...path, neighbor]);
        }
      }
    }

    return null;
  }

  $("#find-connection")?.addEventListener("click", () => {
    const startName = $("#source-entity")?.value || "";
    const targetName = $("#target-entity")?.value || "";
    const output = $("#connection-results");

    if (!output) return;

    const start = findEntityByName(startName);
    const target = findEntityByName(targetName);

    if (!start || !target) {
      output.innerHTML = `
        <div class="empty-state">
          Enter two valid entity names from the sample knowledge graph.
        </div>
      `;
      return;
    }

    const path = findPath(start.id, target.id);

    if (!path) {
      output.innerHTML = `
        <div class="empty-state">
          No connection was found between these entities.
        </div>
      `;
      return;
    }

    const pathEntities = path.map((id) =>
      entities.find((entity) => entity.id === id)
    );

    output.innerHTML = `
      <div class="result-card">
        <h3>Connection found</h3>
        <p>${path.length - 1} relationship step(s) between the entities.</p>
        <div class="connection-path">
          ${pathEntities.map((entity, index) => `
            ${index > 0 ? '<span class="path-arrow">→</span>' : ""}
            <span class="path-node">${escapeHTML(entity.label)}</span>
          `).join("")}
        </div>
      </div>
    `;
  });

  // ---------------------------------------------------------
  // 9. DOCUMENT UPLOAD AND MANAGEMENT
  // ---------------------------------------------------------

  const uploadZone = $("#upload-zone");
  const fileInput = $("#file-input");

  uploadZone?.addEventListener("click", (event) => {
    if (event.target !== fileInput) {
      fileInput?.click();
    }
  });

  uploadZone?.addEventListener("dragover", (event) => {
    event.preventDefault();
    uploadZone.classList.add("drag-over");
  });

  uploadZone?.addEventListener("dragleave", () => {
    uploadZone.classList.remove("drag-over");
  });

  uploadZone?.addEventListener("drop", (event) => {
    event.preventDefault();
    uploadZone.classList.remove("drag-over");
    handleFiles(event.dataTransfer.files);
  });

  fileInput?.addEventListener("change", (event) => {
    handleFiles(event.target.files);
    event.target.value = "";
  });

  function handleFiles(fileList) {
    const files = Array.from(fileList || []);

    if (!files.length) return;

    files.forEach((file) => {
      const extension = file.name.split(".").pop().toLowerCase();

      if (!["txt", "pdf"].includes(extension)) {
        showToast(`${file.name}: only PDF and TXT files are supported.`, "error");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        showToast(`${file.name}: maximum file size is 5 MB.`, "error");
        return;
      }

      const isText = extension === "txt";

      const saveDocument = (content = "") => {
        const documentItem = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          type: extension.toUpperCase(),
          size: file.size,
          uploadedAt: new Date().toISOString(),
          content
        };

        documents.unshift(documentItem);

        if (writeStorage(STORAGE.documents, documents)) {
          renderDocuments();
          updateDashboardStats();
          addActivity(`Uploaded ${file.name}`);
          showToast(`${file.name} uploaded successfully.`);
        } else {
          documents.shift();
        }
      };

      if (isText) {
        const reader = new FileReader();

        reader.onload = () => {
          saveDocument(String(reader.result || "").slice(0, 20000));
        };

        reader.onerror = () => {
          showToast(`Could not read ${file.name}.`, "error");
        };

        reader.readAsText(file);
      } else {
        // PDF metadata is saved in this frontend prototype.
        // Full PDF text extraction requires a PDF parsing library.
        saveDocument("");
      }
    });
  }

  function renderDocuments() {
    const container = $("#document-list");
    if (!container) return;

    const filter = $("#document-filter")?.value || "all";

    const filtered = documents.filter((documentItem) =>
      filter === "all" || documentItem.type.toLowerCase() === filter
    );

    if (!filtered.length) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No documents found</h3>
          <p>Upload a PDF or TXT file to get started.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map((documentItem) => `
      <article class="document-item">
        <div class="document-icon">
          <i data-lucide="file-text"></i>
        </div>
        <div class="document-info">
          <h3>${escapeHTML(documentItem.name)}</h3>
          <p>
            ${escapeHTML(documentItem.type)} ·
            ${formatSize(documentItem.size)} ·
            ${formatDate(documentItem.uploadedAt)}
          </p>
        </div>
        <div class="document-actions">
          <button class="secondary-button"
            data-preview-document="${escapeHTML(documentItem.id)}">
            Preview
          </button>
          <button class="secondary-button"
            data-remove-document="${escapeHTML(documentItem.id)}">
            Remove
          </button>
        </div>
      </article>
    `).join("");

    refreshIcons();
  }

  $("#document-filter")?.addEventListener("change", renderDocuments);

  // ---------------------------------------------------------
  // 10. DOCUMENT PREVIEW MODAL
  // ---------------------------------------------------------

  function openModal(title, content) {
    const modal = $("#preview-modal");
    if (!modal) return;

    const titleElement = $("#preview-title");
    const contentElement = $("#preview-content");

    if (titleElement) titleElement.textContent = title;
    if (contentElement) contentElement.textContent = content;

    modal.classList.add("show");
  }

  function closeModal() {
    $("#preview-modal")?.classList.remove("show");
  }

  $(".modal-close")?.addEventListener("click", closeModal);

  $("#preview-modal")?.addEventListener("click", (event) => {
    if (event.target.id === "preview-modal") closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });

  // ---------------------------------------------------------
  // 11. SEARCH HISTORY
  // ---------------------------------------------------------

  function addHistory(query, resultCount) {
    history.unshift({
      id: Date.now(),
      query,
      resultCount,
      date: new Date().toISOString()
    });

    history = history.slice(0, 50);
    writeStorage(STORAGE.history, history);

    renderHistory();
    updateDashboardStats();
  }

  function renderHistory() {
    const container = $("#history-list");
    if (!container) return;

    if (!history.length) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No search history yet</h3>
          <p>Your recent searches will appear here.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = history.map((item) => `
      <article class="history-item">
        <div class="history-query">
          <h3>${escapeHTML(item.query)}</h3>
          <p>${formatDate(item.date)}</p>
        </div>
        <span class="tag">${item.resultCount} results</span>
        <button class="secondary-button"
          data-repeat-search="${escapeHTML(item.query)}">
          Search again
        </button>
      </article>
    `).join("");
  }

  // ---------------------------------------------------------
  // 12. DASHBOARD ACTIVITY
  // ---------------------------------------------------------

  let activities = [
    {
      message: "Knowledge graph initialized",
      date: new Date().toISOString()
    },
    {
      message: "Sample entities loaded",
      date: new Date(Date.now() - 60000).toISOString()
    }
  ];

  function addActivity(message) {
    activities.unshift({
      message,
      date: new Date().toISOString()
    });

    activities = activities.slice(0, 8);
    renderActivity();
  }

  function renderActivity() {
    const container = $("#recent-activity");
    if (!container) return;

    container.innerHTML = activities.map((activity) => `
      <div class="activity-item">
        <span class="activity-dot"></span>
        <div>
          <p>${escapeHTML(activity.message)}</p>
          <small>${formatDate(activity.date)}</small>
        </div>
      </div>
    `).join("");
  }

  // ---------------------------------------------------------
  // 13. ANALYTICS — CHART.JS
  // ---------------------------------------------------------

  function initializeAnalytics() {
    if (!window.Chart) return;

    const entityCanvas = $("#entity-chart");
    const relationshipCanvas = $("#relationship-chart");

    if (entityCanvas) {
      entityChart?.destroy();

      const categories = {
        concept: entities.filter((item) => item.category === "concept").length,
        technology: entities.filter((item) => item.category === "technology").length,
        document: entities.filter((item) => item.category === "document").length
      };

      entityChart = new window.Chart(entityCanvas, {
        type: "doughnut",
        data: {
          labels: ["Concepts", "Technologies", "Documents"],
          datasets: [{
            data: Object.values(categories),
            backgroundColor: ["#b68aff", "#4ade80", "#60a5fa"],
            borderColor: "#12111b",
            borderWidth: 4,
            hoverOffset: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: {
                color: "#c9c1d8",
                padding: 18
              }
            }
          }
        }
      });
    }

    if (relationshipCanvas) {
      relationshipChart?.destroy();

      const relationCounts = {};

      relationships.forEach((item) => {
        relationCounts[item.label] = (relationCounts[item.label] || 0) + 1;
      });

      relationshipChart = new window.Chart(relationshipCanvas, {
        type: "bar",
        data: {
          labels: Object.keys(relationCounts),
          datasets: [{
            label: "Relationships",
            data: Object.values(relationCounts),
            backgroundColor: "#b68aff",
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: {
                color: "#c9c1d8"
              }
            }
          },
          scales: {
            x: {
              ticks: { color: "#c9c1d8" },
              grid: { color: "rgba(255,255,255,0.05)" }
            },
            y: {
              beginAtZero: true,
              ticks: {
                color: "#c9c1d8",
                precision: 0
              },
              grid: { color: "rgba(255,255,255,0.05)" }
            }
          }
        }
      });
    }
  }

  // ---------------------------------------------------------
  // 14. DASHBOARD STATISTICS
  // ---------------------------------------------------------

  function updateDashboardStats() {
    const totalDocuments = $("#total-documents");
    const totalEntities = $("#total-entities");
    const totalRelationships = $("#total-relationships");
    const totalSearches = $("#total-searches");

    if (totalDocuments) totalDocuments.textContent = documents.length;
    if (totalEntities) totalEntities.textContent = entities.length;
    if (totalRelationships) totalRelationships.textContent = relationships.length;
    if (totalSearches) totalSearches.textContent = history.length;
  }

  // ---------------------------------------------------------
  // 15. QUICK ACTION BUTTONS
  // ---------------------------------------------------------

  $$("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.action;

      const destinations = {
        "view-graph": "knowledge-graph",
        upload: "documents",
        search: "semantic-search",
        explore: "query-explorer"
      };

      if (destinations[action]) {
        showPage(destinations[action]);

        if (action === "upload") {
          setTimeout(() => fileInput?.click(), 150);
        }
      }
    });
  });

  // ---------------------------------------------------------
  // 16. DYNAMIC BUTTON ACTIONS
  // ---------------------------------------------------------

  document.addEventListener("click", (event) => {
    const previewButton = event.target.closest("[data-preview-document]");
    const removeButton = event.target.closest("[data-remove-document]");
    const repeatButton = event.target.closest("[data-repeat-search]");
    const entityButton = event.target.closest("[data-open-entity]");

    if (previewButton) {
      const item = documents.find(
        (documentItem) => documentItem.id === previewButton.dataset.previewDocument
      );

      if (!item) return;

      const previewText = item.type === "TXT"
        ? (item.content || "This text document is empty.")
        : "PDF metadata is available in this frontend demo. Full PDF text extraction has not been enabled.";

      openModal(item.name, previewText);
    }

    if (removeButton) {
      const id = removeButton.dataset.removeDocument;
      const item = documents.find((documentItem) => documentItem.id === id);

      if (!item) return;

      documents = documents.filter((documentItem) => documentItem.id !== id);
      writeStorage(STORAGE.documents, documents);

      renderDocuments();
      updateDashboardStats();
      addActivity(`Removed ${item.name}`);
      showToast("Document removed.");
    }

    if (repeatButton) {
      const query = repeatButton.dataset.repeatSearch;
      showPage("semantic-search");

      const input = $("#semantic-search-input");
      if (input) input.value = query;

      performSearch(query);
    }

    if (entityButton) {
      const id = entityButton.dataset.openEntity;
      showPage("knowledge-graph");

      setTimeout(() => {
        initializeKnowledgeGraph();

        if (knowledgeNetwork) {
          knowledgeNetwork.selectNodes([id]);
          knowledgeNetwork.focus(id, {
            scale: 1.25,
            animation: true
          });
        }

        showEntityDetails(id);
      }, 180);
    }
  });

  // ---------------------------------------------------------
  // 17. INITIALIZE THE APPLICATION
  // ---------------------------------------------------------

  function initializeApp() {
    updateDashboardStats();
    renderDocuments();
    renderHistory();
    renderActivity();
    populateEntityOptions();
    initializeDashboardGraph();
    refreshIcons();

    console.log("GraphMind initialized successfully.");
  }

  initializeApp();

});
