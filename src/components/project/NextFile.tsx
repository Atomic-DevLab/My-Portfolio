import { IndexRow } from "@/components/page/IndexRow";
import type { Project } from "@/lib/types";

/**
 * The link to the next file (D26, D38): one row of an index (IndexRow), so
 * the title is the button.
 */
export function NextFile({ next }: { next: Project }) {
  return (
    <div className="index-list">
      <IndexRow
        href={`/work/${next.slug}`}
        number={next.fileId}
        title={next.title}
        as="span"
        more="Open the next file"
      >
        {next.summary}
      </IndexRow>
    </div>
  );
}
