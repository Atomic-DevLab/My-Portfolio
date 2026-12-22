// What the owner does, each backed by a real file (D26). Home shows the
// first three; About shows all four.

export type Capability = {
  id: string;
  title: string;
  body: string;
  /** The file that shows this capability. */
  file: string;
};

export const capabilities: readonly Capability[] = [
  {
    id: "001",
    title: "Brand identity",
    body: "Identity systems with a cyberpunk edge: marks, dossiers and posters that share one visual language.",
    file: "project-talos",
  },
  {
    id: "002",
    title: "Interface engineering",
    body: "Interfaces designed and built in code, with React, Next.js and motion. This site is one of them.",
    file: "the-dossier",
  },
  {
    id: "003",
    title: "Systems programming",
    body: "Low-level software in C++: sockets, threads and the protocols underneath the web.",
    file: "nexus",
  },
  {
    id: "004",
    title: "Motion and interaction",
    body: "Transitions, reveals and intros that give an interface its pace, with reduced motion respected.",
    file: "the-dossier",
  },
];
