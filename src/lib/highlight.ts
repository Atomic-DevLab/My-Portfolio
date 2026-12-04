/*
  A tiny syntax highlighter for the code windows (D26): enough for short
  samples of C++, TypeScript and HTTP, with no dependency. It splits each
  line into tokens; CodeWindow colours them. Pure, tested in
  highlight.test.ts.
*/

export type Language = "cpp" | "ts" | "http";

export type TokenKind =
  | "plain"
  | "keyword"
  | "string"
  | "number"
  | "comment"
  | "type"
  | "attr"
  | "punct";

export type Token = { kind: TokenKind; text: string };

const KEYWORDS: Record<Exclude<Language, "http">, ReadonlySet<string>> = {
  cpp: new Set(
    "auto bool break case catch char class const constexpr continue default delete do double else enum explicit false for if include inline int namespace new noexcept nullptr operator private protected public return size_t static std struct switch template this throw true try typename using virtual void while".split(
      " ",
    ),
  ),
  ts: new Set(
    "as async await break case catch class const continue default delete else enum export extends false for from function if import in instanceof interface let new null of return satisfies static switch this throw true try type typeof undefined var void while yield".split(
      " ",
    ),
  ),
};

// One alternative per kind, in priority order: comments, strings, numbers,
// words (keywords, types, preprocessor lines), punctuation.
const PATTERN =
  /(\/\/.*$|\/\*.*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:\.\d+)?\b)|(#\w+|\b[A-Za-z_]\w*\b)|([{}()[\];,.<>=+\-*/%!&|?:^~])/g;

function push(tokens: Token[], kind: TokenKind, text: string) {
  if (!text) return;
  const last = tokens.at(-1);
  if (last && last.kind === kind) last.text += text;
  else tokens.push({ kind, text });
}

function codeLine(line: string, keywords: ReadonlySet<string>): Token[] {
  const tokens: Token[] = [];
  let cursor = 0;
  for (const match of line.matchAll(PATTERN)) {
    push(tokens, "plain", line.slice(cursor, match.index));
    const [text, comment, string, number, word] = match;
    if (comment) push(tokens, "comment", text);
    else if (string) push(tokens, "string", text);
    else if (number) push(tokens, "number", text);
    else if (word) {
      const kind = word.startsWith("#")
        ? "keyword"
        : keywords.has(word)
          ? "keyword"
          : /^[A-Z]/.test(word)
            ? "type"
            : "plain";
      push(tokens, kind, text);
    } else push(tokens, "punct", text);
    cursor = match.index + text.length;
  }
  push(tokens, "plain", line.slice(cursor));
  return tokens;
}

const JSON_WORDS: ReadonlySet<string> = new Set(["true", "false", "null"]);

function httpLine(line: string): Token[] {
  const request =
    /^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)( +)(\S+)( +)(HTTP\/[\d.]+)$/.exec(
      line,
    );
  if (request) {
    const [, method, space1, path, space2, version] = request;
    return [
      { kind: "keyword", text: method },
      { kind: "plain", text: space1 },
      { kind: "string", text: path },
      { kind: "plain", text: space2 },
      { kind: "type", text: version },
    ];
  }
  const status = /^(HTTP\/[\d.]+)( +)(\d{3})(.*)$/.exec(line);
  if (status) {
    const [, version, space, code, reason] = status;
    const tokens: Token[] = [
      { kind: "type", text: version },
      { kind: "plain", text: space },
      { kind: "number", text: code },
    ];
    push(tokens, "plain", reason);
    return tokens;
  }
  const header = /^([A-Za-z][A-Za-z-]*)(:)(.*)$/.exec(line);
  if (header) {
    const [, name, colon, value] = header;
    const tokens: Token[] = [
      { kind: "attr", text: name },
      { kind: "punct", text: colon },
    ];
    // A header value is plain text; only its numbers are coloured.
    let cursor = 0;
    for (const match of value.matchAll(/\b\d+\b/g)) {
      push(tokens, "plain", value.slice(cursor, match.index));
      push(tokens, "number", match[0]);
      cursor = match.index + match[0].length;
    }
    push(tokens, "plain", value.slice(cursor));
    return tokens;
  }
  // A body line: JSON.
  return codeLine(line, JSON_WORDS);
}

/** Splits `source` into lines of tokens for `language`. */
export function highlight(source: string, language: Language): Token[][] {
  return source
    .split("\n")
    .map((line) =>
      language === "http" ? httpLine(line) : codeLine(line, KEYWORDS[language]),
    );
}
