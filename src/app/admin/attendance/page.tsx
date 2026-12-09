"use client";

import React, { useState, useMemo } from "react";
import { CalendarCheck, CheckCircle2, Clock, XCircle } from "lucide-react";
import { useEduManage } from "@/lib/store";
import { AttendanceStatus } from "@/lib/types";
import { TODAY_DATE } from "@/lib/mock-data";
import {
  Avatar,
  Badge,
  Card,
  Input,
  Select,
} from "@/components/ui/primitives";

export default function AdminAttendancePage() {
  const { students, attendance, classes } = useEduManage();

  const [classGrade, setClassGrade] = useState("Grade 10");
  const [section, setSection] = useState("A");
  const [selectedDate, setSelectedDate] = useState(TODAY_DATE);
  const [statusFilter, setStatusFilter] = useState<"All" | AttendanceStatus>("All");

  const classStudents = useMemo(
    () =>
      students.filter(
        (s) => s.classGrade === classGrade && s.section === section
      ),
    [students, classGrade, section]
  );

  const rows = useMemo(() => {
    return classStudents
      .map((s) => {
        const rec = attendance.find(
          (a) =>
            a.studentId === s.id &&
            a.date === selectedDate &&
            a.classGrade === classGrade &&
            a.section === section
        );
        return {
          student: s,
          status: (rec?.status || "Present") as AttendanceStatus,
          remarks: rec?.remarks || "—",
        };
      })
      .filter((r) => statusFilter === "All" || r.status === statusFilter);
  }, [classStudents, attendance, selectedDate, classGrade, section, statusFilter]);

  const counts = useMemo(() => {
    const allForClass = classStudents.map((s) => {
      const rec = attendance.find(
        (a) =>
          a.studentId === s.id &&
          a.date === selectedDate &&
          a.classGrade === classGrade &&
          a.section === section
      );
      return rec?.status || "Present";
    });
    const present = allForClass.filter((st) => st === "Present").length;
    const late = allForClass.filter((st) => st === "Late").length;
    const absent = allForClass.filter((st) => st === "Absent").length;
    const total = allForClass.length || 1;
    const pct = Math.round(((present + late) / total) * 100);
    return { present, late, absent, pct };
  }, [classStudents, attendance, selectedDate, classGrade, section]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#111827]">
          Attendance Management
        </h2>
        <p className="text-sm text-[#64748B]">
          Monitor daily attendance across classes, sections, and dates.
        </p>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
              Class
            </label>
            <Select
              className="w-full"
              value={classGrade}
              onChange={(e) => setClassGrade(e.target.value)}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
              Section
            </label>
            <Select
              className="w-full"
              value={section}
              onChange={(e) => setSection(e.target.value)}
            >
              {(
                classes.find((c) => c.name === classGrade)?.sections || ["A", "B"]
              ).map((sec) => (
                <option key={sec} value={sec}>
                  Section {sec}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
              Date
            </label>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
              Filter Status
            </label>
            <Select
              className="w-full"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "All" | AttendanceStatus)
              }
            >
              <option value="All">All Statuses</option>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Absent">Absent</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-[10px] bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Attendance Rate</p>
            <p className="text-xl font-bold text-[#111827]">{counts.pct}%</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-[10px] bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Present</p>
            <p className="text-xl font-bold text-[#111827]">{counts.present}</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-[10px] bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Late</p>
            <p className="text-xl font-bold text-[#111827]">{counts.late}</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-[10px] bg-rose-50 text-rose-600 flex items-center justify-center">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Absent</p>
            <p className="text-xl font-bold text-[#111827]">{counts.absent}</p>
          </div>
        </Card>
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Roll No.</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#64748B]">
                    No students found for {classGrade} - {section}.
                  </td>
                </tr>
              ) : (
                rows.map(({ student, status, remarks }) => (
                  <tr key={student.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar initials={student.avatar} className="w-8 h-8" />
                        <div>
                          <p className="font-semibold text-[#111827]">
                            {student.name}
                          </p>
                          <p className="text-xs text-[#64748B]">{student.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#64748B]">
                      {student.rollNumber}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#64748B]">
                      {selectedDate}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          status === "Present"
                            ? "success"
                            : status === "Late"
                            ? "warning"
                            : "danger"
                        }
                      >
                        {status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#64748B]">
                      {remarks}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

