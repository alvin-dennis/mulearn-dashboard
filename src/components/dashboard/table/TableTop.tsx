import { Download } from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SearchBar } from "./SearchBar";

type Props = {
  onSearchText: (data: string) => void;
  searchPlaceholder: string;
  /** Pass the page's search state when something else can change or clear it. */
  searchValue?: string;
  /** Filters, right after the search. */
  filters?: ReactNode;
  /** The page's main action, at the far end. */
  action?: ReactNode;
  /** Shows "Export CSV". */
  onCsvDownload?: () => Promise<void> | void;
  isCsvDownloading?: boolean;
  className?: string;
};

/**
 * Toolbar above a table, in one fixed order: search, filters, then export and
 * the main action. Rows per page lives in `Pagination`.
 */
const TableTop = ({
  onSearchText,
  searchPlaceholder,
  searchValue,
  filters,
  action,
  onCsvDownload,
  isCsvDownloading = false,
  className,
}: Props) => {
  const handleDownload = async () => {
    if (!onCsvDownload) return;
    try {
      await onCsvDownload();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't download the CSV",
      );
    }
  };

  return (
    <div className={cn("mb-4 flex flex-wrap items-center gap-2", className)}>
      <SearchBar
        onSearch={onSearchText}
        value={searchValue}
        placeholder={searchPlaceholder}
        size="md"
        showButton={false}
        className="w-full sm:w-80"
      />
      {filters}
      {(onCsvDownload || action) && (
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          {onCsvDownload && (
            <Button
              type="button"
              variant="outline"
              onClick={handleDownload}
              disabled={isCsvDownloading}
            >
              <Download className="size-4" />
              {isCsvDownloading ? "Exporting…" : "Export CSV"}
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
};

export default TableTop;
