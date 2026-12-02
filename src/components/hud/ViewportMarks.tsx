import { CornerBrackets } from "@/components/frames/CornerBrackets";

/**
 * The only fixed decoration (D20): four small corner marks framing the
 * viewport on wide screens, like crop marks on a technical sheet. CSS
 * borders, so they stay crisp at any display scaling. Decorative: hidden
 * from assistive technology, ignores the pointer, never printed.
 */
export function ViewportMarks() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-3 z-40 hidden lg:block print:hidden"
    >
      <CornerBrackets size={12} className="text-line-strong" />
    </div>
  );
}
