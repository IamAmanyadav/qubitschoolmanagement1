"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import {
  ActivityItem,
  AssignmentItem,
  AssignmentSubmission,
  AttendanceRecord,
  AttendanceStatus,
  ExamMark,
  FeeRecord,
  FeeStatus,
  NoticeItem,
  NotificationItem,
  PTMMeeting,
  PTMStatus,
  ReviewItem,
  SchoolClass,
  Student,
  SubjectItem,
  SyllabusUnit,
  Teacher,
  TimetableSlot,
  UserRole,
} from "./types";
import {
  INITIAL_ACTIVITIES,
  INITIAL_ASSIGNMENTS,
  INITIAL_ATTENDANCE,
  INITIAL_CLASSES,
  INITIAL_FEES,
  INITIAL_MARKS,
  INITIAL_NOTICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PTMS,
  INITIAL_REVIEWS,
  INITIAL_STUDENTS,
  INITIAL_SUBJECTS,
  INITIAL_TEACHERS,
  INITIAL_TIMETABLE,
} from "./mock-data";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "error" | "info";
}

interface EduManageContextValue {
  isHydrated: boolean;
  students: Student[];
  teachers: Teacher[];
  attendance: AttendanceRecord[];
  marks: ExamMark[];
  fees: FeeRecord[];
  ptms: PTMMeeting[];
  reviews: ReviewItem[];
  subjects: SubjectItem[];
  notices: NoticeItem[];
  timetable: TimetableSlot[];
  assignments: AssignmentItem[];
  classes: SchoolClass[];
  notifications: NotificationItem[];
  activities: ActivityItem[];
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
  // Student CRUD
  addStudent: (student: Omit<Student, "id" | "avatar">) => void;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  // Teacher CRUD
  addTeacher: (teacher: Omit<Teacher, "id" | "avatar">) => void;
  updateTeacher: (id: string, updates: Partial<Teacher>) => void;
  deleteTeacher: (id: string) => void;
  // Attendance
  saveAttendanceBatch: (
    date: string,
    classGrade: string,
    section: string,
    entries: { studentId: string; status: AttendanceStatus; remarks?: string }[]
  ) => void;
  // Marks
  saveMarksBatch: (
    examType: ExamMark["examType"],
    subject: string,
    entries: { studentId: string; marksObtained: number; maxMarks: number; teacherRemarks?: string }[]
  ) => void;
  // Fees
  updateFeeStatus: (feeId: string, status: FeeStatus, paidAmount?: number) => void;
  // PTMs
  addPTM: (ptm: Omit<PTMMeeting, "id">) => void;
  updatePTMStatus: (id: string, status: PTMStatus, notes?: string) => void;
  // Reviews
  addReview: (review: Omit<ReviewItem, "id" | "date">) => void;
  replyToReview: (id: string, reply: string) => void;
  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (role: UserRole) => void;
  // Subjects & Syllabus
  addSubject: (subject: Omit<SubjectItem, "id">) => void;
  assignSubjectTeacher: (subjectId: string, teacherId: string) => void;
  updateSubjectSyllabus: (subjectId: string, units: SyllabusUnit[]) => void;
  togglePublishSyllabus: (subjectId: string, publish: boolean) => void;
  deleteSubject: (subjectId: string) => void;
  // Notices
  addNotice: (notice: Omit<NoticeItem, "id" | "date">) => void;
  deleteNotice: (noticeId: string) => void;
  // Timetable
  addTimetableSlot: (slot: Omit<TimetableSlot, "id">) => void;
  updateTimetableSlot: (id: string, updates: Partial<TimetableSlot>) => void;
  deleteTimetableSlot: (id: string) => void;
  // Assignments
  addAssignment: (assignment: Omit<AssignmentItem, "id" | "submissions">) => void;
  updateAssignmentSubmission: (
    assignmentId: string,
    studentId: string,
    updates: Partial<AssignmentSubmission>
  ) => void;
  deleteAssignment: (assignmentId: string) => void;
  // Classes & Sections
  addSchoolClass: (cls: Omit<SchoolClass, "id">) => void;
  updateSchoolClass: (id: string, updates: Partial<SchoolClass>) => void;
  deleteSchoolClass: (id: string) => void;
  // Reset demo data
  resetDemoData: () => void;
}

const EduManageContext = createContext<EduManageContextValue | null>(null);

const STORAGE_KEY = "edumanage_erp_demo_v2";

