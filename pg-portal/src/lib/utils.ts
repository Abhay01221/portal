import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format currency in Indian Rupees */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Format date as "15 Jan 2025" */
export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Format date as "15 Jan" */
export function formatDateShort(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

/** Get initials from name (max 2 chars) */
export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/**
 * Compute payment status based on business rules.
 * - PAID: amountPaid >= totalDue
 * - PARTIAL: 0 < amountPaid < totalDue
 * - OVERDUE: dueDate < today AND not paid
 * - UPCOMING: dueDate within next 7 days AND not paid
 * - PENDING: otherwise
 */
export function computePaymentStatus(
  amountPaid: number,
  totalDue: number,
  dueDate: Date | string
): "PAID" | "PARTIAL" | "OVERDUE" | "UPCOMING" | "PENDING" {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  const sevenDaysFromNow = new Date(today);
  sevenDaysFromNow.setDate(today.getDate() + 7);

  if (amountPaid >= totalDue) return "PAID";
  if (amountPaid > 0 && amountPaid < totalDue) return "PARTIAL";
  if (due < today) return "OVERDUE";
  if (due <= sevenDaysFromNow) return "UPCOMING";
  return "PENDING";
}

/**
 * Prorate rent for first partial month:
 * (monthlyRent / daysInMonth) × daysOccupied, rounded to nearest ₹1
 */
export function prorateRent(
  monthlyRent: number,
  moveInDate: Date,
  month: number,
  year: number
): number {
  const daysInMonth = new Date(year, month, 0).getDate();
  const daysOccupied = daysInMonth - new Date(moveInDate).getDate() + 1;
  return Math.round((monthlyRent / daysInMonth) * daysOccupied);
}

/** Get color class for payment status */
export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PAID: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    PARTIAL:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    OVERDUE: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    UPCOMING:
      "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    PENDING:
      "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
    WAIVED:
      "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    ACTIVE: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    INACTIVE: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
    NOTICE_PERIOD: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    AVAILABLE: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    OCCUPIED: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    MAINTENANCE: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  };
  return colors[status] ?? colors.PENDING;
}

/** Pluralize helper */
export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural ?? `${singular}s`);
}
