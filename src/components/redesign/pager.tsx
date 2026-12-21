import Link from "next/link";

/** Previous / next links for a paginated list, with "Page 2 of 14". */
export function Pager({ page, totalPages, href }: { page: number; totalPages: number; href: (page: number) => string }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pages" className="cx-pager">
      {page > 1 ? <Link href={href(page - 1)} rel="prev">Previous page</Link> : <span />}
      <span>
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? <Link href={href(page + 1)} rel="next">Next page</Link> : <span />}
    </nav>
  );
}
