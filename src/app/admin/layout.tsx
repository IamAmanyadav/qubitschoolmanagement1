"use client";

import React from "react";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  CalendarCheck,
  CreditCard,
  BarChart3,
  BookMarked,
  CalendarDays,
  Layers,
  Megaphone,
  Settings,
} from "lucide-react";
import { DashboardShell, NavItem } from "@/components/layout/DashboardShell";

const ADMIN_NAV: NavItem[] = [
  { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Students", href: "/admin/students", icon: Users },
  { label: "Teachers", href: "/admin/teachers", icon: BookOpen },
  { label: "Classes & Sections", href: "/admin/classes", icon: Layers },
  { label: "Subjects & Syllabus", href: "/admin/subjects", icon: BookMarked },
  { label: "Timetable", href: "/admin/timetable", icon: CalendarDays },
  { label: "Attendance", href: "/admin/attendance", icon: CalendarCheck },
  { label: "Fees Management", href: "/admin/fees", icon: CreditCard },
  { label: "Notices", href: "/admin/notices", icon: Megaphone },
  { label: "Reports", href: "/admin/reports", icon: BarChart3 },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell
      role="admin"
      navItems={ADMIN_NAV}
      userName="Alex Mercer"
      userSubtitle="admin@edumanage.demo"
      userInitials="AM"
    >
      {children}
    </DashboardShell>
  );
}

