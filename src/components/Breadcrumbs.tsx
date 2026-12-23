import Link from "next/link";

export default function Breadcrumbs({ items, className = "" }: { items: { href?: string; label: string }[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={`text-[13px] text-muted ${className}`}>
      <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-2.5">
            {i > 0 && <span aria-hidden className="text-fg/30">/</span>}
            {it.href ? (
              <Link href={it.href} className="link-u py-1 fine:hover:text-fg">{it.label}</Link>
            ) : (
              <span aria-current="page" className="text-fg/85">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
