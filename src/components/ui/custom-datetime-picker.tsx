"use client";

import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import * as React from "react";
import type { DayButtonProps, MonthCaptionProps } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { formatShortDate } from "@/lib/datetime";
import { cn } from "@/lib/utils";

interface CustomDateTimePickerProps {
  value?: string; // ISO string expected
  onChange: (value: string) => void;
  disabled?: boolean;
  hideTime?: boolean;
  minDate?: Date;
  maxDate?: Date;
  /** Adds month and year dropdowns starting at this year, for dates far back. */
  fromYear?: number;
  /** Shown while nothing is picked, instead of "Pick a date". */
  placeholder?: string;
  /** Adds a Clear button, which calls onChange with "". */
  clearable?: boolean;
  /** Classes for the button that opens the picker. */
  className?: string;
  /** Set by FormControl, or by hand to match a Label's htmlFor. */
  id?: string;
  /** Names the field when there is no visible label. */
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
}

const startOfDay = (d: Date) => new Date(new Date(d).setHours(0, 0, 0, 0));

const HOURS = Array.from({ length: 24 }, (_, i) =>
  i.toString().padStart(2, "0"),
);
const MINUTES = Array.from({ length: 60 }, (_, i) =>
  i.toString().padStart(2, "0"),
);

const ITEM_HEIGHT = 32;

function CustomDayButton({
  className,
  day,
  modifiers,
  hasSelection,
  ...props
}: DayButtonProps & { hasSelection?: boolean }) {
  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <button
      ref={ref}
      type="button"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-today={modifiers.today}
      className={cn(
        "flex aspect-square size-auto w-full min-w-8 items-center justify-center font-normal text-[0.8rem]",
        "rounded-full transition-all duration-200 text-foreground cursor-pointer hover:bg-muted",
        !hasSelection &&
          "data-[today=true]:bg-brand-blue data-[today=true]:text-on-brand data-[today=true]:font-bold",
        hasSelection &&
          "data-[today=true]:bg-accent data-[today=true]:text-accent-foreground",
        "data-[selected-single=true]:!bg-brand-blue data-[selected-single=true]:!text-on-brand data-[selected-single=true]:font-bold",
        className,
      )}
      {...props}
    />
  );
}

