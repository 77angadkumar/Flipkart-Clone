import Link from "next/link";

export function SectionHeading({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="text-2xl font-black tracking-normal">{title}</h2>
      {href && <Link href={href} className="text-sm font-bold text-brand-blue hover:underline">View all</Link>}
    </div>
  );
}
