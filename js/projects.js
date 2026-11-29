export const projects = [
  {
    id: "multithreaded-http-server",
    category: "software",
    label: "[ SOFTWARE // C++ ]",
    title: "MultiThreaded-HTTP-Server",
    description: "A personal C++ project built to explore computer networking through practical implementation. I wanted to better understand how web servers communicate, how HTTP requests and responses work, and how concurrency enables a server to handle multiple connections. Rather than relying entirely on theoretical explanations, I used this project as an opportunity to experiment with networking concepts, work through implementation challenges, and develop a more practical understanding of how communication happens behind the scenes.",
    caseStudyUrl: "project.html",
    role: "Personal Project",
    year: "2026",
    tools: [
      "C++",
      "TCP socket communication",
      "HTTP request and response handling",
      "Multithreading and concurrency",
      "Client-server architecture"
    ],
    problem: "Web servers and networking concepts often abstract away the underlying mechanics of client-server communication. I wanted to understand how HTTP requests are received, parsed, processed, and served, as well as how concurrency, connection handling, and server-side architecture work beyond the theoretical concepts taught in networking.",
    process: "Developed the server incrementally, using documentation, AI-assisted research, and structured implementation plans to explore each layer of the system. Starting with TCP socket communication, I progressively implemented HTTP request parsing, response construction, static file serving, a thread pool, REST API endpoints, request logging, connection reuse, and a thread-safe file cache. Each phase was designed to build on the previous one, allowing me to study the underlying mechanisms, trade-offs, and behavior of a web server in practice.",
    result: "Built a multithreaded HTTP server capable of serving static files, handling REST API requests, maintaining persistent connections, and caching file contents. More importantly, the project transformed networking concepts from abstract theory into practical understanding — strengthening my knowledge of TCP, HTTP, request-response architecture, concurrency, synchronization, and server-side systems through hands-on implementation and testing.",
    images: [
      {
        src: "Projects%20Screenshot/Multithreaded%20HTTP%20Server.png",
        alt: "Screenshot of the MultiThreaded-HTTP-Server GitHub repository page showing the project description and file structure"
      }
    ]
  }
];
