import { cn } from "@/lib/cn";

/*
  Line icons in the T-012 style (D26): drawn on a 32-unit grid with square
  ends and 45-degree angles, so they match the frames. Decorative: the
  tile's heading names what each one stands for.
*/
const paths = {
  // The Talos mark: a shattered inverted triangle.
  brand: "M4 7H28L16 27Z M15 7L13 13L18 16L16 21",
  // A window with a title bar and content lines.
  interface: "M4 6H28V26H4Z M4 11H28 M8 16H17 M8 20H21 M23 8.5H24",
  // Two server racks, linked.
  systems:
    "M5 5H27V13H5Z M5 19H27V27H5Z M9 9H12 M9 23H12 M21 9H23 M21 23H23 M16 13V19",
  // A path easing out, with its arrow.
  motion: "M4 26C14 26 12 8 24 8H27 M23 4L27 8L23 12",
  // Angle brackets and a slash.
  code: "M11 9L4 16L11 23 M21 9L28 16L21 23 M18 6L14 26",
  // Three linked nodes.
  network:
    "M14 4H18V8H14Z M5 24H9V28H5Z M23 24H27V28H23Z M16 8V16 M16 16L7 24 M16 16L25 24",
} as const;

export type IconName = keyof typeof paths;

export function Icon({
  name,
  className,
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 32 32"
      className={cn("shrink-0 fill-none stroke-current", className)}
    >
      <path
        d={paths[name]}
        strokeWidth={1.5}
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
