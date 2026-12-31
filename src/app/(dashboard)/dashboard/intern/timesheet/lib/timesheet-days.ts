import { addDaysToDateString, type TTimesheet } from "@/features/intern";

export type TDayStatus = "submitted" | "missing" | "today" | "none";

export interface TTimesheetDay {
  /** `YYYY-MM-DD` */
  date: string;
  status: TDayStatus;
  entry?: TTimesheet;
}

export interface TDayContext {
  entries: Map<string, TTimesheet>;
  /** Today in IST. */
  today: string;
  /** Nothing is expected before this date. */
  joined: string | null;
}

export const DAY_LABELS: Record<TDayStatus, string> = {
  submitted: "Submitted",
  missing: "Missed",
  today: "Today",
  none: "Nothing due",
};

// Dates are plain calendar days, so they are read as UTC throughout.
const asDate = (date: string) => new Date(`${date}T00:00:00Z`);

/** 0 is Sunday. */
export const getWeekday = (date: string) => asDate(date).getUTCDay();

export const getDayNumber = (date: string) => Number(date.slice(8));

export function formatDay(
  date: string,
  options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    day: "numeric",
    month: "short",
  },
) {
  return asDate(date).toLocaleDateString("en-IN", {
    ...options,
    timeZone: "UTC",
  });
}

export function getDay(
  date: string,
  { entries, today, joined }: TDayContext,
): TTimesheetDay {
  const entry = entries.get(date);
  if (entry) return { date, status: "submitted", entry };
  if (joined && date < joined) return { date, status: "none" };
  if (date === today) return { date, status: "today" };
  const isWeekend = [0, 6].includes(getWeekday(date));
  return { date, status: date > today || isWeekend ? "none" : "missing" };
}

/** Monday to Sunday of the week `context.today` is in. */
export function getWeek(context: TDayContext): TTimesheetDay[] {
  const monday = addDaysToDateString(
    context.today,
    -((getWeekday(context.today) + 6) % 7),
  );
  return Array.from({ length: 7 }, (_, i) =>
    getDay(addDaysToDateString(monday, i), context),
  );
}

/** Every day of a `YYYY-MM` month. */
export function getMonthDays(
  month: string,
  context: TDayContext,
): TTimesheetDay[] {
  const [year, monthNumber] = month.split("-").map(Number);
  const count = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) =>
    getDay(`${month}-${String(i + 1).padStart(2, "0")}`, context),
  );
}

/** The `YYYY-MM` month `offset` months away. */
export function shiftMonth(month: string, offset: number): string {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber - 1 + offset, 1))
    .toISOString()
    .slice(0, 7);
}
