"use client";

import React from "react";
import Link from "next/link";
import { Megaphone, BookOpen, Users, CalendarCheck, Clock, MessageSquare, ArrowUpRight, ClipboardList } from "lucide-react";
import { useEduManage } from "@/lib/store";
import { Badge, Card } from "@/components/ui/primitives";

const WEEKLY_SCHEDULE = [
  { day: "Monday", slot: "09:00 AM - 09:50 AM", classRoom: "Grade 10 - A", topic: "Differential Calculus" },
  { day: "Tuesday", slot: "10:15 AM - 11:05 AM", classRoom: "Grade 10 - B", topic: "Trigonometric Identities" },
  { day: "Wednesday", slot: "09:00 AM - 09:50 AM", classRoom: "Grade 9 - A", topic: "Quadratic Equations" },
  { day: "Thursday", slot: "11:20 AM - 12:10 PM", classRoom: "Grade 10 - A", topic: "Calculus Practice Lab" },
  { day: "Friday", slot: "01:30 PM - 02:20 PM", classRoom: "Grade 9 - A", topic: "Coordinate Geometry" },
];

export default function TeacherDashboardPage() {
  const { teachers, students, ptms, activities, notices, assignments } = useEduManage();
  const me = teachers[0]; // Dr. Eleanor Vance
  const teacherNotices = notices.filter(
    (n) => (n.audience === "All" || n.audience === "Teachers") && n.category !== "Fee"
  );
  const teacherActivities = activities.filter((a) => a.category !== "fee");

  const assignedClasses = me?.assignedClasses || ["Grade 10 - A", "Grade 10 - B", "Grade 9 - A"];
  const myStudents = students.filter((s) =>
    assignedClasses.includes(`${s.classGrade} - ${s.section}`)
  );
  const upcomingPtms = ptms.filter(
    (p) => p.status === "Scheduled" || p.status === "Requested"
  );

  const summary = [
    {
      label: "Assigned Classes",
      value: assignedClasses.length.toString(),
      sub: "Mathematics",
      icon: BookOpen,
      href: "/teacher/classes",
    },
    {
      label: "Total Students",
      value: myStudents.length.toString(),
      sub: "Across assigned sections",
      icon: Users,
      href: "/teacher/classes",
    },
    {
      label: "Today's Classes",
      value: "3",
      sub: "Next: Grade 10 - A (09:00 AM)",
      icon: Clock,
      href: "/teacher/classes",
    },
    {
      label: "Pending Attendance",
      value: "1",
      sub: "Grade 9 - A due today",
      icon: CalendarCheck,
      href: "/teacher/attendance",
    },
    {
      label: "Upcoming PTMs",
      value: upcomingPtms.length.toString(),
      sub: "Scheduled & requested",
      icon: MessageSquare,
      href: "/teacher/ptm",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#111827]">
          Welcome back, {me?.name || "Dr. Eleanor Vance"}
        </h2>
        <p className="text-sm text-[#64748B]">
          Manage your classes, daily attendance, exam grading, and parent meetings.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {summary.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.label} href={item.href} className="group">
              <Card className="p-4 h-full hover:border-[#2563EB]/50 transition-all">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-[10px] bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#2563EB]" />
                </div>
                <p className="mt-3 text-xs text-[#64748B]">{item.label}</p>
                <p className="mt-1 text-2xl font-bold text-[#111827]">
                  {item.value}
                </p>
                <p className="mt-1 text-[11px] text-[#64748B]">{item.sub}</p>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Weekly Schedule + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#111827]">
              Weekly Teaching Schedule
            </h3>
            <Badge variant="default">Mathematics Dept.</Badge>
          </div>
          <div className="space-y-2.5">
            {WEEKLY_SCHEDULE.map((row) => (
              <div
                key={row.day}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0]"
              >
                <div className="flex items-center gap-3">
                  <span className="w-24 text-xs font-semibold text-[#111827]">
                    {row.day}
                  </span>
                  <span className="text-xs font-medium text-[#2563EB]">
                    {row.classRoom}
                  </span>
                  <span className="text-xs text-[#64748B]">— {row.topic}</span>
                </div>
                <span className="text-xs font-mono text-[#64748B]">
                  {row.slot}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold text-[#111827] mb-4 flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#2563EB]" /> School Notices &amp; Activity
          </h3>
          <div className="space-y-3 mb-4">
            {teacherNotices.slice(0, 2).map((n) => (
              <div
                key={n.id}
                className="p-3 rounded-[10px] bg-[#EFF6FF]/60 border border-[#DBEAFE]"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#111827]">{n.title}</p>
                  <Badge variant="default">{n.category}</Badge>
                </div>
                <p className="text-[11px] text-[#64748B] mt-1 line-clamp-2">{n.message}</p>
              </div>
            ))}
          </div>
          <div className="space-y-3 pt-3 border-t border-[#E2E8F0]">
            {teacherActivities.slice(0, 3).map((act) => (
              <div
                key={act.id}
                className="flex items-start gap-3 pb-3 border-b border-[#E2E8F0] last:border-0 last:pb-0"
              >
                <span className="w-2 h-2 rounded-full bg-[#2563EB] mt-1.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#111827]">
                    {act.title}
                  </p>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {act.description}
                  </p>
                  <p className="text-[11px] text-[#94A3B8] mt-0.5">
                    {act.timestamp}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Student Assignments Overview */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#2563EB]" />
            <h3 className="text-sm font-semibold text-[#111827]">
              Student Assignment Details
            </h3>
          </div>
          <Link
            href="/teacher/assignments"
            className="text-xs font-medium text-[#2563EB] hover:underline flex items-center gap-1"
          >
            Manage all assignments <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {assignments.slice(0, 3).map((asg) => {
            const submittedCount = asg.submissions.filter(
              (s) => s.status === "Submitted" || s.status === "Graded"
            ).length;
            const total = asg.submissions.length || 1;
            const pct = Math.round((submittedCount / total) * 100);
            const pendingNames = asg.submissions
              .filter((s) => s.status === "Pending")
              .map((s) => s.studentName);

            return (
              <div
                key={asg.id}
                className="p-4 rounded-[10px] bg-[#F8FAFC] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="default">
                    {asg.classGrade} - {asg.section}
                  </Badge>
                  <span className="text-[11px] font-mono text-[#64748B]">
                    Due {asg.dueDate}
                  </span>
                </div>
                <p className="text-xs font-bold text-[#111827]">{asg.title}</p>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#64748B]">Submissions</span>
                    <span className="font-semibold text-[#111827]">
                      {submittedCount} / {asg.submissions.length} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <p className="text-[11px] text-[#64748B] truncate">
                  {pendingNames.length > 0
                    ? `Pending: ${pendingNames.join(", ")}`
                    : "All students submitted"}
                </p>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

