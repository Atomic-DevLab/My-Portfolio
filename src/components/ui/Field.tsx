import type {
  InputHTMLAttributes,
  ReactNode,
  Ref,
  TextareaHTMLAttributes,
} from "react";
import { CornerBrackets } from "@/components/frames/CornerBrackets";
import { chamferClipPath } from "@/components/frames/geometry";
import { Outline } from "@/components/frames/Outline";
import { cn } from "@/lib/cn";

/** The field box's corner cut (the КИБЕРСИСТЕМ inputs), in px. */
const CUT = 12;
const clip = chamferClipPath({ tr: `${CUT}px` });

/*
  Control layer (CLAUDE.md Motion): the hairline brightens on hover and
  turns bone on focus, with the same target-lock brackets as buttons.
  D26: the box is an Outline with one cut corner, as on the КИБЕРСИСТЕМ
  form, drawn in CSS so it is crisp at 125%. An invalid field's line is
  signal red.

  The text is 16px (type-body), the size under which iOS Safari zooms the
  page into a focused field. Autofill keeps the panel colours instead of
  the browser's light fill, and the field is clipped to the cut so that
  fill never covers the corner.
*/
const control =
  "block w-full min-h-11 bg-transparent px-4 py-2.5 type-body text-bone focus-visible:outline-hidden autofill:shadow-[inset_0_0_0_100vmax_var(--color-panel)] autofill:[-webkit-text-fill-color:var(--color-bone)]";

const tones = {
  normal: "text-line-strong hover:text-steel focus-within:text-bone",
  invalid: "text-accent focus-within:text-bone",
} as const;

type FieldBase = {
  id: string;
  label: string;
  /** Shown under the field and read with it; marks the field invalid. */
  error?: string;
  className?: string;
};

/**
 * The parts every field shares. The error is tied to the control with
 * `aria-describedby` and the control is marked `aria-invalid`, so a screen
 * reader reads the problem when the field is focused. The message is text,
 * never color alone.
 */
function controlProps(id: string, error: string | undefined, extra = "") {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    className: cn(control, extra),
    style: { clipPath: clip },
  } as const;
}

function FieldShell({
  id,
  label,
  error,
  className,
  children,
}: FieldBase & { children: ReactNode }) {
  return (
    <div className={cn("grid gap-2", className)}>
      <label htmlFor={id} className="type-control text-steel">
        {label}
      </label>
      <div className="group/field relative">
        <Outline
          cuts={{ tr: CUT }}
          tone="inherit"
          fill="panel"
          className={cn(
            "block motion-safe:transition-colors motion-safe:duration-(--duration-control) motion-safe:ease-out-strong",
            tones[error ? "invalid" : "normal"],
          )}
        >
          {children}
        </Outline>
        <CornerBrackets
          size={6}
          offset={5}
          className="text-bone opacity-0 group-has-focus-visible/field:opacity-100"
        />
      </div>
      {error && (
        <p id={`${id}-error`} className="type-body text-accent-bright">
          {error}
        </p>
      )}
    </div>
  );
}

type TextFieldProps = FieldBase &
  Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "className"> & {
    ref?: Ref<HTMLInputElement>;
  };

/** A labelled one-line text field with an inline error. */
export function TextField({
  id,
  label,
  error,
  className,
  ...input
}: TextFieldProps) {
  return (
    <FieldShell id={id} label={label} error={error} className={className}>
      <input type="text" {...input} {...controlProps(id, error)} />
    </FieldShell>
  );
}

type TextAreaFieldProps = FieldBase &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id" | "className"> & {
    ref?: Ref<HTMLTextAreaElement>;
  };

/** A labelled multi-line text field with an inline error. */
export function TextAreaField({
  id,
  label,
  error,
  className,
  ...textarea
}: TextAreaFieldProps) {
  return (
    <FieldShell id={id} label={label} error={error} className={className}>
      <textarea
        rows={6}
        {...textarea}
        {...controlProps(id, error, "min-h-40 resize-y")}
      />
    </FieldShell>
  );
}
