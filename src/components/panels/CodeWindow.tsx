import { Barcode, DotMatrix } from "@/components/frames/Marks";
import { Outline } from "@/components/frames/Outline";
import { cn } from "@/lib/cn";
import { highlight, type TokenKind } from "@/lib/highlight";
import type { CodeSample } from "@/lib/types";

// Syntax colours: the only place the code tokens appear (D26).
const colors: Record<TokenKind, string> = {
  plain: "text-bone",
  keyword: "text-accent-bright",
  string: "text-code-green",
  number: "text-code-amber",
  comment: "text-steel",
  type: "text-code-cyan",
  attr: "text-code-cyan",
  punct: "text-steel",
};

/** The sample's lines, highlighted, with decorative line numbers. */
function CodeLines({ sample }: { sample: CodeSample }) {
  return (
    <code>
      {highlight(sample.code, sample.language).map((tokens, line) => (
        <span key={line} className="block min-h-[1lh] whitespace-pre">
          <span aria-hidden="true" className="mr-4 text-ghost select-none">
            {String(line + 1).padStart(2, "0")}
          </span>
          {tokens.map((token, index) => (
            <span key={index} className={colors[token.kind]}>
              {token.text}
            </span>
          ))}
        </span>
      ))}
    </code>
  );
}

/** The folder tab raised on a code window's top edge (КИБЕРСИСТЕМ). */
function FolderTab() {
  return (
    <span
      aria-hidden="true"
      className="absolute -top-[5px] right-10 h-[5px] w-24 bg-accent [clip-path:polygon(5px_0,calc(100%-5px)_0,100%_100%,0_100%)]"
    />
  );
}

/**
 * A code window (the КИБЕРСИСТЕМ hero): a red hairline frame with a folder
 * tab, the file name, highlighted code, a red dot field behind it and a
 * barcode with the caption under it. The code is real content, so screen
 * readers read it. A long line scrolls inside the window, which is
 * focusable for keyboard scrolling.
 */
export function CodeWindow({
  sample,
  className,
}: {
  sample: CodeSample;
  className?: string;
}) {
  return (
    <figure className={cn("relative isolate", className)}>
      <DotMatrix
        cols={9}
        rows={6}
        gap={10}
        className="absolute -top-5 -right-3 -z-10 text-accent/55"
      />
      <Outline cuts={{ bl: 16 }} tone="accent" fill="void">
        <FolderTab />
        <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-2.5">
          <span className="type-micro text-steel">{sample.file}</span>
          <DotMatrix cols={3} rows={1} gap={6} className="text-line-strong" />
        </div>
        <pre
          tabIndex={0}
          aria-label={`Code: ${sample.file}`}
          className="overflow-x-auto px-4 py-4 type-code focus-visible:outline-offset-[-2px]"
        >
          <CodeLines sample={sample} />
        </pre>
      </Outline>
      <div className="mt-3 flex items-center gap-4">
        <Barcode value={sample.file} height={12} className="text-steel" />
        <figcaption className="type-micro text-steel">
          {sample.caption}
        </figcaption>
      </div>
    </figure>
  );
}

/**
 * A code window as a cover: the same parts, bigger and decorative (the
 * title in front of it names the file). Long lines are cut, not scrolled.
 */
export function CodeCover({
  sample,
  className,
}: {
  sample: CodeSample;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("relative isolate overflow-hidden bg-void", className)}
    >
      <DotMatrix
        cols={10}
        rows={6}
        gap={10}
        className="absolute top-3 right-3 -z-10 text-accent/40"
      />
      <Outline
        cuts={{ bl: 12 }}
        tone="accent"
        fill="void"
        className="absolute inset-x-[7%] top-[12%] bottom-[12%] flex flex-col"
      >
        <FolderTab />
        <span className="block border-b border-line px-5 py-3 type-label text-steel">
          {sample.file}
        </span>
        <pre className="hud-fade-right flex-1 overflow-hidden px-5 py-4 type-code-lg">
          <CodeLines sample={sample} />
        </pre>
      </Outline>
    </div>
  );
}
