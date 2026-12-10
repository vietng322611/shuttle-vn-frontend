"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useRevenueStats } from "@/hooks";
import type { RevenueGroupBy } from "@/types";
import { formatCurrency, formatDate } from "@/utils";

interface DashboardRevenueCardProps {
  summaryDate: string;
  todayRevenue: number;
}

export function DashboardRevenueCard({
  summaryDate,
  todayRevenue,
}: DashboardRevenueCardProps) {
  const [groupBy, setGroupBy] = useState<RevenueGroupBy>("Day");
  const [groupMenuOpen, setGroupMenuOpen] = useState(false);
  const groupMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!groupMenuOpen) return;
    function handleClickOutside(event: MouseEvent) {
      if (groupMenuRef.current && !groupMenuRef.current.contains(event.target as Node)) {
        setGroupMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setGroupMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [groupMenuOpen]);

  const { data: revenueReport } = useRevenueStats({
    fromDate: summaryDate,
    toDate: summaryDate,
    groupBy,
  });

  const periods = revenueReport?.periods ?? [
    {
      periodStart: summaryDate,
      invoiceCount: 0,
      revenue: todayRevenue,
    },
  ];

  const displayedRevenue = revenueReport?.totalRevenue ?? todayRevenue;
  const hasRevenue = displayedRevenue > 0 && periods.some((p) => p.revenue > 0);

  const chartData = periods.map((item) => ({
    name: format(parseISO(item.periodStart), groupBy === "Month" ? "MM/yyyy" : "dd/MM"),
    revenue: item.revenue,
  }));

  return (
    <section className="flex flex-col overflow-hidden rounded-[12px] border border-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 className="font-display text-[18px] font-medium leading-[26px] text-ink">
            Doanh thu thực thu
          </h2>
          <p className="font-sans text-[12px] font-normal leading-[16px] text-ink-secondary">
            Chỉ tính hóa đơn đã thu tiền
          </p>
        </div>
        <Link
          href="/statistics"
          className="group inline-flex h-[34px] items-center gap-1.5 rounded-[8px] px-2.5 font-sans text-[14px] font-semibold leading-[20px] text-brand-strong transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-brand-soft hover:shadow-xs active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          Xem báo cáo
          <span
            className="material-symbols-outlined text-[20px] transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          >
            arrow_forward
          </span>
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-3.5">
        <p className="font-display text-[18px] font-medium leading-[26px] text-ink tabular-nums">
          {formatCurrency(displayedRevenue)}
        </p>

        <div className="inline-flex h-[32px] items-center gap-3 rounded-[8px] border border-line bg-surface-bg px-3 font-sans text-[12px] text-ink-secondary">
          <span className="tabular-nums">{formatDate(summaryDate)}</span>
          <span aria-hidden="true" className="h-[20px] w-px bg-line" />
          <div ref={groupMenuRef} className="relative">
            <button
              id="dashboard-revenue-group"
              type="button"
              aria-label="Kiểu nhóm doanh thu"
              aria-haspopup="listbox"
              aria-expanded={groupMenuOpen}
              onClick={() => setGroupMenuOpen((open) => !open)}
              className="inline-flex items-center gap-1 bg-transparent font-sans text-[12px] font-medium text-ink-secondary transition-colors hover:text-ink focus:outline-none cursor-pointer"
            >
              <span>{groupBy === "Day" ? "Theo ngày" : "Theo tháng"}</span>
              <span
                className={`material-symbols-outlined text-[16px] transition-transform duration-200 ${
                  groupMenuOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              >
                keyboard_arrow_down
              </span>
            </button>

            {groupMenuOpen && (
              <div
                role="listbox"
                aria-labelledby="dashboard-revenue-group"
                data-ui-motion="popover"
                className="absolute right-0 top-[calc(100%+8px)] z-30 min-w-[132px] rounded-[10px] border border-line bg-white p-1 shadow-md"
              >
                {(
                  [
                    { value: "Day", label: "Theo ngày" },
                    { value: "Month", label: "Theo tháng" },
                  ] as const
                ).map((option) => {
                  const selected = groupBy === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        setGroupBy(option.value);
                        setGroupMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-[7px] px-2.5 py-1.5 text-left font-sans text-[12px] transition-colors ${
                        selected
                          ? "bg-brand-soft font-semibold text-brand-strong"
                          : "font-medium text-ink-secondary hover:bg-surface-bg hover:text-ink"
                      }`}
                    >
                      <span>{option.label}</span>
                      {selected && (
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          check
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="relative px-5 pb-4 pt-2">
        <p className="mb-1 font-sans text-[12px] text-ink-secondary">VND</p>
        {hasRevenue ? (
          <div className="h-[110px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 6, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid stroke="#EDF2F6" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  axisLine={{ stroke: "#DCE5ED" }}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#40556B", fontFamily: "var(--font-inter)" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#40556B", fontFamily: "var(--font-inter)" }}
                  tickFormatter={(val: number) =>
                    val >= 1000000 ? `${val / 1000000}M` : `${val / 1000}K`
                  }
                />
                <Tooltip
                  cursor={{ fill: "#FDF8F8" }}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #DCE5ED",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.08)",
                    fontSize: "12px",
                    fontFamily: "var(--font-inter)",
                  }}
                  formatter={(val: number) => [formatCurrency(val), "Doanh thu"]}
                />
                <Bar dataKey="revenue" fill="#087F5B" radius={[4, 4, 0, 0]} maxBarSize={32} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="relative flex h-[110px] flex-col justify-between pt-3">
            <div className="h-px w-full bg-surface-soft" />
            <div className="h-px w-full bg-surface-soft" />
            <div className="relative flex items-center">
              <span className="mr-3 font-sans text-[12px] text-ink-secondary tabular-nums">
                0
              </span>
              <div className="relative h-px flex-1 bg-line">
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-1/2 size-[8px] -translate-x-1/2 -translate-y-1/2 rounded-[4px] bg-brand"
                />
              </div>
            </div>
            <p className="text-center font-sans text-[12px] text-ink-secondary tabular-nums">
              {format(parseISO(summaryDate), "dd/MM")}
            </p>
            <p className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-sans text-[14px] text-ink-secondary">
              Chưa có doanh thu trong ngày
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

