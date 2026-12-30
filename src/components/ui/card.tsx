"use client";

import type { ReactNode } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-6 shadow-sm",
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mb-4 flex flex-col gap-1", className)} {...props} />;
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn("text-lg font-heading font-semibold text-on-surface", className)} {...props} />;
}

export function CardDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm text-on-surface-variant", className)} {...props} />;
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("", className)} {...props} />;
}

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-medium text-on-surface-variant">
        {icon}
        {label}
      </div>
      <p className="mt-2 text-2xl font-heading font-semibold text-on-surface tabular-nums">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-on-surface-variant">{hint}</p>}
    </div>
  );
}

export function HarvestCard({
  title,
  cropName,
  image,
  pricePerKg,
  district,
  harvestDate,
  availableKg,
  onView,
}: {
  title: string;
  cropName: string;
  image: string;
  pricePerKg: number;
  district: string;
  harvestDate: string;
  availableKg: number;
  onView: () => void;
}) {
  const soldOut = availableKg <= 0;
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-outline-variant/60 bg-surface-container-lowest shadow-sm transition-shadow hover:shadow">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img src={image} alt={title} className="h-full w-full object-cover" loading="lazy" />
        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <span className="rounded-full bg-white px-4 py-1 text-sm font-semibold text-primary">Sold Out</span>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
          {cropName}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="font-heading text-base font-semibold text-on-surface">{title}</h3>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-1 text-on-surface-variant">{district}</span>
          <span className="font-semibold text-primary tabular-nums">৳{pricePerKg}/kg</span>
        </div>
        <div className="flex items-center justify-between text-xs text-on-surface-variant">
          <span>{harvestDate}</span>
          <span>{soldOut ? "0 kg left" : `${availableKg} kg left`}</span>
        </div>
        <Button
          onClick={onView}
          disabled={soldOut}
          className="mt-2 w-full"
        >
          View Details
        </Button>
      </div>
    </div>
  );
}

export function AlertBanner({
  tone = "info",
  children,
}: {
  tone?: "info" | "warning" | "error" | "success";
  children: ReactNode;
}) {
  const tones: Record<string, string> = {
    info: "bg-info-container text-on-info-container border border-info/30",
    warning: "bg-warning-container text-on-warning-container border border-warning/30",
    error: "bg-error-container text-on-error-container border border-error/30",
    success: "bg-success-container text-on-success-container border border-success/30",
  };
  return (
    <div className={cn("rounded-md p-4 text-sm", tones[tone])}>
      {children}
    </div>
  );
}