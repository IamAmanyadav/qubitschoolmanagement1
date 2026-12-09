"use client";

import React, { useState, useMemo } from "react";
import { Clock, MapPin, Pencil, Plus, Trash2, User } from "lucide-react";
import { useEduManage } from "@/lib/store";
import { TimetableSlot } from "@/lib/types";
import {
  Badge,
  Button,
  Card,
  Input,
  Select,
} from "@/components/ui/primitives";
import { ConfirmDialog, Modal } from "@/components/ui/overlays";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const;
const PERIODS = [
  { label: "Period 1", defaultTime: "09:00 - 09:50" },
  { label: "Period 2", defaultTime: "10:00 - 10:50" },
  { label: "Period 3", defaultTime: "11:10 - 12:00" },
  { label: "Period 4", defaultTime: "12:10 - 01:00" },
  { label: "Period 5", defaultTime: "02:00 - 02:50" },
  { label: "Period 6", defaultTime: "03:00 - 03:50" },
];

export default function AdminTimetablePage() {
  const {
    timetable,
    teachers,
    classes,
    addTimetableSlot,
    updateTimetableSlot,
    deleteTimetableSlot,
  } = useEduManage();

  const [classGrade, setClassGrade] = useState("Grade 10");
  const [section, setSection] = useState("A");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<TimetableSlot | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TimetableSlot | null>(null);

  const [day, setDay] = useState<TimetableSlot["day"]>("Monday");
  const [period, setPeriod] = useState("Period 1");
  const [time, setTime] = useState("09:00 - 09:50");
  const [subject, setSubject] = useState("Mathematics");
  const [teacherId, setTeacherId] = useState(teachers[0]?.id || "TEA-2001");
  const [room, setRoom] = useState("Room 201");

  const filtered = useMemo(
    () =>
      timetable
        .filter((t) => t.classGrade === classGrade && t.section === section)
        .sort((a, b) => a.period.localeCompare(b.period)),
    [timetable, classGrade, section]
  );

  const openAdd = (presetDay?: TimetableSlot["day"]) => {
    setEditingSlot(null);
    setDay(presetDay || "Monday");
    setPeriod("Period 1");
    setTime("09:00 - 09:50");
    setSubject("Mathematics");
    setTeacherId(teachers[0]?.id || "TEA-2001");
    setRoom("Room 201");
    setModalOpen(true);
  };

  const openEdit = (slot: TimetableSlot) => {
    setEditingSlot(slot);
    setDay(slot.day);
    setPeriod(slot.period);
    setTime(slot.time);
    setSubject(slot.subject);
    setTeacherId(slot.teacherId);
    setRoom(slot.room);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const teacher = teachers.find((t) => t.id === teacherId);
    const payload = {
      day,
      period,
      time: time.trim(),
      classGrade,
      section,
      subject,
      teacherId: teacher?.id || teacherId,
      teacherName: teacher?.name || "Dr. Eleanor Vance",
      room: room.trim() || "Room 201",
    };

    if (editingSlot) {
      updateTimetableSlot(editingSlot.id, payload);
    } else {
      addTimetableSlot(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#111827]">
            Weekly Class Timetable
          </h2>
          <p className="text-sm text-[#64748B]">
            Create, adjust, or remove period schedules across classes and sections.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            value={classGrade}
            onChange={(e) => setClassGrade(e.target.value)}
          >
            {classes.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select value={section} onChange={(e) => setSection(e.target.value)}>
            {(
              classes.find((c) => c.name === classGrade)?.sections || ["A", "B"]
            ).map((sec) => (
              <option key={sec} value={sec}>
                Section {sec}
              </option>
            ))}
          </Select>
          <Button onClick={() => openAdd()}>
            <Plus className="w-4 h-4" /> Add Period
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {DAYS.map((d) => {
          const slots = filtered.filter((s) => s.day === d);
          return (
            <Card key={d} className="p-4 flex flex-col justify-between space-y-3">
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
                  <h3 className="text-sm font-bold text-[#111827]">{d}</h3>
                  <Badge variant="default">{slots.length} periods</Badge>
                </div>
                {slots.length === 0 ? (
                  <p className="text-xs text-[#94A3B8] py-4 text-center">
                    No periods scheduled.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {slots.map((slot) => (
                      <div
                        key={slot.id}
                        className="p-3 rounded-[10px] bg-[#F8FAFC] space-y-1.5 group"
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono text-[#2563EB]">
                          <span>{slot.period}</span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(slot)}
                              className="p-1 rounded text-[#64748B] hover:text-[#2563EB] hover:bg-white cursor-pointer"
                              title="Adjust Period"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(slot)}
                              className="p-1 rounded text-[#64748B] hover:text-rose-600 hover:bg-white cursor-pointer"
                              title="Remove Period"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs font-bold text-[#111827]">
                          {slot.subject}
                        </p>
                        <p className="text-[11px] text-[#64748B] flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {slot.time}
                        </p>
                        <p className="text-[11px] text-[#64748B] flex items-center gap-1">
                          <User className="w-3 h-3" /> {slot.teacherName}
                        </p>
                        <p className="text-[11px] text-[#64748B] flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {slot.room}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => openAdd(d)}
                className="w-full py-1.5 rounded-lg border border-dashed border-[#CBD5E1] text-[11px] font-medium text-[#64748B] hover:text-[#2563EB] hover:border-[#2563EB] transition-colors flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add to {d}
              </button>
            </Card>
          );
        })}
      </div>

      {/* Add / Adjust Period Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editingSlot
            ? `Adjust Period — ${classGrade} ${section}`
            : `Schedule Period — ${classGrade} ${section}`
        }
        description="Changes reflect immediately in Teacher and Parent timetables."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Day
              </label>
              <Select
                className="w-full"
                value={day}
                onChange={(e) =>
                  setDay(e.target.value as TimetableSlot["day"])
                }
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Period
              </label>
              <Select
                className="w-full"
                value={period}
                onChange={(e) => {
                  const val = e.target.value;
                  setPeriod(val);
                  const found = PERIODS.find((p) => p.label === val);
                  if (found && !editingSlot) setTime(found.defaultTime);
                }}
              >
                {PERIODS.map((p) => (
                  <option key={p.label} value={p.label}>
                    {p.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Time Slot *
              </label>
              <Input
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="09:00 - 09:50"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Room / Lab *
              </label>
              <Input
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="Room 201"
                required
              />
            </div>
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
              <option value="History">History</option>
              <option value="Physical Education">Physical Education</option>
            </Select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#111827] mb-1">
              Assigned Teacher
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

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {editingSlot ? "Save Adjustment" : "Add Period"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteTimetableSlot(deleteTarget.id)}
        title="Remove Timetable Period"
        description={
          deleteTarget
            ? `Remove ${deleteTarget.subject} (${deleteTarget.day}, ${deleteTarget.period}) from ${classGrade}-${section}?`
            : ""
        }
      />
    </div>
  );
}
