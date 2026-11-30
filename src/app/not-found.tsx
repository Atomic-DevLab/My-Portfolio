import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <p aria-hidden="true" className="font-mono text-sm text-steel">
        FILE NOT FOUND {"//"} ACCESS PATH INVALID
      </p>
      <h1 className="mt-2 text-3xl font-bold uppercase">Page not found</h1>
      <p className="mt-6">
        <Link href="/work">Back to the work archive</Link>
      </p>
    </>
  );
}
