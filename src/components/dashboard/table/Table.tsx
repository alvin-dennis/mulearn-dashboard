"use client";
import { Copy, Pencil, Trash2, TrendingUp } from "lucide-react";
import type { FC, ReactElement, ReactNode } from "react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import Modal from "./Modal";

export interface Data {
  [key: string]: string | number | boolean | null | undefined;
}

type TableProps = {
  rows: Data[];
  isLoading?: boolean;
  /** The failed query's error. Shown instead of an empty table. */
  error?: unknown;
  onRetry?: () => void;
  /** Says why the list is empty when the request itself worked. */
  emptyMessage?: string;
  children?: [ReactNode?, ReactNode?, ReactNode?];
  page: number;
  perPage: number;
  columnOrder: {
    column: string;
    Label: string;
    isSortable: boolean;
    width?: string;
    wrap?: (data: string, id: string, row: Data) => ReactElement;
  }[];
  id?: string[];
  onEditClick?: (column: string | number | boolean) => void;
  onDeleteClick?: (column: string | undefined) => void;
  onVerifyClick?: (column: string | number | boolean) => void;
  onCopyClick?: (column: string | number | boolean) => void;
  analytics?: (column: string | number | boolean) => void;
  modalVerifyHeading?: string;
  modalVerifyContent?: string;
  modalDeleteHeading?: string;
  modalDeleteContent?: string;
  modalTypeContent?: string;
  customCellRender?: (column: string, row: Data) => ReactElement | null;
  slNoCellClassName?: string;
  customActionRender?: (row: Data) => ReactElement | null;
  onRowClick?: (row: Data) => void;
};

function convertToTableData(dateString: unknown): string {
  if (dateString === null || dateString === undefined || dateString === "") {
    return "-";
  }
  if (typeof dateString === "boolean") return dateString ? "Yes" : "No";
  const str = String(dateString);
  const date = new Date(str);
  if (!Number.isNaN(date.getTime()) && str.includes("T")) {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }
  return str;
}

const MAX_SKELETON_ROWS = 10;

/** Best human-readable name for a row, used in confirmations and labels. */
function getRowName(row: Data | undefined): string | undefined {
  const name =
    row?.full_name ?? row?.name ?? row?.title ?? row?.label ?? row?.code;
  return name ? String(name) : undefined;
}

function rowActionLabel(action: string, row: Data): string {
  const name = getRowName(row);
  return name ? `${action}: ${name}` : action;
}

