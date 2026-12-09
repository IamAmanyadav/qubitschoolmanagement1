"use client";

import React, { useState } from "react";
import { Layers, Plus, Pencil, Trash2, Users } from "lucide-react";
import { useEduManage } from "@/lib/store";
import { SchoolClass } from "@/lib/types";
import {
  Badge,
  Button,
  Card,
  Input,
  Select,
} from "@/components/ui/primitives";
import { ConfirmDialog, Modal } from "@/components/ui/overlays";

export default function AdminClassesPage() {
  const {
    classes,
    students,
    teachers,
    addSchoolClass,
    updateSchoolClass,
    deleteSchoolClass,
  } = useEduManage();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<SchoolClass | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SchoolClass | null>(null);

  const [name, setName] = useState("");
  const [sectionsInput, setSectionsInput] = useState("A, B");
  const [classTeacher, setClassTeacher] = useState(teachers[0]?.name || "");
  const [capacity, setCapacity] = useState(60);

  const openAdd = () => {
    setEditingClass(null);
    setName("");
    setSectionsInput("A, B");
    setClassTeacher(teachers[0]?.name || "");
    setCapacity(60);
    setModalOpen(true);
  };

  const openEdit = (cls: SchoolClass) => {
    setEditingClass(cls);
    setName(cls.name);
    setSectionsInput(cls.sections.join(", "));
    setClassTeacher(cls.classTeacher || "");
    setCapacity(cls.capacity);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedSections = Array.from(
      new Set(
        sectionsInput
          .split(",")
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean)
      )
    );
    const payload = {
      name: name.trim(),
      sections: parsedSections.length > 0 ? parsedSections : ["A"],
      classTeacher: classTeacher || undefined,
      capacity: Number(capacity) || 60,
    };

    if (editingClass) {
      updateSchoolClass(editingClass.id, payload);
    } else {
      addSchoolClass(payload);
    }
    setModalOpen(false);
  };

  const totalSections = classes.reduce((s, c) => s + c.sections.length, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#111827]">
            Classes, Grades &amp; Sections
          </h2>
          <p className="text-sm text-[#64748B]">
            Add or edit school grades and sections. Changes automatically sync to Students, Subjects, Attendance, and Timetable.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="w-4 h-4" /> Add Class / Grade
        </Button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-[10px] bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Total Classes / Grades</p>
            <p className="text-xl font-bold text-[#111827]">{classes.length}</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-[10px] bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Total Active Sections</p>
            <p className="text-xl font-bold text-[#111827]">{totalSections}</p>
          </div>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[#64748B]">Total Capacity</p>
          <p className="text-xl font-bold text-[#111827] mt-1">
            {classes.reduce((s, c) => s + c.capacity, 0)} Seats
          </p>
        </Card>
      </div>

      {/* Classes Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                <th className="py-3.5 px-5">Class / Grade</th>
                <th className="py-3.5 px-4">Sections</th>
                <th className="py-3.5 px-4">Class Teacher</th>
                <th className="py-3.5 px-4">Enrolled / Capacity</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {classes.map((cls) => {
                const enrolled = students.filter(
                  (s) => s.classGrade === cls.name
                ).length;

                return (
                  <tr key={cls.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3.5 px-5 font-bold text-[#111827]">
                      {cls.name}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {cls.sections.map((sec) => (
                          <Badge key={sec} variant="default">
                            Section {sec}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#64748B]">
                      {cls.classTeacher || "Unassigned"}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-[#111827]">
                      {enrolled} / {cls.capacity}
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEdit(cls)}
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </Button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cls)}
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Delete Class"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add / Edit Class Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingClass ? `Edit ${editingClass.name}` : "Add Class / Grade"}
        description="Define grade name and comma-separated sections (e.g., A, B, C)."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#111827] mb-1">
              Class / Grade Name *
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Grade 11 or Nursery"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#111827] mb-1">
              Sections (comma separated) *
            </label>
            <Input
              value={sectionsInput}
              onChange={(e) => setSectionsInput(e.target.value)}
              placeholder="e.g., A, B, C"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Class Teacher
              </label>
              <Select
                className="w-full"
                value={classTeacher}
                onChange={(e) => setClassTeacher(e.target.value)}
              >
                <option value="">Unassigned</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Seat Capacity
              </label>
              <Input
                type="number"
                min={10}
                max={500}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {editingClass ? "Save Changes" : "Add Class"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteSchoolClass(deleteTarget.id)}
        title="Delete Class / Grade"
        description={
          deleteTarget
            ? `Remove ${deleteTarget.name} (${deleteTarget.sections.join(", ")}) from the school structure?`
            : ""
        }
      />
    </div>
  );
}

