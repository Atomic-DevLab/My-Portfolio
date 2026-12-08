import { describe, expect, it } from "vitest";
import { buildCutTargets, cutTargetFor } from "./cut-targets";

const targets = buildCutTargets({
  name: "Muhammad Abdullah",
  role: "Design Engineer",
  base: "Pakistan",
  zone: "PKT",
  nav: [
    { href: "/work", label: "Work", world: "Archive" },
    { href: "/about", label: "About", world: "Operator profile" },
    { href: "/contact", label: "Contact", world: "Comms" },
  ],
  projects: [
    {
      slug: "project-talos",
      fileId: "MA-001",
      title: "Project Talos",
      category: "branding",
      year: 2026,
    },
    {
      slug: "nexus",
      fileId: "MA-007",
      title: "Nexus",
      category: "software",
      year: 2026,
    },
  ],
  categories: { branding: "Branding", software: "Software" },
});

describe("buildCutTargets", () => {
  it("numbers the sections as their title plates do", () => {
    expect(targets["/work"]).toMatchObject({
      code: "001",
      kicker: "Archive",
      title: "Work",
      meta: "02 files",
      position: "02 / 04",
    });
    expect(targets["/contact"]).toMatchObject({
      code: "003",
      meta: "Pakistan // PKT",
    });
  });

  it("opens home as the dossier itself", () => {
    expect(targets["/"]).toMatchObject({
      code: "MA-000",
      kicker: "Dossier",
      title: "Muhammad Abdullah",
      position: "01 / 04",
    });
  });

  it("gives each file its ID, category, year and place", () => {
    expect(targets["/work/nexus"]).toMatchObject({
      code: "MA-007",
      kicker: "File",
      title: "Nexus",
      meta: "Software // 2026",
      position: "02 / 02",
    });
  });
});

describe("cutTargetFor", () => {
  it("ignores a trailing slash", () => {
    expect(cutTargetFor("/work/", targets).title).toBe("Work");
  });

  it("says plainly when a path is unknown", () => {
    expect(cutTargetFor("/nope", targets)).toMatchObject({
      code: "404",
      title: "Not found",
      meta: "/nope",
    });
  });
});