const Table: FC<TableProps> = (props) => {
  const [deleteRowId, setDeleteRowId] = useState<string | null>(null);
  const [verifyRowId, setVerifyRowId] = useState<string | null>(null);
  const [verifyRowTitle, setVerifyRowTitle] = useState<string>("");
  const tableContainerRef = useRef<HTMLDivElement | null>(null);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [thumbWidth, setThumbWidth] = useState(0);
  const [thumbLeft, setThumbLeft] = useState(0);
  const startIndex = (props.page - 1) * props.perPage;
  const slNoHidden = props.slNoCellClassName?.includes("hidden") || undefined;
  const deleteRow = props.rows.find((row) =>
    props.id?.some((column) => String(row[column] ?? "") === deleteRowId),
  );
  const rowIdsKey = props.rows.map((row) => String(row.id ?? "")).join("|");
  const scrollResetKey = `${props.page}-${props.perPage}-${rowIdsKey}`;

  const hasData = useMemo(() => props.rows.length > 0, [props.rows.length]);

  const updateScrollIndicator = useCallback(() => {
    const el = tableContainerRef.current;
    if (!el) return;

    const { scrollWidth, clientWidth, scrollLeft } = el;
    const overflow = scrollWidth > clientWidth + 1;
    setHasOverflow(overflow);

    if (!overflow) {
      setThumbWidth(0);
      setThumbLeft(0);
      return;
    }

    const nextThumbWidth = Math.max(
      (clientWidth / scrollWidth) * clientWidth,
      56,
    );
    const maxThumbLeft = clientWidth - nextThumbWidth;
    const maxScrollLeft = scrollWidth - clientWidth;
    const nextThumbLeft =
      maxScrollLeft <= 0 ? 0 : (scrollLeft / maxScrollLeft) * maxThumbLeft;

    setThumbWidth(nextThumbWidth);
    setThumbLeft(nextThumbLeft);
  }, []);

  useLayoutEffect(() => {
    if (!scrollResetKey) return;
    const el = tableContainerRef.current;
    if (!el) return;
    el.scrollLeft = 0;
    updateScrollIndicator();
  }, [scrollResetKey, updateScrollIndicator]);

  useEffect(() => {
    updateScrollIndicator();
    const onResize = () => updateScrollIndicator();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [updateScrollIndicator]);

  const openVerify = (id: string | number | boolean, row: Data) => {
    setVerifyRowId(String(id));
    setVerifyRowTitle(
      String(
        row.full_name ??
          row.name ??
          row.title ??
          props.modalVerifyHeading ??
          "Verify",
      ),
    );
  };

  return (
    <>
      {props.error && !hasData && !props.isLoading ? (
        <div className="rounded-xl border border-border bg-card">
          <QueryErrorState
            title="We couldn't load this list"
            error={props.error}
            onRetry={props.onRetry}
          />
        </div>
      ) : (
        <>
          <div
            ref={tableContainerRef}
            onScroll={updateScrollIndicator}
            className="block overflow-x-auto overflow-y-hidden rounded-xl sm:border sm:border-border sm:bg-card"
          >
            <table
              className="data-table min-w-full border-collapse text-sm"
              aria-busy={props.isLoading}
            >
              {props.children?.[0]}
              {props.isLoading ? (
                <tbody>
                  {Array.from(
                    { length: Math.min(props.perPage, MAX_SKELETON_ROWS) },
                    (_, index) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: placeholders have no identity
                      <tr key={index}>
                        <td
                          className={`border-b border-border px-3.5 py-3 w-16 ${props.slNoCellClassName ?? ""}`}
                          data-hidden-cell={slNoHidden}
                        >
                          <Skeleton className="h-5 w-6" />
                        </td>
                        {props.columnOrder.map((column) => (
                          <td
                            key={column.column}
                            data-label={column.Label}
                            className={`border-b border-border px-3.5 py-3 ${column.width || ""}`}
                          >
                            <Skeleton className="h-5 w-24 max-w-full" />
                          </td>
                        ))}
                        {props.id?.map((column) => (
                          <td
                            key={column}
                            className="border-b border-border px-3.5 py-3 w-32"
                          >
                            <Skeleton className="mx-auto h-8 w-16" />
                          </td>
                        ))}
                      </tr>
                    ),
                  )}
                </tbody>
              ) : (
                <tbody>
                  {props.rows.map((rowData, index) => (
                    <tr
                      key={`${rowData.id ?? index}`}
                      className={`transition-colors hover:bg-muted/50 ${props.onRowClick ? "cursor-pointer" : ""}`}
                      onClick={
                        props.onRowClick
                          ? () => props.onRowClick?.(rowData)
                          : undefined
                      }
                    >
                      <td
                        className={`border-b border-border px-3.5 py-3 w-16 text-muted-foreground ${props.slNoCellClassName ?? ""}`}
                        data-hidden-cell={slNoHidden}
                      >
                        {props.onRowClick ? (
                          <button
                            type="button"
                            className="cursor-pointer rounded px-1 text-brand-blue underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                            aria-label={rowActionLabel(
                              `Open row ${startIndex + index + 1}`,
                              rowData,
                            )}
                            onClick={(event) => {
                              event.stopPropagation();
                              props.onRowClick?.(rowData);
                            }}
                          >
                            {startIndex + index + 1}
                          </button>
                        ) : (
                          startIndex + index + 1
                        )}
                      </td>
                      {props.columnOrder.map((column) => (
                        <td
                          className={`border-b border-border px-3.5 py-3 break-words ${column.width || ""}`}
                          key={column.column}
                          data-label={column.Label}
                        >
                          {(() => {
                            const customRendered = props.customCellRender?.(
                              column.column,
                              rowData,
                            );
                            if (customRendered) return customRendered;
                            return column.wrap
                              ? column.wrap(
                                  convertToTableData(rowData[column.column]),
                                  String(rowData.id ?? ""),
                                  rowData,
                                )
                              : convertToTableData(rowData[column.column]);
                          })()}
                        </td>
                      ))}
                      {props.id?.map((column) => (
                        <td
                          className="border-b border-border px-3.5 py-3 w-32"
                          key={column}
                        >
                          <div className="flex items-center justify-center gap-1">
                            {props.customActionRender ? (
                              props.customActionRender(rowData)
                            ) : (
                              <>
                                {props.analytics && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-muted-foreground hover:bg-muted hover:text-foreground"
                                    onClick={() =>
                                      props.analytics?.(rowData[column] ?? "")
                                    }
                                    aria-label={rowActionLabel(
                                      "View analytics",
                                      rowData,
                                    )}
                                  >
                                    <TrendingUp className="size-4" />
                                  </Button>
                                )}
                                {props.onCopyClick && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-muted-foreground hover:bg-muted hover:text-foreground"
                                    onClick={() =>
                                      props.onCopyClick?.(rowData[column] ?? "")
                                    }
                                    aria-label={rowActionLabel("Copy", rowData)}
                                  >
                                    <Copy className="size-4" />
                                  </Button>
                                )}
                                {props.onEditClick && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-muted-foreground hover:bg-muted hover:text-foreground"
                                    onClick={() =>
                                      props.onEditClick?.(rowData[column] ?? "")
                                    }
                                    aria-label={rowActionLabel("Edit", rowData)}
                                  >
                                    <Pencil className="size-4" />
                                  </Button>
                                )}
                                {props.onVerifyClick && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 px-2 py-1"
                                    onClick={() =>
                                      openVerify(rowData[column] ?? "", rowData)
                                    }
                                    aria-label={rowActionLabel(
                                      "Verify",
                                      rowData,
                                    )}
                                  >
                                    Verify
                                  </Button>
                                )}
                                {props.onDeleteClick && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-muted-foreground hover:bg-muted hover:text-foreground"
                                    onClick={() =>
                                      setDeleteRowId(
                                        String(rowData[column] ?? ""),
                                      )
                                    }
                                    aria-label={rowActionLabel(
                                      "Delete",
                                      rowData,
                                    )}
                                  >
                                    <Trash2 className="size-4" />
                                  </Button>
                                )}
                              </>
                            )}
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              )}
            </table>
          </div>
          {hasOverflow && (
            <div className="mt-3 block">
              <div className="relative h-2 rounded-full bg-border">
                <div
                  className="absolute top-0 h-2 rounded-full bg-muted-foreground/40"
                  style={{
                    width: `${thumbWidth}px`,
                    transform: `translateX(${thumbLeft}px)`,
                  }}
                />
              </div>
            </div>
          )}

          {!hasData && !props.isLoading && (
            <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
              {props.emptyMessage ?? "No data to display"}
            </div>
          )}

          {/* Stays on an empty page past the first, or there's no way back. */}
          {!props.isLoading && (hasData || props.page > 1) && (
            <div className="mt-4">{props.children?.[1]}</div>
          )}
        </>
      )}

      <Modal
        isOpen={Boolean(verifyRowId)}
        setIsOpen={(value) => {
          if (!value) setVerifyRowId(null);
        }}
        id={verifyRowId ?? ""}
        heading={props.modalVerifyHeading ?? verifyRowTitle}
        content={props.modalVerifyContent ?? "Are you sure you want to verify?"}
        type="success"
        click={async (id) => props.onVerifyClick?.(id)}
      />

      <Modal
        isOpen={Boolean(deleteRowId)}
        setIsOpen={(value) => {
          if (!value) setDeleteRowId(null);
        }}
        id={deleteRowId ?? ""}
        itemName={getRowName(deleteRow)}
        heading={props.modalDeleteHeading ?? "Delete"}
        content={props.modalDeleteContent ?? "Are you sure you want to delete?"}
        type={props.modalTypeContent ?? "error"}
        click={async (id) => props.onDeleteClick?.(String(id))}
      />
    </>
  );
};

export default Table;
