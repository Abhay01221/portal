import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "secondary" | "destructive" | "outline";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
        variant === "default" && "bg-[#EF4444]/10 text-[#EF4444]",
        variant === "secondary" && "bg-[#F3F4F6] text-[#6B7280]",
        variant === "destructive" && "bg-red-100 text-red-700",
        variant === "outline" && "border border-[#E5E7EB] text-[#6B7280]",
        className
      )}
      {...props}
    />
  );
}

export { Badge };
