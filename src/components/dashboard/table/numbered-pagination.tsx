import Pagination, { getPageNumbers } from "./pagination";

export { getPageNumbers };

interface NumberedPaginationProps {
  currentPage: number;
  totalCount: number;
  perPage: number;
  perPageOptions?: number[];
  onPageChange: (page: number) => void;
  onPerPageChange?: (perPage: number) => void;
}

/** `Pagination` for lists that know their total and page in the browser. */
export function NumberedPagination({
  totalCount,
  perPage,
  ...props
}: NumberedPaginationProps) {
  return (
    <Pagination
      {...props}
      perPage={perPage}
      totalCount={totalCount}
      totalPages={Math.max(Math.ceil(totalCount / perPage), 1)}
    />
  );
}
