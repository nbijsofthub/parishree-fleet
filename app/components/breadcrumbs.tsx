import Link from "next/link";

interface BreadcrumbItem {
  name: string;
  url: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  separator?: string;
}

export default function Breadcrumbs({ items, separator = "›" }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="breadcrumbs">
      <ol>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={item.url} className="breadcrumb-item">
              {isLast ? (
                <span aria-current="page">{item.name}</span>
              ) : (
                <Link href={item.url}>{item.name}</Link>
              )}
              {!isLast && <span className="breadcrumb-separator">{separator}</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
