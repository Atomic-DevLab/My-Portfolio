import type { CodeSample, Project } from "@/lib/types";
import object from "./object.webp";

const exchange: CodeSample = {
  file: "exchange.http",
  language: "http",
  code: [
    "GET /api/notes HTTP/1.1",
    "Host: localhost:8080",
    "Connection: keep-alive",
    "",
    "HTTP/1.1 200 OK",
    "Content-Type: application/json",
    "Connection: keep-alive",
    "",
    '[{"id":1,"text":"Served by the worker pool"}]',
  ].join("\n"),
  caption:
    "An illustration of the exchanges Nexus handles: a keep-alive request to its JSON API, and the reply.",
};

// Copy migrated from the vanilla site (tag vanilla-v0, js/projects.js).
// The cover is a code window (D26): the owner removed the old screenshot.
export const nexus: Project = {
  slug: "nexus",
  fileId: "MA-007",
  title: "Nexus",
  kind: "HTTP server in C++",
  object,
  category: "software",
  tags: ["Software", "C++"],
  year: 2026,
  role: "Personal project",
  tools: [
    "C++",
    "TCP sockets",
    "HTTP request and response handling",
    "Multithreading and concurrency",
    "Client-server architecture",
  ],
  summary:
    "A multithreaded HTTP server in C++, built to explore computer networking through practical implementation rather than theory alone.",
  cover: { kind: "code", sample: exchange },
  sections: [
    {
      kind: "text",
      heading: "The problem",
      body: [
        "Web servers and networking concepts often abstract away the underlying mechanics of client-server communication. I wanted to understand how HTTP requests are received, parsed, processed, and served, as well as how concurrency, connection handling, and server-side architecture work beyond the theoretical concepts taught in networking.",
      ],
    },
    {
      kind: "text",
      heading: "How I built it",
      body: [
        "I developed the server incrementally, using documentation, AI-assisted research, and structured implementation plans to explore each layer of the system.",
        "Starting with TCP socket communication, I progressively implemented HTTP request parsing, response construction, static file serving, a thread pool, REST API endpoints, request logging, connection reuse, and a thread-safe file cache. Each phase built on the previous one, so I could study the mechanisms, trade-offs, and behavior of a web server in practice.",
      ],
    },
    {
      kind: "steps",
      heading: "Layer by layer",
      items: [
        "TCP sockets",
        "HTTP request parsing",
        "Response construction",
        "Static file serving",
        "A thread pool",
        "REST API endpoints",
        "Request logging",
        "Connection reuse",
        "A thread-safe file cache",
      ],
    },
    { kind: "code", heading: "One exchange", sample: exchange },
    {
      kind: "text",
      heading: "The result",
      body: [
        "A multithreaded HTTP server that serves static files, handles REST API requests, keeps connections alive, and caches file contents.",
        "More importantly, the project turned networking concepts from abstract theory into practical understanding, strengthening my knowledge of TCP, HTTP, request-response architecture, concurrency, synchronization, and server-side systems through hands-on implementation and testing.",
      ],
    },
  ],
};
