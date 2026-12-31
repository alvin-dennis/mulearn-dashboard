"use client";

import Pagination from "@/components/dashboard/table/pagination";
import type { PaginationMeta } from "../types";

/** Posters sit four in a row, so pages come in multiples of 12. */
const PAGE_SIZES = [12, 24, 48];

interface EventsPaginationProps {
  pagination: PaginationMeta | undefined;
  currentPage: number;
  onPageChange: (page: number) => void;
  perPage: number;
  onPerPageChange: (perPage: number) => void;
}

export function EventsPagination({
  pagination,
  currentPage,
  onPageChange,
  perPage,
  onPerPageChange,
}: EventsPaginationProps) {
  if (!pagination || pagination.count === 0) return null;

  return (
    <Pagination
      currentPage={currentPage}
      totalPages={pagination.totalPages}
      totalCount={pagination.count}
      perPage={perPage}
      perPageOptions={PAGE_SIZES}
      onPageChange={onPageChange}
      onPerPageChange={onPerPageChange}
    />
  );
}