interface PersistedState {
  students: Student[];
  teachers: Teacher[];
  attendance: AttendanceRecord[];
  marks: ExamMark[];
  fees: FeeRecord[];
  ptms: PTMMeeting[];
  reviews: ReviewItem[];
  subjects: SubjectItem[];
  notices: NoticeItem[];
  timetable: TimetableSlot[];
  assignments: AssignmentItem[];
  classes: SchoolClass[];
  notifications: NotificationItem[];
  activities: ActivityItem[];
}

export function EduManageProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [teachers, setTeachers] = useState<Teacher[]>(INITIAL_TEACHERS);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [marks, setMarks] = useState<ExamMark[]>(INITIAL_MARKS);
  const [fees, setFees] = useState<FeeRecord[]>(INITIAL_FEES);
  const [ptms, setPtms] = useState<PTMMeeting[]>(INITIAL_PTMS);
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [subjects, setSubjects] = useState<SubjectItem[]>(INITIAL_SUBJECTS);
  const [notices, setNotices] = useState<NoticeItem[]>(INITIAL_NOTICES);
  const [timetable, setTimetable] = useState<TimetableSlot[]>(INITIAL_TIMETABLE);
  const [assignments, setAssignments] = useState<AssignmentItem[]>(INITIAL_ASSIGNMENTS);
  const [classes, setClasses] = useState<SchoolClass[]>(INITIAL_CLASSES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: Partial<PersistedState> = JSON.parse(raw);
        if (parsed.students) setStudents(parsed.students);
        if (parsed.teachers) setTeachers(parsed.teachers);
        if (parsed.attendance) setAttendance(parsed.attendance);
        if (parsed.marks) setMarks(parsed.marks);
        if (parsed.fees) setFees(parsed.fees);
        if (parsed.ptms) setPtms(parsed.ptms);
        if (parsed.reviews) setReviews(parsed.reviews);
        if (parsed.subjects) setSubjects(parsed.subjects);
        if (parsed.notices) setNotices(parsed.notices);
        if (parsed.timetable) setTimetable(parsed.timetable);
        if (parsed.assignments) setAssignments(parsed.assignments);
        if (parsed.classes) setClasses(parsed.classes);
        if (parsed.notifications) setNotifications(parsed.notifications);
        if (parsed.activities) setActivities(parsed.activities);
      }
    } catch {
      // Fallback to initial mock data
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      const payload: PersistedState = {
        students,
        teachers,
        attendance,
        marks,
        fees,
        ptms,
        reviews,
        subjects,
        notices,
        timetable,
        assignments,
        classes,
        notifications,
        activities,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [isHydrated, students, teachers, attendance, marks, fees, ptms, reviews, subjects, notices, timetable, assignments, classes, notifications, activities]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const pushActivity = useCallback((title: string, description: string, category: ActivityItem["category"]) => {
    setActivities((prev) => [
      {
        id: `ACT-${Date.now()}`,
        title,
        description,
        timestamp: "Just now",
        category,
      },
      ...prev.slice(0, 14),
    ]);
  }, []);

  const addStudent = useCallback(
    (student: Omit<Student, "id" | "avatar">) => {
      const nextNum = 1001 + students.length + Math.floor(Math.random() * 50);
      const initials = student.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
      const newStudent: Student = {
        ...student,
        id: `STU-${nextNum}`,
        avatar: initials || "ST",
      };
      setStudents((prev) => [newStudent, ...prev]);
      setFees((prev) => [
        {
          id: `FEE-${Date.now()}`,
          studentId: newStudent.id,
          studentName: newStudent.name,
          classGrade: newStudent.classGrade,
          section: newStudent.section,
          totalAmount: 4400,
          paidAmount: newStudent.feeStatus === "Paid" ? 4400 : 0,
          dueDate: "2026-12-30",
          status: newStudent.feeStatus,
          term: "Annual 2026",
        },
        ...prev,
      ]);
      pushActivity("New Student Added", `${newStudent.name} enrolled in ${newStudent.classGrade} - ${newStudent.section}`, "student");
      addToast({ title: "Student added", description: `${newStudent.name} (${newStudent.id}) has been enrolled.`, variant: "success" });
    },
    [students.length, pushActivity, addToast]
  );

  const updateStudent = useCallback(
    (id: string, updates: Partial<Student>) => {
      setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
      addToast({ title: "Student updated", description: "Student record has been saved.", variant: "success" });
    },
    [addToast]
  );

  const deleteStudent = useCallback(
    (id: string) => {
      const target = students.find((s) => s.id === id);
      setStudents((prev) => prev.filter((s) => s.id !== id));
      setFees((prev) => prev.filter((f) => f.studentId !== id));
      addToast({
        title: "Student removed",
        description: target ? `${target.name} was removed from directory.` : "Student deleted.",
        variant: "info",
      });
    },
    [students, addToast]
  );

  const addTeacher = useCallback(
    (teacher: Omit<Teacher, "id" | "avatar">) => {
      const nextNum = 2001 + teachers.length + Math.floor(Math.random() * 50);
      const initials = teacher.name
        .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s*/i, "")
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
      const newTeacher: Teacher = {
        ...teacher,
        id: `TEA-${nextNum}`,
        avatar: initials || "TR",
      };
      setTeachers((prev) => [newTeacher, ...prev]);
      pushActivity("New Faculty Joined", `${newTeacher.name} (${newTeacher.subject}) added to faculty`, "teacher");
      addToast({ title: "Teacher added", description: `${newTeacher.name} has been added to the directory.`, variant: "success" });
    },
    [teachers.length, pushActivity, addToast]
  );

  const updateTeacher = useCallback(
    (id: string, updates: Partial<Teacher>) => {
      setTeachers((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
      addToast({ title: "Teacher updated", description: "Faculty profile has been updated.", variant: "success" });
    },
    [addToast]
  );

  const deleteTeacher = useCallback(
    (id: string) => {
      const target = teachers.find((t) => t.id === id);
      setTeachers((prev) => prev.filter((t) => t.id !== id));
      addToast({
        title: "Teacher removed",
        description: target ? `${target.name} was removed.` : "Teacher deleted.",
        variant: "info",
      });
    },
    [teachers, addToast]
  );

  const saveAttendanceBatch = useCallback(
    (
      date: string,
      classGrade: string,
      section: string,
      entries: { studentId: string; status: AttendanceStatus; remarks?: string }[]
    ) => {
      setAttendance((prev) => {
        const filtered = prev.filter(
          (r) => !(r.date === date && r.classGrade === classGrade && r.section === section)
        );
        const newRecords: AttendanceRecord[] = entries.map((e, idx) => ({
          id: `ATT-${date}-${idx}-${Date.now()}`,
          studentId: e.studentId,
          date,
          classGrade,
          section,
          status: e.status,
          remarks: e.remarks,
        }));
        return [...newRecords, ...filtered];
      });
      pushActivity("Attendance Saved", `${classGrade} - ${section} attendance recorded for ${date}`, "attendance");
      addToast({ title: "Attendance saved", description: `Updated ${entries.length} student records for ${date}.`, variant: "success" });
    },
    [pushActivity, addToast]
  );

  const saveMarksBatch = useCallback(
    (
      examType: ExamMark["examType"],
      subject: string,
      entries: { studentId: string; marksObtained: number; maxMarks: number; teacherRemarks?: string }[]
    ) => {
      setMarks((prev) => {
        const studentIds = new Set(entries.map((e) => e.studentId));
        const remaining = prev.filter(
          (m) => !(m.examType === examType && m.subject === subject && studentIds.has(m.studentId))
        );
        const updated: ExamMark[] = entries.map((e, idx) => ({
          id: `MRK-${Date.now()}-${idx}`,
          studentId: e.studentId,
          subject,
          examType,
          marksObtained: e.marksObtained,
          maxMarks: e.maxMarks,
          date: new Date().toISOString().slice(0, 10),
          teacherRemarks: e.teacherRemarks,
        }));
        return [...updated, ...remaining];
      });
      pushActivity("Marks Published", `${subject} (${examType}) marks saved for ${entries.length} students`, "exam");
      addToast({ title: "Marks saved", description: `${subject} ${examType} results updated.`, variant: "success" });
    },
    [pushActivity, addToast]
  );

  const updateFeeStatus = useCallback(
    (feeId: string, status: FeeStatus, paidAmount?: number) => {
      let updatedStudentId = "";
      setFees((prev) =>
        prev.map((f) => {
          if (f.id !== feeId) return f;
          updatedStudentId = f.studentId;
          const nextPaid = paidAmount !== undefined ? paidAmount : status === "Paid" ? f.totalAmount : f.paidAmount;
          return {
            ...f,
            status,
            paidAmount: nextPaid,
            lastPaymentDate: status === "Paid" ? new Date().toISOString().slice(0, 10) : f.lastPaymentDate,
            receiptNo: status === "Paid" && !f.receiptNo ? `REC-2026-${Math.floor(1000 + Math.random() * 9000)}` : f.receiptNo,
          };
        })
      );
      if (updatedStudentId) {
        setStudents((prev) =>
          prev.map((s) => (s.id === updatedStudentId ? { ...s, feeStatus: status } : s))
        );
      }
      pushActivity("Fee Status Updated", `Fee record ${feeId} marked as ${status}`, "fee");
      addToast({ title: "Fee status updated", description: `Payment record marked as ${status}.`, variant: "success" });
    },
    [pushActivity, addToast]
  );

  const addPTM = useCallback(
    (ptm: Omit<PTMMeeting, "id">) => {
      const newPtm: PTMMeeting = {
        ...ptm,
        id: `PTM-${Math.floor(5000 + Math.random() * 4999)}`,
      };
      setPtms((prev) => [newPtm, ...prev]);
      addToast({ title: "PTM scheduled", description: `Meeting with ${ptm.parentName} on ${ptm.date} at ${ptm.time}.`, variant: "success" });
    },
    [addToast]
  );

  const updatePTMStatus = useCallback(
    (id: string, status: PTMStatus, notes?: string) => {
      setPtms((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status, notes: notes ?? p.notes } : p))
      );
      addToast({ title: "PTM updated", description: `Meeting status changed to ${status}.`, variant: "success" });
    },
    [addToast]
  );

  const addReview = useCallback(
    (review: Omit<ReviewItem, "id" | "date">) => {
      const newReview: ReviewItem = {
        ...review,
        id: `REV-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
      };
      setReviews((prev) => [newReview, ...prev]);
      addToast({ title: "Feedback submitted", description: "Thank you for sharing your review.", variant: "success" });
    },
    [addToast]
  );

  const replyToReview = useCallback(
    (id: string, reply: string) => {
      setReviews((prev) =>
        prev.map((r) =>
          r.id === id
            ? { ...r, teacherReply: reply, repliedAt: new Date().toISOString().slice(0, 10) }
            : r
        )
      );
      addToast({ title: "Reply posted", description: "Your response is now visible to the parent.", variant: "success" });
    },
    [addToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback((role: UserRole) => {
    setNotifications((prev) =>
      prev.map((n) => (n.role === role || n.role === "all" ? { ...n, read: true } : n))
    );
  }, []);

  const addSubject = useCallback(
    (subject: Omit<SubjectItem, "id">) => {
      const newSub: SubjectItem = {
        ...subject,
        id: `SUB-${Math.floor(300 + Math.random() * 699)}`,
      };
      setSubjects((prev) => [newSub, ...prev]);
      pushActivity("Subject Added", `${newSub.name} (${newSub.classGrade}) assigned to ${newSub.teacherName}`, "teacher");
      addToast({ title: "Subject created", description: `${newSub.name} added for ${newSub.classGrade}.`, variant: "success" });
    },
    [pushActivity, addToast]
  );

  const assignSubjectTeacher = useCallback(
    (subjectId: string, teacherId: string) => {
      const teacher = teachers.find((t) => t.id === teacherId);
      if (!teacher) return;
      setSubjects((prev) =>
        prev.map((s) =>
          s.id === subjectId
            ? { ...s, teacherId: teacher.id, teacherName: teacher.name }
            : s
        )
      );
      addToast({
        title: "Teacher assigned",
        description: `Assigned ${teacher.name} to subject.`,
        variant: "success",
      });
    },
    [teachers, addToast]
  );

  const updateSubjectSyllabus = useCallback(
    (subjectId: string, units: SyllabusUnit[]) => {
      setSubjects((prev) =>
        prev.map((s) => (s.id === subjectId ? { ...s, units } : s))
      );
      addToast({
        title: "Syllabus updated",
        description: `Saved ${units.length} syllabus unit(s).`,
        variant: "success",
      });
    },
    [addToast]
  );

  const togglePublishSyllabus = useCallback(
    (subjectId: string, publish: boolean) => {
      const target = subjects.find((s) => s.id === subjectId);
      setSubjects((prev) =>
        prev.map((s) =>
          s.id === subjectId
            ? {
                ...s,
                syllabusPublished: publish,
                publishedAt: publish ? new Date().toISOString().slice(0, 10) : undefined,
              }
            : s
        )
      );
      if (publish && target) {
        pushActivity("Syllabus Published", `${target.name} (${target.classGrade}) syllabus is now live`, "exam");
      }
      addToast({
        title: publish ? "Syllabus published" : "Syllabus unpublished",
        description: publish
          ? "Now visible in Teacher and Parent portals."
          : "Reverted to draft status.",
        variant: publish ? "success" : "info",
      });
    },
    [subjects, pushActivity, addToast]
  );

  const deleteSubject = useCallback(
    (subjectId: string) => {
      setSubjects((prev) => prev.filter((s) => s.id !== subjectId));
      addToast({ title: "Subject removed", variant: "info" });
    },
    [addToast]
  );

  const addNotice = useCallback(
    (notice: Omit<NoticeItem, "id" | "date">) => {
      const newNotice: NoticeItem = {
        ...notice,
        id: `NTC-${Math.floor(200 + Math.random() * 799)}`,
        date: new Date().toISOString().slice(0, 10),
      };
      setNotices((prev) => [newNotice, ...prev]);
      pushActivity("Notice Published", `${newNotice.title} (${newNotice.audience})`, "student");
      addToast({ title: "Notice published", description: `Visible to ${newNotice.audience}.`, variant: "success" });
    },
    [pushActivity, addToast]
  );

  const deleteNotice = useCallback(
    (noticeId: string) => {
      setNotices((prev) => prev.filter((n) => n.id !== noticeId));
      addToast({ title: "Notice removed", variant: "info" });
    },
    [addToast]
  );

  const addTimetableSlot = useCallback(
    (slot: Omit<TimetableSlot, "id">) => {
      const newSlot: TimetableSlot = {
        ...slot,
        id: `TT-${Date.now()}`,
      };
      setTimetable((prev) => [...prev, newSlot]);
      pushActivity(
        "Timetable Updated",
        `Added ${newSlot.subject} for ${newSlot.classGrade}-${newSlot.section} on ${newSlot.day}`,
        "teacher"
      );
      addToast({
        title: "Period scheduled",
        description: `${newSlot.subject} (${newSlot.day}, ${newSlot.period}) added.`,
        variant: "success",
      });
    },
    [pushActivity, addToast]
  );

  const updateTimetableSlot = useCallback(
    (id: string, updates: Partial<TimetableSlot>) => {
      setTimetable((prev) =>
        prev.map((slot) => (slot.id === id ? { ...slot, ...updates } : slot))
      );
      addToast({
        title: "Timetable adjusted",
        description: "Period schedule updated across portals.",
        variant: "success",
      });
    },
    [addToast]
  );

  const deleteTimetableSlot = useCallback(
    (id: string) => {
      setTimetable((prev) => prev.filter((slot) => slot.id !== id));
      addToast({ title: "Period removed", variant: "info" });
    },
    [addToast]
  );

  const addAssignment = useCallback(
    (assignment: Omit<AssignmentItem, "id" | "submissions">) => {
      const classStudents = students.filter(
        (s) =>
          s.classGrade === assignment.classGrade &&
          s.section === assignment.section
      );
      const newAsg: AssignmentItem = {
        ...assignment,
        id: `ASG-${Math.floor(200 + Math.random() * 799)}`,
        submissions: classStudents.map((s) => ({
          studentId: s.id,
          studentName: s.name,
          status: "Pending",
        })),
      };
      setAssignments((prev) => [newAsg, ...prev]);
      pushActivity(
        "Assignment Created",
        `${newAsg.title} for ${newAsg.classGrade}-${newAsg.section}`,
        "exam"
      );
      addToast({
        title: "Assignment created",
        description: `Assigned to ${classStudents.length} students in ${newAsg.classGrade}-${newAsg.section}.`,
        variant: "success",
      });
    },
    [students, pushActivity, addToast]
  );

  const updateAssignmentSubmission = useCallback(
    (
      assignmentId: string,
      studentId: string,
      updates: Partial<AssignmentSubmission>
    ) => {
      setAssignments((prev) =>
        prev.map((a) => {
          if (a.id !== assignmentId) return a;
          return {
            ...a,
            submissions: a.submissions.map((sub) =>
              sub.studentId === studentId ? { ...sub, ...updates } : sub
            ),
          };
        })
      );
      addToast({
        title: "Submission updated",
        description: "Student assignment status saved.",
        variant: "success",
      });
    },
    [addToast]
  );

  const deleteAssignment = useCallback(
    (assignmentId: string) => {
      setAssignments((prev) => prev.filter((a) => a.id !== assignmentId));
      addToast({ title: "Assignment removed", variant: "info" });
    },
    [addToast]
  );

  const addSchoolClass = useCallback(
    (cls: Omit<SchoolClass, "id">) => {
      const newCls: SchoolClass = {
        ...cls,
        id: `CLS-${Date.now()}`,
      };
      setClasses((prev) => [...prev, newCls]);
      pushActivity(
        "Class Added",
        `${newCls.name} (${newCls.sections.join(", ")}) created`,
        "student"
      );
      addToast({
        title: "Class & sections added",
        description: `${newCls.name} with sections ${newCls.sections.join(", ")} is now available.`,
        variant: "success",
      });
    },
    [pushActivity, addToast]
  );

  const updateSchoolClass = useCallback(
    (id: string, updates: Partial<SchoolClass>) => {
      setClasses((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
      );
      addToast({
        title: "Class updated",
        description: "Grades and sections saved across the portal.",
        variant: "success",
      });
    },
    [addToast]
  );

  const deleteSchoolClass = useCallback(
    (id: string) => {
      setClasses((prev) => prev.filter((c) => c.id !== id));
      addToast({ title: "Class removed", variant: "info" });
    },
    [addToast]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setStudents(INITIAL_STUDENTS);
    setTeachers(INITIAL_TEACHERS);
    setAttendance(INITIAL_ATTENDANCE);
    setMarks(INITIAL_MARKS);
    setFees(INITIAL_FEES);
    setPtms(INITIAL_PTMS);
    setReviews(INITIAL_REVIEWS);
    setSubjects(INITIAL_SUBJECTS);
    setNotices(INITIAL_NOTICES);
    setTimetable(INITIAL_TIMETABLE);
    setAssignments(INITIAL_ASSIGNMENTS);
    setClasses(INITIAL_CLASSES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setActivities(INITIAL_ACTIVITIES);
    addToast({ title: "Demo data reset", description: "All records restored to initial defaults.", variant: "info" });
  }, [addToast]);

  const contextValue = useMemo<EduManageContextValue>(
    () => ({
      isHydrated,
      students,
      teachers,
      attendance,
      marks,
      fees,
      ptms,
      reviews,
      subjects,
      notices,
      timetable,
      assignments,
      classes,
      notifications,
      activities,
      toasts,
      addToast,
      dismissToast,
      addStudent,
      updateStudent,
      deleteStudent,
      addTeacher,
      updateTeacher,
      deleteTeacher,
      saveAttendanceBatch,
      saveMarksBatch,
      updateFeeStatus,
      addPTM,
      updatePTMStatus,
      addReview,
      replyToReview,
      markNotificationRead,
      markAllNotificationsRead,
      addSubject,
      assignSubjectTeacher,
      updateSubjectSyllabus,
      togglePublishSyllabus,
      deleteSubject,
      addNotice,
      deleteNotice,
      addTimetableSlot,
      updateTimetableSlot,
      deleteTimetableSlot,
      addAssignment,
      updateAssignmentSubmission,
      deleteAssignment,
      addSchoolClass,
      updateSchoolClass,
      deleteSchoolClass,
      resetDemoData,
    }),
    [
      isHydrated,
      students,
      teachers,
      attendance,
      marks,
      fees,
      ptms,
      reviews,
      subjects,
      notices,
      timetable,
      assignments,
      classes,
      notifications,
      activities,
      toasts,
      addToast,
      dismissToast,
      addStudent,
      updateStudent,
      deleteStudent,
      addTeacher,
      updateTeacher,
      deleteTeacher,
      saveAttendanceBatch,
      saveMarksBatch,
      updateFeeStatus,
      addPTM,
      updatePTMStatus,
      addReview,
      replyToReview,
      markNotificationRead,
      markAllNotificationsRead,
      addSubject,
      assignSubjectTeacher,
      updateSubjectSyllabus,
      togglePublishSyllabus,
      deleteSubject,
      addNotice,
      deleteNotice,
      addTimetableSlot,
      updateTimetableSlot,
      deleteTimetableSlot,
      addAssignment,
      updateAssignmentSubmission,
      deleteAssignment,
      addSchoolClass,
      updateSchoolClass,
      deleteSchoolClass,
      resetDemoData,
    ]
  );

  return (
    <EduManageContext.Provider value={contextValue}>
      {children}
    </EduManageContext.Provider>
  );
}

export function useEduManage() {
  const ctx = useContext(EduManageContext);
  if (!ctx) {
    throw new Error("useEduManage must be used within EduManageProvider");
  }
  return ctx;
}

