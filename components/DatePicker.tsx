"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { isoDateOffset, MAX_LEAD_DAYS } from "@/lib/fulfillment";

interface DatePickerProps {
  value: string;
  onChange: (date: string) => void;
  min?: string;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function DatePicker({ value, onChange, min }: DatePickerProps) {
  // "Today" is the day in Lucknow, the same one checkout and /api/orders use.
  const today = new Date(isoDateOffset(0) + "T00:00:00");
  const minDate = min ? new Date(min + "T00:00:00") : today;
  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + MAX_LEAD_DAYS);

  const selected = value ? new Date(value + "T00:00:00") : null;

  // Open on the chosen day's month, or the first month that has a free day.
  const [viewYear, setViewYear] = useState((selected ?? minDate).getFullYear());
  const [viewMonth, setViewMonth] = useState((selected ?? minDate).getMonth());

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const toStr = (y: number, m: number, d: number) =>
    `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  const isSelected = (d: number) =>
    selected &&
    selected.getFullYear() === viewYear &&
    selected.getMonth() === viewMonth &&
    selected.getDate() === d;

  const isToday = (d: number) =>
    today.getFullYear() === viewYear &&
    today.getMonth() === viewMonth &&
    today.getDate() === d;

  const isDisabled = (d: number) => {
    const date = new Date(viewYear, viewMonth, d);
    date.setHours(0, 0, 0, 0);
    const m = new Date(minDate);
    m.setHours(0, 0, 0, 0);
    const x = new Date(maxDate);
    x.setHours(0, 0, 0, 0);
    return date < m || date > x;
  };

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const canGoPrev = () => {
    return viewYear > minDate.getFullYear() ||
      (viewYear === minDate.getFullYear() && viewMonth > minDate.getMonth());
  };

  const canGoNext = () => {
    return viewYear < maxDate.getFullYear() ||
      (viewYear === maxDate.getFullYear() && viewMonth < maxDate.getMonth());
  };

  const cells: (number | null)[] = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="rounded-2xl border border-line bg-white shadow-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between bg-flame px-4 py-3">
        <button
          type="button"
          onClick={prevMonth}
          disabled={!canGoPrev()}
          aria-label="Previous month"
          className="rounded-full p-1.5 text-white transition hover:bg-white/20 disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="font-display text-sm font-semibold tracking-wide text-white uppercase">
          {MONTHS[viewMonth]} {viewYear}
        </span>
        <button
          type="button"
          onClick={nextMonth}
          disabled={!canGoNext()}
          aria-label="Next month"
          className="rounded-full p-1.5 text-white transition hover:bg-white/20 disabled:opacity-30"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 bg-surface px-2 py-1.5">
        {DAYS.map((d) => (
          <div key={d} className="text-center text-[10px] font-bold uppercase tracking-wider text-ink-mut">
            {d}
          </div>
        ))}
      </div>

      {/* Dates grid */}
      <div className="grid grid-cols-7 gap-y-1 p-2">
        {cells.map((day, i) => {
          if (!day) return <div key={`empty-${i}`} />;
          const disabled = isDisabled(day);
          const selected = isSelected(day);
          const todayMark = isToday(day);

          return (
            <button
              key={day}
              type="button"
              disabled={disabled}
              aria-label={`${MONTHS[viewMonth]} ${day}, ${viewYear}`}
              aria-pressed={!!selected}
              aria-current={todayMark ? "date" : undefined}
              onClick={() => onChange(toStr(viewYear, viewMonth, day))}
              className={`
                mx-auto flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition
                ${selected
                  ? "bg-flame text-white shadow-glow"
                  : disabled
                  ? "text-cocoa/20 cursor-not-allowed"
                  : todayMark
                  ? "bg-surface text-ink font-bold"
                  : "text-ink hover:bg-surface"
                }
              `}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Selected date t-h2 */}
      {value && (
        <div className="border-t border-line px-4 py-2 text-center text-xs text-ink-mut">
          Selected:{" "}
          <span className="font-semibold text-flame">
            {selected?.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </span>
        </div>
      )}
    </div>
  );
}
