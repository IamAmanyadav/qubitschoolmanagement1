"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/primitives";

const ChartFallback = () => <Skeleton className="h-[260px] w-full" />;

export const EnrollmentChart = dynamic(
  () => import("./ChartsImpl").then((m) => m.EnrollmentChart),
  { ssr: false, loading: ChartFallback }
);

export const AttendanceChart = dynamic(
  () => import("./ChartsImpl").then((m) => m.AttendanceChart),
  { ssr: false, loading: ChartFallback }
);

export const FeeCollectionChart = dynamic(
  () => import("./ChartsImpl").then((m) => m.FeeCollectionChart),
  { ssr: false, loading: ChartFallback }
);

export const PerformanceComparisonChart = dynamic(
  () => import("./ChartsImpl").then((m) => m.PerformanceComparisonChart),
  { ssr: false, loading: ChartFallback }
);
