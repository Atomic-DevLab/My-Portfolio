import { site } from "@/content/site";

export default function HomePage() {
  return (
    <>
      <h1 className="type-display">{site.name}</h1>
      <p className="mt-4 type-subheading text-steel">{site.role}</p>
      <p className="mt-8 max-w-prose type-lead">{site.description}</p>
    </>
  );
}
