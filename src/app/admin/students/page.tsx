"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Phone,
  Mail,
  MapPin,
  User,
  Printer,
} from "lucide-react";
import { useEduManage } from "@/lib/store";
import { FeeStatus, Student } from "@/lib/types";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Input,
  Select,
} from "@/components/ui/primitives";
import { ConfirmDialog, Modal } from "@/components/ui/overlays";
import { ReportCardModal } from "@/components/ui/PrintPreviewModal";
import { calculateGrade, formatCurrency } from "@/lib/utils";

const EMPTY_FORM = {
  name: "",
  email: "",
  classGrade: "Grade 10",
  section: "A",
  rollNumber: "",
  dateOfBirth: "2011-05-15",
  gender: "Male" as Student["gender"],
  address: "",
  parentName: "",
  parentEmail: "",
  parentPhone: "",
  parentOccupation: "",
  attendancePercentage: 95,
  feeStatus: "Paid" as FeeStatus,
  admissionDate: "2026-08-15",
  bloodGroup: "O+",
};

export default function AdminStudentsPage() {
  const {
    students,
    classes,
    attendance,
    marks,
    fees,
    addStudent,
    updateStudent,
    deleteStudent,
  } = useEduManage();

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [feeFilter, setFeeFilter] = useState("All");

  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formState, setFormState] = useState(EMPTY_FORM);

  const [profileStudent, setProfileStudent] = useState<Student | null>(null);
  const [reportCardStudent, setReportCardStudent] = useState<Student | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const q = search.toLowerCase();
      const matchesSearch =
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.parentName.toLowerCase().includes(q);
      const matchesClass = classFilter === "All" || s.classGrade === classFilter;
      const matchesFee = feeFilter === "All" || s.feeStatus === feeFilter;
      return matchesSearch && matchesClass && matchesFee;
    });
  }, [students, search, classFilter, feeFilter]);

  const openAdd = () => {
    setEditingStudent(null);
    setFormState(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (s: Student) => {
    setEditingStudent(s);
    setFormState({
      name: s.name,
      email: s.email,
      classGrade: s.classGrade,
      section: s.section,
      rollNumber: s.rollNumber,
      dateOfBirth: s.dateOfBirth,
      gender: s.gender,
      address: s.address,
      parentName: s.parentName,
      parentEmail: s.parentEmail,
      parentPhone: s.parentPhone,
      parentOccupation: s.parentOccupation,
      attendancePercentage: s.attendancePercentage,
      feeStatus: s.feeStatus,
      admissionDate: s.admissionDate,
      bloodGroup: s.bloodGroup,
    });
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStudent) {
      updateStudent(editingStudent.id, formState);
    } else {
      addStudent(formState);
    }
    setFormOpen(false);
  };

  const profileAttendance = useMemo(() => {
    if (!profileStudent) return [];
    return attendance.filter((a) => a.studentId === profileStudent.id);
  }, [attendance, profileStudent]);

  const profileMarks = useMemo(() => {
    if (!profileStudent) return [];
    return marks.filter((m) => m.studentId === profileStudent.id);
  }, [marks, profileStudent]);

  const profileFees = useMemo(() => {
    if (!profileStudent) return [];
    return fees.filter((f) => f.studentId === profileStudent.id);
  }, [fees, profileStudent]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#111827]">Student Management</h2>
          <p className="text-sm text-[#64748B]">
            Manage student enrollments, profiles, parent contacts, and fee status.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="w-4 h-4" /> Add Student
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-3" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, ID, or parent..."
              className="pl-9"
            />
          </div>
          <Select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
          >
            <option value="All">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select
            value={feeFilter}
            onChange={(e) => setFeeFilter(e.target.value)}
          >
            <option value="All">All Fee Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
          </Select>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Student ID</th>
                <th className="py-3.5 px-4">Class &amp; Section</th>
                <th className="py-3.5 px-4">Parent Contact</th>
                <th className="py-3.5 px-4">Attendance</th>
                <th className="py-3.5 px-4">Fee Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#64748B]">
                    No students match the selected filters.
                  </td>
                </tr>
              ) : (
                filtered.map((student) => (
                  <tr
                    key={student.id}
                    className="hover:bg-[#F8FAFC] transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar initials={student.avatar} className="w-9 h-9" />
                        <div>
                          <p className="font-semibold text-[#111827]">
                            {student.name}
                          </p>
                          <p className="text-xs text-[#64748B]">{student.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#64748B]">
                      {student.id}
                    </td>
                    <td className="py-3.5 px-4 text-[#111827]">
                      {student.classGrade} - {student.section}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-xs font-medium text-[#111827]">
                        {student.parentName}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {student.parentPhone}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#2563EB] rounded-full"
                            style={{ width: `${student.attendancePercentage}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-[#111827]">
                          {student.attendancePercentage}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          student.feeStatus === "Paid"
                            ? "success"
                            : student.feeStatus === "Overdue"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {student.feeStatus}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setProfileStudent(student)}
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#2563EB] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
                          title="View Profile"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEdit(student)}
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#111827] hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Edit Student"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(student)}
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Delete Student"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add / Edit Student Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingStudent ? "Edit Student Record" : "Enroll New Student"}
        description="Fill in student and guardian details."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Full Name *
              </label>
              <Input
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Student Email *
              </label>
              <Input
                type="email"
                value={formState.email}
                onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Class
              </label>
              <Select
                className="w-full"
                value={formState.classGrade}
                onChange={(e) =>
                  setFormState({ ...formState, classGrade: e.target.value })
                }
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Section
              </label>
              <Select
                className="w-full"
                value={formState.section}
                onChange={(e) =>
                  setFormState({ ...formState, section: e.target.value })
                }
              >
                {(
                  classes.find((c) => c.name === formState.classGrade)?.sections || [
                    "A",
                    "B",
                  ]
                ).map((sec) => (
                  <option key={sec} value={sec}>
                    Section {sec}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Parent / Guardian Name *
              </label>
              <Input
                value={formState.parentName}
                onChange={(e) =>
                  setFormState({ ...formState, parentName: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Parent Phone *
              </label>
              <Input
                value={formState.parentPhone}
                onChange={(e) =>
                  setFormState({ ...formState, parentPhone: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Fee Status
              </label>
              <Select
                className="w-full"
                value={formState.feeStatus}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    feeStatus: e.target.value as FeeStatus,
                  })
                }
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Overdue">Overdue</option>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Address
              </label>
              <Input
                value={formState.address}
                onChange={(e) =>
                  setFormState({ ...formState, address: e.target.value })
                }
                placeholder="Street, City, ZIP"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setFormOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {editingStudent ? "Save Changes" : "Enroll Student"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Student Profile Modal */}
      <Modal
        open={Boolean(profileStudent)}
        onClose={() => setProfileStudent(null)}
        title="Student Comprehensive Profile"
        description={
          profileStudent
            ? `${profileStudent.id} • ${profileStudent.classGrade} - ${profileStudent.section}`
            : ""
        }
        maxWidth="max-w-3xl"
      >
        {profileStudent && (
          <div className="space-y-6">
            {/* Personal & Guardian Info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="flex items-center gap-3.5">
                <Avatar
                  initials={profileStudent.avatar}
                  className="w-12 h-12 text-base"
                />
                <div>
                  <h4 className="text-base font-bold text-[#111827]">
                    {profileStudent.name}
                  </h4>
                  <p className="text-xs text-[#64748B]">
                    Roll #{profileStudent.rollNumber} &bull; DOB:{" "}
                    {profileStudent.dateOfBirth} &bull; Blood:{" "}
                    {profileStudent.bloodGroup}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="default">
                  Attendance: {profileStudent.attendancePercentage}%
                </Badge>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setReportCardStudent(profileStudent)}
                >
                  <Printer className="w-3.5 h-3.5" /> Report Card
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-[10px] border border-[#E2E8F0] space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Personal Information
                </p>
                <p className="text-xs text-[#111827] flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#2563EB]" />{" "}
                  {profileStudent.email}
                </p>
                <p className="text-xs text-[#111827] flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#2563EB]" />{" "}
                  {profileStudent.address || "Oakridge, CA"}
                </p>
                <p className="text-xs text-[#64748B]">
                  Admitted: {profileStudent.admissionDate}
                </p>
              </div>
              <div className="p-4 rounded-[10px] border border-[#E2E8F0] space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Parent / Guardian Details
                </p>
                <p className="text-xs font-semibold text-[#111827] flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-[#2563EB]" />{" "}
                  {profileStudent.parentName}
                </p>
                <p className="text-xs text-[#111827] flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#2563EB]" />{" "}
                  {profileStudent.parentPhone}
                </p>
                <p className="text-xs text-[#64748B]">
                  {profileStudent.parentOccupation || "Guardian"}
                </p>
              </div>
            </div>

            {/* Exam Marks */}
            <div>
              <h5 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                Examination Marks
              </h5>
              {profileMarks.length === 0 ? (
                <p className="text-xs text-[#64748B]">
                  No examination marks recorded yet.
                </p>
              ) : (
                <div className="border border-[#E2E8F0] rounded-[10px] overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B]">
                      <tr>
                        <th className="py-2 px-3">Subject</th>
                        <th className="py-2 px-3">Exam</th>
                        <th className="py-2 px-3">Score</th>
                        <th className="py-2 px-3">Grade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {profileMarks.map((m) => {
                        const pct = Math.round((m.marksObtained / m.maxMarks) * 100);
                        const g = calculateGrade(pct);
                        return (
                          <tr key={m.id}>
                            <td className="py-2 px-3 font-medium text-[#111827]">
                              {m.subject}
                            </td>
                            <td className="py-2 px-3 text-[#64748B]">{m.examType}</td>
                            <td className="py-2 px-3 font-semibold">
                              {m.marksObtained} / {m.maxMarks}
                            </td>
                            <td className="py-2 px-3">
                              <span
                                className={`px-2 py-0.5 rounded-full border text-[11px] font-semibold ${g.color}`}
                              >
                                {g.grade}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Attendance & Fee History */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h5 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                  Recent Attendance History
                </h5>
                <div className="space-y-1.5">
                  {profileAttendance.slice(0, 4).map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
                    >
                      <span>{a.date}</span>
                      <Badge
                        variant={
                          a.status === "Present"
                            ? "success"
                            : a.status === "Late"
                              ? "warning"
                              : "danger"
                        }
                      >
                        {a.status}
                      </Badge>
                    </div>
                  ))}
                  {profileAttendance.length === 0 && (
                    <p className="text-xs text-[#64748B]">No records yet.</p>
                  )}
                </div>
              </div>

              <div>
                <h5 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                  Fee Payment History
                </h5>
                <div className="space-y-1.5">
                  {profileFees.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
                    >
                      <div>
                        <p className="font-medium text-[#111827]">{f.term}</p>
                        <p className="text-[11px] text-[#64748B]">
                          Paid {formatCurrency(f.paidAmount)} /{" "}
                          {formatCurrency(f.totalAmount)}
                        </p>
                      </div>
                      <Badge
                        variant={
                          f.status === "Paid"
                            ? "success"
                            : f.status === "Overdue"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {f.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteStudent(deleteTarget.id)}
        title="Delete Student Record"
        description={
          deleteTarget
            ? `Are you sure you want to remove ${deleteTarget.name} (${deleteTarget.id})? This will also remove their fee record in the demo.`
            : ""
        }
      />

      <ReportCardModal
        student={reportCardStudent}
        marks={marks}
        onClose={() => setReportCardStudent(null)}
      />
    </div>
  );
}

