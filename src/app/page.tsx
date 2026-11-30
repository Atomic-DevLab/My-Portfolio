import { site } from "@/content/site";

export default function HomePage() {
  return (
    <>
      <h1 className="text-4xl font-bold uppercase">{site.name}</h1>
      <p className="mt-2 text-steel">{site.role}</p>
      <p className="mt-6 max-w-prose">{site.description}</p>
    </>
  );
}
