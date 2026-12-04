// Copy migrated from the vanilla site (tag vanilla-v0, about.html),
// written by the owner.
export const about = {
  lead: "I'm Muhammad Abdullah, a Computer Science student with an interest in software development, technology, and creative problem-solving.",
  intro:
    "I'm naturally curious about how things work and enjoy exploring ideas by building them. Whether it's understanding complex technical concepts, experimenting with new technologies, or bringing visual ideas to life through code, I find satisfaction in turning curiosity into something tangible.",
  sections: [
    {
      heading: "Web development and UI engineering",
      body: [
        "My current focus is web development, with a growing interest in UI engineering. I enjoy the intersection of design and technology: translating visual concepts into functional interfaces and exploring ways to make digital experiences more distinctive, interactive, and engaging.",
        "I'm particularly drawn to futuristic aesthetics, unconventional layouts, motion, and thoughtful interface design. At the same time, I enjoy exploring different areas of software development and expanding my technical perspective.",
      ],
    },
    {
      heading: "Understanding by building",
      body: [
        "I believe the best way to understand something is to build it. I approach problems by researching, experimenting, breaking them down, and testing different solutions.",
        "I'm not particularly interested in limiting myself to one technology, design style, or area of development. I'd rather keep exploring, developing new skills, and discovering what I can create.",
      ],
    },
    {
      heading: "From concept to implementation",
      body: [
        "I'm continuously developing my programming and engineering skills, working on personal projects, and exploring new ways to combine creativity with technology.",
        "My goal is to become a well-rounded developer who can take an idea from concept to implementation, understanding both the technical foundations and the experience being created.",
      ],
    },
    {
      heading: "Curiosity beyond the screen",
      body: [
        "Outside development, I'm interested in technology, competitive gaming, and learning how complex systems operate. I value curiosity, independent learning, and steady improvement.",
      ],
    },
  ],
  // D26: the facts, tools and log below come from the owner's real projects
  // and this repository, nothing assumed.
  facts: [
    ["Base", "Pakistan"],
    ["Focus", "UI engineering"],
    ["Studying", "Computer Science"],
  ],
  tools: [
    {
      group: "Interface",
      items: ["TypeScript", "React", "Next.js", "Tailwind CSS", "Motion"],
    },
    {
      group: "Systems",
      items: ["C++", "TCP sockets", "Multithreading", "HTTP"],
    },
    {
      group: "Workflow",
      items: ["Git", "Vercel", "Vitest", "AI-assisted development"],
    },
  ],
  log: [
    {
      when: "Now",
      text: "Studying Computer Science and growing into design engineering.",
    },
    {
      when: "2026.11",
      text: "Rebuilt this portfolio as The Dossier, in Next.js with its own frame system.",
    },
    {
      when: "2026",
      text: "Built Nexus, a multithreaded HTTP server in C++, one layer at a time.",
    },
    {
      when: "2026",
      text: "Designed Project Talos: an identity, a dossier, a banner and a poster study.",
    },
  ],
} as const;
