import { Scene } from "@/components/motion/Scene";
import { ButtonLink } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";

export default function NotFound() {
  return (
    <Scene>
      <Label parts={["Error", "404"]} />
      <h1 className="mt-3 type-title">Page not found</h1>
      <p className="mt-6 max-w-prose type-body text-steel">
        This file is not in the archive. It may have moved, or the link may be
        mistyped.
      </p>
      <ButtonLink href="/work" variant="outline" className="mt-8">
        Back to the archive
      </ButtonLink>
    </Scene>
  );
}
