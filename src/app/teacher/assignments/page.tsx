"use client";

import React, { useState } from "react";
import { ClipboardList, Plus, Trash2, CheckCircle2, Clock } from "lucide-react";
import { useEduManage } from "@/lib/store";
import { AssignmentSubmission } from "@/lib/types";
import {
  Badge,
  Button,
  Card,
  Input,
  Select,
} from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlays";

export default function TeacherAssignmentsPage() {
  const {
    assignments,
    addAssignment,
    updateAssignmentSubmission,
    deleteAssignment,
  } = useEduManage();

  const [openModal, setOpenModal] = useState(false);
  const [title, setTitle] = useState("");
  const [classGrade, setClassGrade] = useState("Grade 10");
  const [section, setSection] = useState("A");
  const [subject, setSubject] = useState("Mathematics");
  const [dueDate, setDueDate] = useState("2026-12-18");
  const [maxMarks, setMaxMarks] = useState(25);
  const [description, setDescription] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    addAssignment({
      title: title.trim(),
      classGrade,
      section,
      subject,
      dueDate,
      maxMarks: Number(maxMarks) || 20,
      description: description.trim() || "Complete and submit before due date.",
    });
    setTitle("");
    setDescription("");
    setOpenModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#111827]">
            Student Assignments
          </h2>
          <p className="text-sm text-[#64748B]">
            Create class assignments, track student submissions, and grade coursework.
          </p>
        </div>
        <Button onClick={() => setOpenModal(true)}>
          <Plus className="w-4 h-4" /> Create Assignment
        </Button>
      </div>

      <div className="space-y-5">
        {assignments.map((asg) => {
          const submittedCount = asg.submissions.filter(
            (s) => s.status === "Submitted" || s.status === "Graded"
          ).length;

          return (
            <Card key={asg.id} className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="default">
                      {asg.classGrade} - {asg.section}
                    </Badge>
                    <Badge variant="neutral">{asg.subject}</Badge>
                    <span className="text-xs font-mono text-[#64748B]">
                      Due: {asg.dueDate} &bull; Max Marks: {asg.maxMarks}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#111827] mt-2 flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-[#2563EB]" />
                    <span>{asg.title}</span>
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1">
                    {asg.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="success">
                    {submittedCount} / {asg.submissions.length} Submitted
                  </Badge>
                  <button
                    onClick={() => deleteAssignment(asg.id)}
                    className="p-1.5 rounded-lg text-[#64748B] hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Delete Assignment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Student Submissions Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="text-[11px] uppercase tracking-wider text-[#64748B] border-b border-[#E2E8F0]">
                      <th className="py-2 px-3">Student</th>
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 px-3">Submitted Date</th>
                      <th className="py-2 px-3">Score</th>
                      <th className="py-2 px-3 text-right">Update</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {asg.submissions.map((sub) => (
                      <tr key={sub.studentId}>
                        <td className="py-2.5 px-3 font-semibold text-[#111827]">
                          {sub.studentName}{" "}
                          <span className="font-mono font-normal text-[#64748B]">
                            ({sub.studentId})
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <Badge
                            variant={
                              sub.status === "Graded"
                                ? "success"
                                : sub.status === "Submitted"
                                ? "default"
                                : "warning"
                            }
                          >
                            {sub.status === "Pending" ? (
                              <Clock className="w-3 h-3 mr-1" />
                            ) : (
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                            )}
                            {sub.status}
                          </Badge>
                        </td>
                        <td className="py-2.5 px-3 text-[#64748B]">
                          {sub.submittedAt || "—"}
                        </td>
                        <td className="py-2.5 px-3">
                          <Input
                            type="number"
                            min={0}
                            max={asg.maxMarks}
                            value={sub.score ?? ""}
                            placeholder={`/${asg.maxMarks}`}
                            onChange={(e) =>
                              updateAssignmentSubmission(asg.id, sub.studentId, {
                                score: Number(e.target.value),
                                status: "Graded",
                                submittedAt:
                                  sub.submittedAt ||
                                  new Date().toISOString().slice(0, 10),
                              })
                            }
                            className="w-20 h-7 text-xs"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <Select
                            className="h-7 text-xs"
                            value={sub.status}
                            onChange={(e) =>
                              updateAssignmentSubmission(asg.id, sub.studentId, {
                                status: e.target
                                  .value as AssignmentSubmission["status"],
                                submittedAt:
                                  e.target.value !== "Pending"
                                    ? sub.submittedAt ||
                                      new Date().toISOString().slice(0, 10)
                                    : undefined,
                              })
                            }
                          >
                            <option value="Pending">Pending</option>
                            <option value="Submitted">Submitted</option>
                            <option value="Graded">Graded</option>
                          </Select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Create Assignment Modal */}
      <Modal
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Create Student Assignment"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#111827] mb-1">
              Assignment Title *
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Coordinate Geometry Worksheet"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Class
              </label>
              <Select
                className="w-full"
                value={classGrade}
                onChange={(e) => setClassGrade(e.target.value)}
              >
                <option value="Grade 10">Grade 10</option>
                <option value="Grade 9">Grade 9</option>
                <option value="Grade 8">Grade 8</option>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Section
              </label>
              <Select
                className="w-full"
                value={section}
                onChange={(e) => setSection(e.target.value)}
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Subject
              </label>
              <Select
                className="w-full"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              >
                <option value="Mathematics">Mathematics</option>
                <option value="Science">Science</option>
                <option value="English">English</option>
                <option value="Computer Science">Computer Science</option>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Due Date
              </label>
              <Input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#111827] mb-1">
              Max Marks
            </label>
            <Input
              type="number"
              min={5}
              max={100}
              value={maxMarks}
              onChange={(e) => setMaxMarks(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#111827] mb-1">
              Instructions
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Assignment instructions..."
              className="w-full p-3 text-sm bg-white border border-[#E2E8F0] rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpenModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Create Assignment</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