function TimeWheel({
  items,
  selectedValue,
  onChange,
}: {
  items: string[];
  selectedValue: string;
  onChange: (val: string) => void;
}) {
  const [scrollPos, setScrollPos] = React.useState(() => {
    const index = items.indexOf(selectedValue);
    return index !== -1 ? index * ITEM_HEIGHT : 0;
  });
  const scrollPosRef = React.useRef(scrollPos);
  const scrollTimeout = React.useRef<NodeJS.Timeout>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const startY = React.useRef(0);
  const startScrollPos = React.useRef(0);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const preventScroll = (e: WheelEvent) => e.preventDefault();
    el.addEventListener("wheel", preventScroll, { passive: false });
    return () => el.removeEventListener("wheel", preventScroll);
  }, []);

  // Sync when selectedValue changes externally
  React.useEffect(() => {
    const targetIndex = items.indexOf(selectedValue);
    if (targetIndex !== -1) {
      const currentLogicalIndex = scrollPosRef.current / ITEM_HEIGHT;
      const currentCycle = Math.floor(currentLogicalIndex / items.length);
      let newLogicalIndex = currentCycle * items.length + targetIndex;

      const diff = newLogicalIndex - currentLogicalIndex;
      if (diff > items.length / 2) newLogicalIndex -= items.length;
      else if (diff < -items.length / 2) newLogicalIndex += items.length;

      const newPos = newLogicalIndex * ITEM_HEIGHT;
      setScrollPos(newPos);
      scrollPosRef.current = newPos;
    }
  }, [selectedValue, items]);

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    startY.current = e.clientY;
    startScrollPos.current = scrollPosRef.current;
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const walk = (e.clientY - startY.current) * 1.5;
    const newPos = startScrollPos.current - walk;
    setScrollPos(newPos);
    scrollPosRef.current = newPos;
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsDragging(false);

    // Snap to nearest item
    const nearestLogicalIndex = Math.round(scrollPosRef.current / ITEM_HEIGHT);
    const newPos = nearestLogicalIndex * ITEM_HEIGHT;
    setScrollPos(newPos);
    scrollPosRef.current = newPos;

    const wrappedIndex =
      ((nearestLogicalIndex % items.length) + items.length) % items.length;
    if (items[wrappedIndex] !== selectedValue) {
      onChange(items[wrappedIndex]);
    }
  };

  const onWheel = (e: React.WheelEvent) => {
    const newPos = scrollPosRef.current + e.deltaY;
    setScrollPos(newPos);
    scrollPosRef.current = newPos;

    if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
    scrollTimeout.current = setTimeout(() => {
      const nearestLogicalIndex = Math.round(
        scrollPosRef.current / ITEM_HEIGHT,
      );
      const snapPos = nearestLogicalIndex * ITEM_HEIGHT;
      setScrollPos(snapPos);
      scrollPosRef.current = snapPos;

      const wrappedIndex =
        ((nearestLogicalIndex % items.length) + items.length) % items.length;
      if (items[wrappedIndex] !== selectedValue) {
        onChange(items[wrappedIndex]);
      }
    }, 400);
  };

  const centerLogicalIndex = scrollPos / ITEM_HEIGHT;
  const startIdx = Math.floor(centerLogicalIndex) - 3;
  const endIdx = Math.floor(centerLogicalIndex) + 3;
  const visibleIndices = [];
  for (let i = startIdx; i <= endIdx; i++) {
    visibleIndices.push(i);
  }

  return (
    <div
      ref={containerRef}
      className="h-[160px] w-12 relative overflow-hidden [perspective:1000px] cursor-grab active:cursor-grabbing touch-none"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
    >
      {visibleIndices.map((logicalIndex) => {
        const wrappedIndex =
          ((logicalIndex % items.length) + items.length) % items.length;
        const item = items[wrappedIndex];

        const offset = logicalIndex - centerLogicalIndex;
        const translateY = offset * ITEM_HEIGHT;
        const rotateX = offset * -25;
        const scale = 1 - Math.abs(offset) * 0.15;
        const opacity = Math.max(0, 1 - Math.abs(offset) * 0.5);
        const isSelected = Math.abs(offset) < 0.5;

        return (
          <button
            key={logicalIndex}
            type="button"
            className={cn(
              "absolute left-0 right-0 flex items-center justify-center select-none cursor-pointer",
              isSelected
                ? "text-foreground font-bold"
                : "text-muted-foreground font-normal",
            )}
            onClick={() => {
              if (isDragging) return;
              const newPos = logicalIndex * ITEM_HEIGHT;
              setScrollPos(newPos);
              scrollPosRef.current = newPos;
              onChange(item);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (isDragging) return;
                const newPos = logicalIndex * ITEM_HEIGHT;
                setScrollPos(newPos);
                scrollPosRef.current = newPos;
                onChange(item);
              }
            }}
            style={{
              height: ITEM_HEIGHT,
              top: "50%",
              marginTop: -ITEM_HEIGHT / 2,
              transform: `translateY(${translateY}px) rotateX(${rotateX}deg) scale(${scale})`,
              opacity,
              transition: isDragging
                ? "none"
                : "transform 0.2s ease-out, opacity 0.2s ease-out, color 0.2s ease-out",
            }}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}

/** A date without a time means that day here, not midnight UTC. */
function parsePickerValue(value?: string): Date | undefined {
  if (!value) return undefined;
  const date = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00` : value,
  );
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/** "2:30 pm IST" */
function formatTimeWithZone(date: Date): string {
  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

function LargeMonthCaption({ calendarMonth, className }: MonthCaptionProps) {
  return (
    <div className={className}>
      <div className="flex flex-col items-center justify-center gap-1">
        <span className="text-xl font-bold text-foreground leading-none">
          {format(calendarMonth.date, "MMMM")}
        </span>
        <span className="text-xs font-bold text-foreground leading-none">
          {format(calendarMonth.date, "yyyy")}
        </span>
      </div>
    </div>
  );
}

export function CustomDateTimePicker({
  value,
  onChange,
  disabled,
  hideTime = false,
  minDate,
  maxDate,
  fromYear,
  placeholder = hideTime ? "Pick a date" : "Pick a date and time",
  clearable = false,
  className,
  id,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: CustomDateTimePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [internalDate, setInternalDate] = React.useState<Date | undefined>(() =>
    parsePickerValue(value),
  );
  const valueId = React.useId();

  // Also on close, so the button never shows a date that wasn't confirmed, and
  // on a value set from outside (a prefill or a form reset).
  // biome-ignore lint/correctness/useExhaustiveDependencies: `open` is the trigger
  React.useEffect(() => {
    setInternalDate(parsePickerValue(value));
  }, [open, value]);

  const date = internalDate;
  // The trigger shows the saved value, not a choice that was never confirmed.
  const savedDate = parsePickerValue(value);
  const disabledDays = [
    ...(minDate ? [{ before: startOfDay(minDate) }] : []),
    ...(maxDate ? [{ after: startOfDay(maxDate) }] : []),
  ];

  const formatLocalISO = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const h = String(d.getHours()).padStart(2, "0");
    const m = String(d.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day}T${h}:${m}`;
  };

  const handleDateSelect = (newDate: Date | undefined) => {
    if (!newDate) return;
    const current = date || new Date();
    // Preserve existing time when changing date
    newDate.setHours(current.getHours());
    newDate.setMinutes(current.getMinutes());
    setInternalDate(newDate);
  };

  const handleHourChange = (hour: string) => {
    const newDate = date ? new Date(date) : new Date();
    newDate.setHours(parseInt(hour, 10));
    setInternalDate(newDate);
  };
  const handleMinuteChange = (minute: string) => {
    const newDate = date ? new Date(date) : new Date();
    newDate.setMinutes(parseInt(minute, 10));
    setInternalDate(newDate);
  };

  const handleOk = () => {
    if (date) {
      onChange(formatLocalISO(date));
    }
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          id={id}
          variant={"outline"}
          disabled={disabled}
          aria-label={ariaLabel}
          // A label replaces the button's own text, so the value is read as
          // its description.
          aria-describedby={
            ariaDescribedBy ? `${ariaDescribedBy} ${valueId}` : valueId
          }
          aria-invalid={ariaInvalid}
          className={cn(
            // Looks like the other fields, not like an outline button.
            "h-auto min-h-12 w-full justify-start rounded-xl border border-input bg-background py-2 text-left font-normal text-foreground shadow-sm hover:bg-muted hover:text-foreground",
            className,
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
          <span
            id={valueId}
            className={cn(
              "flex min-w-0 flex-1 flex-wrap items-center gap-x-2",
              !savedDate && "text-muted-foreground",
            )}
          >
            {savedDate ? (
              <>
                <span>{formatShortDate(savedDate.toISOString())}</span>
                {!hideTime && <span>{formatTimeWithZone(savedDate)}</span>}
              </>
            ) : (
              placeholder
            )}
          </span>
        </Button>
      </DialogTrigger>
      <DialogContent className="w-auto max-w-max p-0 bg-background rounded-2xl shadow-xl overflow-hidden">
        <DialogTitle className="sr-only">
          {hideTime ? "Pick a date" : "Pick a date and time"}
        </DialogTitle>
        <div className="flex flex-col md:flex-row max-h-[85vh] overflow-y-auto overflow-x-hidden">
          <div
            className={cn(
              "p-4 border-border flex flex-col",
              !hideTime && "border-b md:border-b-0 md:border-r",
            )}
          >
            <Calendar
              mode="single"
              selected={date}
              defaultMonth={date ?? maxDate ?? minDate}
              onSelect={handleDateSelect}
              showOutsideDays={false}
              disabled={disabledDays}
              {...(fromYear
                ? {
                    captionLayout: "dropdown" as const,
                    startMonth: new Date(fromYear, 0),
                    endMonth: maxDate,
                  }
                : {})}
              className="text-foreground"
              components={{
                DayButton: (props: DayButtonProps) => (
                  <CustomDayButton {...props} hasSelection={!!date} />
                ),
                ...(fromYear ? {} : { MonthCaption: LargeMonthCaption }),
              }}
              classNames={{
                weekday:
                  "text-muted-foreground rounded-md flex-1 font-medium text-[0.7rem] uppercase select-none text-center",
                ...(fromYear
                  ? {}
                  : { caption_label: "flex items-center justify-center" }),
                month_caption: "flex items-center justify-center pt-2 pb-4",
                nav: "flex items-center w-full absolute top-2 inset-x-0 justify-between px-2 pointer-events-none",
                button_previous:
                  "h-8 w-8 rounded-full bg-background shadow-sm border flex items-center justify-center text-foreground hover:bg-muted pointer-events-auto cursor-pointer",
                button_next:
                  "h-8 w-8 rounded-full bg-background shadow-sm border flex items-center justify-center text-foreground hover:bg-muted pointer-events-auto cursor-pointer",
                today: "",
              }}
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="mt-3 w-full"
              disabled={
                (!!minDate && startOfDay(new Date()) < startOfDay(minDate)) ||
                (!!maxDate && startOfDay(new Date()) > startOfDay(maxDate))
              }
              onClick={() => {
                const now = new Date();
                setInternalDate(
                  minDate && now < minDate ? new Date(minDate) : now,
                );
              }}
            >
              Today
            </Button>
          </div>
          {!hideTime && (
            <div className="flex items-center justify-center p-3 gap-2 bg-muted/50">
              <TimeWheel
                items={HOURS}
                selectedValue={
                  date ? format(date, "HH") : format(new Date(), "HH")
                }
                onChange={handleHourChange}
              />
              <div className="flex items-center justify-center font-bold text-xl pb-1">
                :
              </div>
              <TimeWheel
                items={MINUTES}
                selectedValue={
                  date ? format(date, "mm") : format(new Date(), "mm")
                }
                onChange={handleMinuteChange}
              />
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2 p-3 border-t border-border bg-muted/20">
          {clearable && value && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
            >
              Clear
            </Button>
          )}
          <Button type="button" onClick={handleOk}>
            OK
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ScrollableTimePicker({
  value,
  onChange,
  disabled,
  className,
  "aria-label": ariaLabel,
  showSetButton,
}: {
  value: string; // "HH:mm"
  onChange: (val: string) => void;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  showSetButton?: boolean;
}) {
  const [hourStr, minStr] = (value || "09:00").split(":");
  const selectedHour = hourStr || "09";
  const selectedMinute = minStr || "00";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-label={ariaLabel}
          className={cn(
            "focus:outline-none disabled:opacity-50 text-left",
            className,
          )}
        >
          {selectedHour}:{selectedMinute}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="center">
        <div className="flex flex-col bg-muted/50 rounded-md">
          <div className="flex justify-center gap-4 py-4 px-6 select-none">
            <TimeWheel
              items={HOURS}
              selectedValue={selectedHour}
              onChange={(val) => {
                onChange(`${val}:${selectedMinute}`);
              }}
            />
            <div className="text-xl font-bold flex items-center justify-center -mt-8">
              :
            </div>
            <TimeWheel
              items={MINUTES}
              selectedValue={selectedMinute}
              onChange={(val) => {
                onChange(`${selectedHour}:${val}`);
              }}
            />
          </div>
          {showSetButton && (
            <div className="flex justify-end p-2">
              <PopoverClose asChild>
                <Button type="button" size="sm" className="rounded-full px-4">
                  Set
                </Button>
              </PopoverClose>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
