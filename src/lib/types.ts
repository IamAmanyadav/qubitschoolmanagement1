export type UserRole = "admin" | "teacher" | "parent";

export type FeeStatus = "Paid" | "Pending" | "Overdue" | "Partial";
export type AttendanceStatus = "Present" | "Absent" | "Late";
export type PTMStatus = "Scheduled" | "Completed" | "Requested" | "Cancelled";

export interface Student {
  id: string;
  name: string;
  email: string;
  avatar: string;
  classGrade: string; // e.g., "Grade 10"
  section: string; // e.g., "A"
  rollNumber: string;
  dateOfBirth: string;
  gender: "Male" | "Female" | "Other";
  address: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  parentOccupation: string;
  attendancePercentage: number;
  feeStatus: FeeStatus;
  admissionDate: string;
  bloodGroup: string;
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  subject: string;
  assignedClasses: string[]; // e.g., ["Grade 10 - A", "Grade 9 - B"]
  qualification: string;
  experienceYears: number;
  joinDate: string;
  status: "Active" | "On Leave";
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  classGrade: string;
  section: string;
  status: AttendanceStatus;
  remarks?: string;
}

export interface ExamMark {
  id: string;
  studentId: string;
  subject: string;
  examType: "Mid-Term" | "Final Term" | "Unit Test 1" | "Unit Test 2";
  marksObtained: number;
  maxMarks: number;
  date: string;
  teacherRemarks?: string;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  studentName: string;
  classGrade: string;
  section: string;
  totalAmount: number;
  paidAmount: number;
  dueDate: string;
  status: FeeStatus;
  term: string;
  lastPaymentDate?: string;
  receiptNo?: string;
}

export interface FeeStructureItem {
  id: string;
  classRange: string;
  tuitionFee: number;
  labFee: number;
  libraryFee: number;
  sportsFee: number;
  totalAnnual: number;
}

export interface PTMMeeting {
  id: string;
  studentId: string;
  studentName: string;
  parentName: string;
  teacherId: string;
  teacherName: string;
  subject: string;
  date: string;
  time: string;
  agenda: string;
  status: PTMStatus;
  notes?: string;
}

export interface ReviewItem {
  id: string;
  parentName: string;
  studentName: string;
  targetType: "Teacher" | "Facilities" | "General";
  targetName: string; // teacher name or facility
  rating: number; // 1-5
  comment: string;
  date: string;
  teacherReply?: string;
  repliedAt?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  type: "fee" | "attendance" | "ptm" | "academic" | "general";
  role: UserRole | "all";
}

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  category: "student" | "teacher" | "fee" | "attendance" | "exam";
}

export interface SchoolEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  type: "Academic" | "Sports" | "Meeting" | "Holiday";
}

export interface SyllabusUnit {
  id: string;
  title: string;
  term: "Term 1" | "Term 2";
  topics: string[];
}

export interface SubjectItem {
  id: string;
  code: string;
  name: string;
  classGrade: string;
  academicYear: string;
  teacherId: string;
  teacherName: string;
  description: string;
  syllabusPublished: boolean;
  publishedAt?: string;
  units: SyllabusUnit[];
}

export interface NoticeItem {
  id: string;
  title: string;
  message: string;
  category: "Academic" | "Exam" | "Holiday" | "Fee" | "General";
  audience: "All" | "Teachers" | "Parents";
  date: string;
  author: string;
}

export interface TimetableSlot {
  id: string;
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday";
  period: string;
  time: string;
  classGrade: string;
  section: string;
  subject: string;
  teacherId: string;
  teacherName: string;
  room: string;
}

export interface AssignmentSubmission {
  studentId: string;
  studentName: string;
  status: "Submitted" | "Pending" | "Graded";
  submittedAt?: string;
  score?: number;
}

export interface AssignmentItem {
  id: string;
  title: string;
  subject: string;
  classGrade: string;
  section: string;
  dueDate: string;
  description: string;
  maxMarks: number;
  submissions: AssignmentSubmission[];
}

export interface SchoolClass {
  id: string;
  name: string;
  sections: string[];
  classTeacher?: string;
  capacity: number;
}

