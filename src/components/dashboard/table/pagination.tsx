import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type Props = {
  handlePreviousClick?: () => void;
  handleNextClick?: () => void;
  /** Lets people jump to a page. Without it only Previous and Next work. */
  onPageChange?: (page: number) => void;
  /** Shows "Rows per page" here, beside the page controls. */
  onPerPageChange?: (perPage: number) => void;
  perPageOptions?: number[];
  currentPage: number;
  totalPages: number;
  perPage: number;
  totalCount?: number;
  currentPageCount?: number;
  /** Blocks the page buttons, e.g. while the totals shown are from a previous query. */
  disabled?: boolean;
};

const DISABLED_CLASS =
  "aria-disabled:pointer-events-none aria-disabled:opacity-50";

/** First, last and the pages around the current one; null marks a gap. */
export function getPageNumbers(
  currentPage: number,
  totalPages: number,
): (number | null)[] {
  const pages: (number | null)[] = [];
  let previous = 0;
  for (let page = 1; page <= totalPages; page++) {
    const isShown =
      page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1;
    if (!isShown) continue;
    if (page - previous === 2) pages.push(page - 1);
    else if (page - previous > 2) pages.push(null);
    pages.push(page);
    previous = page;
  }
  return pages;
}

const Pagination = ({
  handlePreviousClick,
  handleNextClick,
  onPageChange,
  onPerPageChange,
  perPageOptions = [10, 20, 50],
  currentPage,
  totalPages,
  perPage,
  totalCount,
  currentPageCount,
  disabled = false,
}: Props) => {
  if (totalPages <= 0) return null;

  const total =
    totalCount ??
    (currentPageCount != null && currentPage === totalPages
      ? (totalPages - 1) * perPage + currentPageCount
      : undefined);
  const start = (currentPage - 1) * perPage + 1;
  const end =
    totalCount !== undefined
      ? Math.min(currentPage * perPage, totalCount)
      : currentPageCount !== undefined
        ? (currentPage - 1) * perPage + currentPageCount
        : currentPage * perPage;
  const previousDisabled = disabled || currentPage <= 1;
  const nextDisabled = disabled || currentPage >= totalPages;
  const goPrevious =
    handlePreviousClick ?? (() => onPageChange?.(currentPage - 1));
  const goNext = handleNextClick ?? (() => onPageChange?.(currentPage + 1));
  // Keeps the current size selectable when a page starts on an unlisted one.
  const sizes = perPageOptions.includes(perPage)
    ? perPageOptions
    : [...perPageOptions, perPage].sort((a, b) => a - b);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 text-sm text-muted-foreground">
      <p>
        Showing{" "}
        <strong className="text-foreground">
          {start.toLocaleString()}–{end.toLocaleString()}
        </strong>
        {total != null && (
          <>
            {" "}
            of{" "}
            <strong className="text-foreground">
              {total.toLocaleString()}
            </strong>
          </>
        )}
      </p>

      {onPerPageChange && (
        <div className="flex items-center gap-2">
          Rows per page
          <Select
            value={String(perPage)}
            onValueChange={(value) => onPerPageChange(Number(value))}
          >
            <SelectTrigger
              size="sm"
              aria-label="Rows per page"
              className="rounded-full text-foreground"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sizes.map((option) => (
                <SelectItem key={option} value={String(option)}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {totalPages > 1 && (
        <nav aria-label="Pages" className="flex items-center gap-1">
          <Button
            type="button"
            variant="plain"
            size="sm"
            onClick={previousDisabled ? undefined : goPrevious}
            aria-disabled={previousDisabled}
            aria-label="Go to previous page"
            className={cn("text-brand-blue", DISABLED_CLASS)}
          >
            <ChevronLeft className="size-4" />
            <span className="max-sm:sr-only">Previous</span>
          </Button>

          {onPageChange ? (
            getPageNumbers(currentPage, totalPages).map((page, index) =>
              page === null ? (
                // biome-ignore lint/suspicious/noArrayIndexKey: gaps have no identity
                <span key={`gap-${index}`} className="px-1">
                  …
                </span>
              ) : (
                <button
                  key={page}
                  type="button"
                  aria-label={`Page ${page}`}
                  aria-current={page === currentPage ? "page" : undefined}
                  disabled={disabled}
                  onClick={() => onPageChange(page)}
                  className={cn(
                    "flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-full px-1 font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
                    page === currentPage
                      ? "bg-brand-blue text-on-brand"
                      : "text-brand-blue hover:bg-brand-blue/10",
                  )}
                >
                  {page}
                </button>
              ),
            )
          ) : (
            <span className="px-2 font-medium text-foreground">
              Page {currentPage} of {totalPages}
            </span>
          )}

          <Button
            type="button"
            variant="plain"
            size="sm"
            onClick={nextDisabled ? undefined : goNext}
            aria-disabled={nextDisabled}
            aria-label="Go to next page"
            className={cn("text-brand-blue", DISABLED_CLASS)}
          >
            <span className="max-sm:sr-only">Next</span>
            <ChevronRight className="size-4" />
          </Button>
        </nav>
      )}
    </div>
  );
};

export default Pagination;
