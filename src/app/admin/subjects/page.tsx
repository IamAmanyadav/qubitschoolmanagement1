"use client";

import React, { useState, useMemo } from "react";
import {
  BookMarked,
  Plus,
  Search,
  Globe,
  FileEdit,
  Trash2,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronRight,
  Layers,
} from "lucide-react";
import { useEduManage } from "@/lib/store";
import { SubjectItem, SyllabusUnit } from "@/lib/types";
import {
  Badge,
  Button,
  Card,
  Input,
  Select,
} from "@/components/ui/primitives";
import { ConfirmDialog, Modal } from "@/components/ui/overlays";

const ALL_GRADES = [
  "Grade 1",
  "Grade 2",
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
];

export default function AdminSubjectsPage() {
  const {
    subjects,
    teachers,
    classes,
    addSubject,
    assignSubjectTeacher,
    updateSubjectSyllabus,
    togglePublishSyllabus,
    deleteSubject,
  } = useEduManage();

  const gradeNames = useMemo(() => classes.map((c) => c.name), [classes]);

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("2026-2027");
  const [expandedSyllabusId, setExpandedSyllabusId] = useState<string | null>(null);

  // Add Subject Modal
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [classGrade, setClassGrade] = useState("Grade 1");
  const [academicYear, setAcademicYear] = useState("2026-2027");
  const [teacherId, setTeacherId] = useState(teachers[0]?.id || "TEA-2001");
  const [description, setDescription] = useState("");

  // Edit Syllabus Modal
  const [syllabusTarget, setSyllabusTarget] = useState<SubjectItem | null>(null);
  const [unitsDraft, setUnitsDraft] = useState<SyllabusUnit[]>([]);
  const [newUnitTitle, setNewUnitTitle] = useState("");
  const [newUnitTerm, setNewUnitTerm] = useState<"Term 1" | "Term 2">("Term 1");
  const [newUnitTopics, setNewUnitTopics] = useState("");

  // Delete Subject Confirm
  const [deleteTarget, setDeleteTarget] = useState<SubjectItem | null>(null);

  const filtered = useMemo(() => {
    return subjects.filter((s) => {
      const q = search.toLowerCase();
      const matchesSearch =
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.teacherName.toLowerCase().includes(q);
      const matchesClass = classFilter === "All" || s.classGrade === classFilter;
      const matchesYear = s.academicYear === yearFilter;
      return matchesSearch && matchesClass && matchesYear;
    });
  }, [subjects, search, classFilter, yearFilter]);

  // Group subjects cleanly by dynamic Grade list
  const groupedByGrade = useMemo(() => {
    const groups: { grade: string; items: SubjectItem[] }[] = [];
    for (const grade of gradeNames) {
      const items = filtered.filter((s) => s.classGrade === grade);
      if (items.length > 0) {
        groups.push({ grade, items });
      }
    }
    return groups;
  }, [filtered, gradeNames]);

  const openAddForGrade = (presetGrade?: string) => {
    setClassGrade(presetGrade || "Grade 1");
    setName("");
    setCode("");
    setDescription("");
    setAddOpen(true);
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const teacher = teachers.find((t) => t.id === teacherId);
    addSubject({
      name: name.trim(),
      code: code.trim().toUpperCase(),
      classGrade,
      academicYear,
      teacherId: teacher?.id || "TEA-2001",
      teacherName: teacher?.name || "Dr. Eleanor Vance",
      description: description.trim() || "Core curriculum subject.",
      syllabusPublished: false,
      units: [],
    });
    setAddOpen(false);
  };

  const openSyllabusEditor = (sub: SubjectItem) => {
    setSyllabusTarget(sub);
    setUnitsDraft(sub.units);
    setNewUnitTitle("");
    setNewUnitTopics("");
  };

  const handleAddUnit = () => {
    if (!newUnitTitle.trim()) return;
    const topics = newUnitTopics
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    setUnitsDraft((prev) => [
      ...prev,
      {
        id: `U-${Date.now()}`,
        title: newUnitTitle.trim(),
        term: newUnitTerm,
        topics: topics.length > 0 ? topics : ["Core Concepts"],
      },
    ]);
    setNewUnitTitle("");
    setNewUnitTopics("");
  };

  const handleRemoveUnit = (id: string) => {
    setUnitsDraft((prev) => prev.filter((u) => u.id !== id));
  };

  const handleSaveSyllabus = () => {
    if (!syllabusTarget) return;
    updateSubjectSyllabus(syllabusTarget.id, unitsDraft);
    setSyllabusTarget(null);
  };

  const publishedCount = filtered.filter((s) => s.syllabusPublished).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#111827]">
            Subjects &amp; Syllabus by Class
          </h2>
          <p className="text-sm text-[#64748B]">
            Organized class-by-class view of subjects, syllabus units, assigned teachers, and publication status.
          </p>
        </div>
        <Button onClick={() => openAddForGrade()}>
          <Plus className="w-4 h-4" /> Add Subject
        </Button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-[10px] bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
            <BookMarked className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Total Subjects ({yearFilter})</p>
            <p className="text-xl font-bold text-[#111827]">{filtered.length}</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-[10px] bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Published Syllabi</p>
            <p className="text-xl font-bold text-[#111827]">{publishedCount}</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-[10px] bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Draft Syllabi</p>
            <p className="text-xl font-bold text-[#111827]">
              {filtered.length - publishedCount}
            </p>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-3" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search subject, code, or teacher..."
              className="pl-9"
            />
          </div>
          <Select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
          >
            <option value="All">All Classes</option>
            {gradeNames.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </Select>
          <Select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
          >
            <option value="2026-2027">Academic Year 2026–2027</option>
            <option value="2025-2026">Academic Year 2025–2026</option>
          </Select>
        </div>
      </Card>

      {/* Class-by-Class Clean Tables */}
      {groupedByGrade.length === 0 ? (
        <Card className="p-10 text-center text-sm text-[#64748B]">
          No subjects found for the selected academic year and class.
        </Card>
      ) : (
        <div className="space-y-6">
          {groupedByGrade.map(({ grade, items }) => {
            const gradePublished = items.filter((i) => i.syllabusPublished).length;
            return (
              <Card key={grade} className="overflow-hidden">
                {/* Class Header */}
                <div className="px-5 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <h3 className="text-base font-bold text-[#0F172A]">
                      {grade}
                    </h3>
                    <Badge variant="default">{items.length} Subjects</Badge>
                    <span className="text-xs text-[#64748B]">
                      {gradePublished} / {items.length} syllabi published
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openAddForGrade(grade)}
                  >
                    <Plus className="w-3.5 h-3.5" /> Add to {grade}
                  </Button>
                </div>

                {/* Clean Subject Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                        <th className="py-3 px-5">Subject</th>
                        <th className="py-3 px-4">Assigned Teacher</th>
                        <th className="py-3 px-4">Syllabus</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] text-sm">
                      {items.map((sub) => {
                        const isExpanded = expandedSyllabusId === sub.id;
                        return (
                          <React.Fragment key={sub.id}>
                            <tr className="hover:bg-[#F8FAFC]/80 transition-colors">
                              <td className="py-3.5 px-5">
                                <div className="flex items-center gap-2">
                                  <span className="text-[11px] font-mono font-semibold text-[#2563EB] bg-[#EFF6FF] px-2 py-0.5 rounded">
                                    {sub.code}
                                  </span>
                                  <span className="font-semibold text-[#111827]">
                                    {sub.name}
                                  </span>
                                </div>
                                <p className="text-xs text-[#64748B] mt-0.5 line-clamp-1">
                                  {sub.description}
                                </p>
                              </td>

                              <td className="py-3.5 px-4">
                                <Select
                                  className="h-8 text-xs w-48"
                                  value={sub.teacherId}
                                  onChange={(e) =>
                                    assignSubjectTeacher(sub.id, e.target.value)
                                  }
                                >
                                  {teachers.map((t) => (
                                    <option key={t.id} value={t.id}>
                                      {t.name}
                                    </option>
                                  ))}
                                </Select>
                              </td>

                              <td className="py-3.5 px-4">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedSyllabusId(
                                      isExpanded ? null : sub.id
                                    )
                                  }
                                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                                >
                                  {isExpanded ? (
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  ) : (
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  )}
                                  <span>{sub.units.length} Units</span>
                                </button>
                              </td>

                              <td className="py-3.5 px-4">
                                <Badge
                                  variant={
                                    sub.syllabusPublished ? "success" : "warning"
                                  }
                                >
                                  {sub.syllabusPublished ? "Published" : "Draft"}
                                </Badge>
                              </td>

                              <td className="py-3.5 px-5">
                                <div className="flex items-center justify-end gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => openSyllabusEditor(sub)}
                                  >
                                    <FileEdit className="w-3.5 h-3.5" /> Edit
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant={
                                      sub.syllabusPublished
                                        ? "outline"
                                        : "primary"
                                    }
                                    onClick={() =>
                                      togglePublishSyllabus(
                                        sub.id,
                                        !sub.syllabusPublished
                                      )
                                    }
                                  >
                                    <Globe className="w-3.5 h-3.5" />
                                    {sub.syllabusPublished
                                      ? "Unpublish"
                                      : "Publish"}
                                  </Button>
                                  <button
                                    type="button"
                                    onClick={() => setDeleteTarget(sub)}
                                    className="p-1.5 rounded-lg text-[#64748B] hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                    title="Delete Subject"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>

                            {/* Expandable Inline Syllabus View */}
                            {isExpanded && (
                              <tr className="bg-[#F8FAFC]/70">
                                <td colSpan={5} className="px-5 py-4">
                                  {sub.units.length === 0 ? (
                                    <p className="text-xs text-[#64748B]">
                                      No syllabus units added yet. Click{" "}
                                      <strong>Edit</strong> to add units.
                                    </p>
                                  ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                      {sub.units.map((u) => (
                                        <div
                                          key={u.id}
                                          className="p-3 rounded-[10px] bg-white border border-[#E2E8F0] space-y-1.5"
                                        >
                                          <span className="text-[11px] font-semibold text-[#2563EB] flex items-center gap-1">
                                            <Layers className="w-3 h-3" />{" "}
                                            {u.term}
                                          </span>
                                          <p className="text-xs font-bold text-[#111827]">
                                            {u.title}
                                          </p>
                                          <p className="text-[11px] text-[#64748B]">
                                            {u.topics.join(" • ")}
                                          </p>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add Subject Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Subject"
        description="Create a subject for a specific class and assign a teacher."
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleAddSubject} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Subject Name *
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Environmental Studies"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Subject Code *
              </label>
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g., EVS-01"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Class / Grade
              </label>
              <Select
                className="w-full"
                value={classGrade}
                onChange={(e) => setClassGrade(e.target.value)}
              >
                {gradeNames.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Academic Year
              </label>
              <Select
                className="w-full"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
              >
                <option value="2026-2027">2026-2027</option>
                <option value="2025-2026">2025-2026</option>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Assign Teacher
              </label>
              <Select
                className="w-full"
                value={teacherId}
                onChange={(e) => setTeacherId(e.target.value)}
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.subject})
                  </option>
                ))}
              </Select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Description
              </label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief overview of subject scope..."
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setAddOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Create Subject</Button>
          </div>
        </form>
      </Modal>

      {/* Edit Syllabus Modal */}
      <Modal
        open={Boolean(syllabusTarget)}
        onClose={() => setSyllabusTarget(null)}
        title={
          syllabusTarget
            ? `Syllabus — ${syllabusTarget.name} (${syllabusTarget.classGrade})`
            : "Edit Syllabus"
        }
        description="Add or remove syllabus units before publishing to Teacher and Parent portals."
        maxWidth="max-w-2xl"
      >
        <div className="space-y-5">
          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {unitsDraft.length === 0 ? (
              <p className="text-xs text-[#64748B] text-center py-4">
                No units added yet. Add your first unit below.
              </p>
            ) : (
              unitsDraft.map((u) => (
                <div
                  key={u.id}
                  className="p-3 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="default">{u.term}</Badge>
                      <p className="text-xs font-semibold text-[#111827]">
                        {u.title}
                      </p>
                    </div>
                    <p className="text-[11px] text-[#64748B] mt-1">
                      Topics: {u.topics.join(" • ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveUnit(u.id)}
                    className="p-1 text-[#64748B] hover:text-rose-600 cursor-pointer"
                    title="Remove unit"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="p-4 rounded-[10px] bg-[#EFF6FF]/60 border border-[#DBEAFE] space-y-3">
            <p className="text-xs font-semibold text-[#111827]">
              Add Syllabus Unit
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <Input
                className="sm:col-span-2 h-9 text-xs"
                value={newUnitTitle}
                onChange={(e) => setNewUnitTitle(e.target.value)}
                placeholder="Unit title (e.g., Unit 3: Probability)"
              />
              <Select
                className="h-9 text-xs"
                value={newUnitTerm}
                onChange={(e) =>
                  setNewUnitTerm(e.target.value as "Term 1" | "Term 2")
                }
              >
                <option value="Term 1">Term 1</option>
                <option value="Term 2">Term 2</option>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Input
                className="h-9 text-xs"
                value={newUnitTopics}
                onChange={(e) => setNewUnitTopics(e.target.value)}
                placeholder="Topics (comma separated, e.g., Bayes Theorem, Distributions)"
              />
              <Button type="button" size="sm" onClick={handleAddUnit}>
                <Plus className="w-3.5 h-3.5" /> Add
              </Button>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSyllabusTarget(null)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleSaveSyllabus}>
              Save Syllabus
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteSubject(deleteTarget.id)}
        title="Delete Subject"
        description={
          deleteTarget
            ? `Remove ${deleteTarget.name} (${deleteTarget.code}) from ${deleteTarget.classGrade}?`
            : ""
        }
      />
    </div>
  );
}
