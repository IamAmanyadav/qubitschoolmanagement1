"use client";

import React from "react";
import {
  LayoutDashboard,
  BookOpen,
  CalendarCheck,
  Award,
  BookMarked,
  CalendarDays,
  ClipboardList,
  Users,
  MessageSquare,
  UserCircle,
} from "lucide-react";
import { DashboardShell, NavItem } from "@/components/layout/DashboardShell";

const TEACHER_NAV: NavItem[] = [
  { label: "Overview", href: "/teacher/dashboard", icon: LayoutDashboard },
  { label: "My Classes", href: "/teacher/classes", icon: BookOpen },
  { label: "Assignments", href: "/teacher/assignments", icon: ClipboardList },
  { label: "Syllabus", href: "/teacher/syllabus", icon: BookMarked },
  { label: "Timetable", href: "/teacher/timetable", icon: CalendarDays },
  { label: "Attendance", href: "/teacher/attendance", icon: CalendarCheck },
  { label: "Marks & Results", href: "/teacher/marks", icon: Award },
  { label: "PTM Management", href: "/teacher/ptm", icon: Users },
  { label: "Reviews", href: "/teacher/reviews", icon: MessageSquare },
  { label: "Profile", href: "/teacher/profile", icon: UserCircle },
];

export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShell
      role="teacher"
      navItems={TEACHER_NAV}
      userName="Dr. Eleanor Vance"
      userSubtitle="teacher@edumanage.demo"
      userInitials="EV"
    >
      {children}
    </DashboardShell>
  );
}

