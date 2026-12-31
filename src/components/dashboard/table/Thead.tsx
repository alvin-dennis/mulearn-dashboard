import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";

type Column = {
  column: string;
  Label: string;
  isSortable: boolean;
  width?: string;
};

interface TableHeadProps {
  columnOrder: Column[];
  onIconClick: (column: string) => void;
  action: boolean;
  verify?: boolean;
  thClassName?: string;
  slNoClassName?: string;
  /** The current sort: "column" for ascending, "-column" for descending. */
  sort?: string;
}

const THead = ({
  columnOrder,
  onIconClick,
  action,
  verify = false,
  thClassName = "",
  slNoClassName = "w-16",
  sort,
}: TableHeadProps) => {
  return (
    <thead className="bg-muted/60 text-muted-foreground">
      <tr>
        <th
          className={`border-b border-border px-3.5 py-3 text-left text-sm font-semibold ${slNoClassName} ${thClassName}`}
        >
          #
        </th>
        {columnOrder.map((column) => {
          const direction =
            sort === column.column
              ? "ascending"
              : sort === `-${column.column}`
                ? "descending"
                : undefined;
          const SortIcon =
            direction === "ascending"
              ? ArrowUp
              : direction === "descending"
                ? ArrowDown
                : ArrowUpDown;
          return (
            <th
              className={`border-b border-border px-3.5 py-3 text-left text-sm font-semibold ${column.width || ""} ${thClassName}`}
              key={column.column}
              aria-sort={column.isSortable ? (direction ?? "none") : undefined}
            >
              <div className="flex items-center gap-2">
                <span>{column.Label}</span>
                {column.isSortable && (
                  <Button
                    type="button"
                    variant="plain"
                    size="icon-sm"
                    aria-label={`Sort by ${column.Label}`}
                    className={direction ? "text-brand-blue" : undefined}
                    onClick={() => onIconClick(column.column)}
                  >
                    <SortIcon className="size-3" />
                  </Button>
                )}
              </div>
            </th>
          );
        })}
        {verify && (
          <th className="border-b border-border px-3.5 py-3 text-left text-sm font-semibold">
            Verify
          </th>
        )}
        {action && (
          <th className="border-b border-border px-3.5 py-3 text-center text-sm font-semibold w-32">
            Action
          </th>
        )}
      </tr>
    </thead>
  );
};

export default THead;
