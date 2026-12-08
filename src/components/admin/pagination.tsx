import Link from "next/link";

export function AdminPagination({
  page,
  pageSize,
  total,
  pathname,
  filters,
}: {
  page: number;
  pageSize: number;
  total: number;
  pathname: string;
  filters: Record<string, string>;
}) {
  const pageCount = Math.ceil(total / pageSize);
  if (pageCount <= 1) return null;

  function pageHref(targetPage: number) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    params.set("page", String(targetPage));
    return `${pathname}?${params.toString()}`;
  }

  return (
    <nav className="admin-pagination" aria-label="Pagination">
      <span>
        Page {page} of {pageCount} · {total} total
      </span>
      <div>
        {page > 1 ? (
          <Link href={pageHref(page - 1)}>Previous</Link>
        ) : (
          <span aria-disabled="true">Previous</span>
        )}
        {page < pageCount ? (
          <Link href={pageHref(page + 1)}>Next</Link>
        ) : (
          <span aria-disabled="true">Next</span>
        )}
      </div>
    </nav>
  );
}
