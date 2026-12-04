import { describe, expect, it } from "vitest";
import { highlight, type Token } from "./highlight";

const kinds = (tokens: Token[]) =>
  tokens.filter((token) => token.text.trim()).map((token) => token.kind);

describe("highlight", () => {
  it("keeps every character of every line", () => {
    const source =
      'export function a(b: number) {\n  return "x" + 1; // done\n}';
    const lines = highlight(source, "ts");
    expect(lines.map((line) => line.map((t) => t.text).join(""))).toEqual(
      source.split("\n"),
    );
  });

  it("marks TypeScript keywords, types, strings, numbers and comments", () => {
    const [line] = highlight('const site: Site = "MA" + 2026; // id', "ts");
    expect(line.find((t) => t.text === "const")?.kind).toBe("keyword");
    expect(line.find((t) => t.text === "Site")?.kind).toBe("type");
    expect(line.find((t) => t.text === '"MA"')?.kind).toBe("string");
    expect(line.find((t) => t.text === "2026")?.kind).toBe("number");
    expect(line.at(-1)).toEqual({ kind: "comment", text: "// id" });
  });

  it("treats a C++ preprocessor line as a keyword", () => {
    const [line] = highlight("#include <thread>", "cpp");
    expect(line[0]).toEqual({ kind: "keyword", text: "#include" });
  });

  it("reads an HTTP request line, status line and header", () => {
    const [request, header, , status] = highlight(
      "GET /api/notes HTTP/1.1\nConnection: keep-alive\n\nHTTP/1.1 200 OK",
      "http",
    );
    expect(kinds(request)).toEqual(["keyword", "string", "type"]);
    expect(kinds(header)).toEqual(["attr", "punct", "plain"]);
    expect(kinds(status)).toEqual(["type", "number", "plain"]);
  });

  it("colours a JSON body inside HTTP", () => {
    const [line] = highlight('{"id":1,"done":false}', "http");
    expect(line.find((t) => t.text === '"id"')?.kind).toBe("string");
    expect(line.find((t) => t.text === "1")?.kind).toBe("number");
    expect(line.find((t) => t.text === "false")?.kind).toBe("keyword");
  });
});
