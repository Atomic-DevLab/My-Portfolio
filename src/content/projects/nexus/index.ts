import type { Project } from "@/lib/types";
import restDemo from "./rest-demo.png";

// Copy migrated from the vanilla site (tag vanilla-v0, js/projects.js).
export const nexus: Project = {
  slug: "nexus",
  fileId: "MA-007",
  title: "Nexus",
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
  cover: {
    src: restDemo,
    alt: "The Nexus REST demo: a Notes Board web page that adds, lists and deletes notes through the server's JSON API",
  },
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
      kind: "text",
      heading: "The result",
      body: [
        "A multithreaded HTTP server that serves static files, handles REST API requests, keeps connections alive, and caches file contents.",
        "More importantly, the project turned networking concepts from abstract theory into practical understanding, strengthening my knowledge of TCP, HTTP, request-response architecture, concurrency, synchronization, and server-side systems through hands-on implementation and testing.",
      ],
    },
  ],
};
