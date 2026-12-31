/**
 * Combobox Component (Searchable Select)
 *
 * 📍 src/components/ui/combobox.tsx
 *
 * Follows the ARIA combobox pattern: focus stays in the input, arrow keys move
 * through the list, Enter picks and Escape closes.
 */

"use client";

import { Check, ChevronDown } from "lucide-react";
import * as React from "react";

import { DropdownEmpty, NO_RESULTS_TEXT } from "@/components/ui/dropdown-empty";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface Option {
  id: string;
  title: string;
}

interface ComboboxProps {
  options: Option[];
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
  onCreateNew?: (searchTerm: string) => void;
  createNewText?: string;
  onSearchChange?: (search: string) => void;
  selectedLabel?: string;
  loading?: boolean;
  /** Set by FormControl, or by hand to match a Label's htmlFor. */
  id?: string;
  /** Names the field when there is no visible label. */
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
}

export function Combobox({
  options,
  value,
  onValueChange,
  placeholder = "Select an option",
  searchPlaceholder: _searchPlaceholder = "Search...",
  emptyText = NO_RESULTS_TEXT,
  disabled = false,
  className,
  onCreateNew,
  createNewText = "Create new",
  onSearchChange,
  selectedLabel,
  loading = false,
  id,
  ...aria
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const listId = React.useId();

  // The option the user last picked. Server-search callers reset their search
  // after a pick, so the picked option can drop out of `options`; its label is
  // kept here so the input doesn't fall back to showing the raw id.
  const [picked, setPicked] = React.useState<Option | null>(null);

  const isServerSearch = Boolean(onSearchChange);
  const selectedOption =
    options.find((opt) => opt.id === value) ??
    (value && selectedLabel
      ? { id: value, title: selectedLabel }
      : undefined) ??
    (value && picked?.id === value ? picked : undefined);

  // Filter options based on search (skipped when server-side search is used)
  const filteredOptions = React.useMemo(() => {
    if (isServerSearch) return options;
    if (!search) return options;
    return options.filter((option) =>
      option.title.toLowerCase().includes(search.toLowerCase()),
    );
  }, [options, search, isServerSearch]);

  // Display value in input (handle custom values not in options)
  const displayValue = search || selectedOption?.title || value || "";

  const canCreate =
    !loading &&
    filteredOptions.length === 0 &&
    Boolean(onCreateNew) &&
    Boolean(search.trim());
  const rowCount = loading ? 0 : canCreate ? 1 : filteredOptions.length;
  const optionId = (index: number) => `${listId}-option-${index}`;
  const activeId =
    open && activeIndex >= 0 && activeIndex < rowCount
      ? optionId(activeIndex)
      : undefined;

  const close = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleSelect = (option: Option) => {
    setPicked(option);
    onValueChange(option.id);
    setSearch("");
    close();
    onSearchChange?.("");
  };

  const handleCreate = () => {
    onCreateNew?.(search.trim());
    setSearch("");
    close();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      if (rowCount === 0) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((index) =>
        index < 0
          ? step > 0
            ? 0
            : rowCount - 1
          : (index + step + rowCount) % rowCount,
      );
    } else if (event.key === "Enter" && activeId) {
      // Picks the row instead of submitting the form around it.
      event.preventDefault();
      if (canCreate) handleCreate();
      else handleSelect(filteredOptions[activeIndex]);
    } else if (event.key === "Escape" && open) {
      // Closes only the list, not the dialog it may be in.
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  };

  React.useEffect(() => {
    if (activeId) {
      document.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
    }
  }, [activeId]);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: only listens for focus leaving the field and its list
    <div
      ref={containerRef}
      className="relative w-full"
      onBlur={(event) => {
        // Tabbing away closes the list; moving within it doesn't.
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          close();
        }
      }}
    >
      <div className="relative">
        <Input
          {...aria}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          placeholder={placeholder}
          value={displayValue}
          onChange={(e) => {
            const newValue = e.target.value;
            setSearch(newValue);
            setActiveIndex(-1);
            onSearchChange?.(newValue);
            if (!open) setOpen(true);
            if (value && newValue !== selectedOption?.title) {
              onValueChange("");
            }
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          className={cn(
            "h-12 rounded-xl border-border bg-muted/50 px-4 pr-10",
            className,
          )}
          autoComplete="off"
        />
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-50 pointer-events-none transition-transform",
            open && "rotate-180",
          )}
        />
      </div>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 mt-2 w-full rounded-xl border bg-popover shadow-md">
          <div
            id={listId}
            role="listbox"
            aria-label={aria["aria-label"] ?? placeholder}
            aria-busy={loading}
            className="max-h-75 overflow-y-auto"
          >
            {loading ? (
              <div className="py-4 text-center text-sm text-muted-foreground">
                Searching...
              </div>
            ) : filteredOptions.length === 0 ? (
              <div className="p-1">
                <DropdownEmpty>{emptyText}</DropdownEmpty>
                {canCreate && (
                  <button
                    type="button"
                    role="option"
                    id={optionId(0)}
                    aria-selected={false}
                    tabIndex={-1}
                    onClick={handleCreate}
                    className={cn(
                      "relative flex w-full cursor-pointer items-center rounded-sm border-t px-3 py-2 text-sm outline-none transition-colors",
                      "hover:bg-accent hover:text-accent-foreground",
                      activeIndex === 0 && "bg-accent text-accent-foreground",
                    )}
                  >
                    <span className="text-primary font-medium">
                      + {createNewText}: "{search.trim()}"
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <div className="p-1">
                {filteredOptions.map((option, index) => (
                  <button
                    key={option.id}
                    type="button"
                    role="option"
                    id={optionId(index)}
                    aria-selected={value === option.id}
                    tabIndex={-1}
                    onClick={() => handleSelect(option)}
                    className={cn(
                      "relative flex w-full cursor-pointer items-center rounded-sm px-3 py-2 text-left text-sm outline-none transition-colors",
                      "hover:bg-accent hover:text-accent-foreground",
                      (value === option.id || activeIndex === index) &&
                        "bg-accent text-accent-foreground",
                    )}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4 shrink-0",
                        value === option.id ? "opacity-100" : "opacity-0",
                      )}
                    />
                    {option.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
