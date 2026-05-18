export interface Student {
  id: string;
  rollNo: string;
  name: string;
  gender: string;
  fatherName: string;
  dob: string;
  address: string;
  courseName: string;
  classType: 'Online' | 'Offline';
  admissionDate: string;
  photo: string;
  contactPerson: string;
  relationship: string;
  contactNumber: string;
  password?: string;
  status: 'Active' | 'Leave' | 'Terminated' | 'Pending' | 'New Admission' | 'Unpaid';
  studentType: 'Paid' | 'Scholarship';
  'Admission status': 'Pending' | 'Done' | 'Completed';
  camps: string;
  leaveDate?: string;
  leaveReason?: string;
  behaviorRating?: string;
  performanceFeedback?: string;
  pendingChanges?: string; // JSON string of pending updates
}

export interface LeaveRequest {
  id: string;
  studentId: string;
  leaveType: 'Sick Leave' | 'Occasional Leave' | 'Other Leave' | 'Permanent Leave';
  startDate: string;
  endDate?: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  requestedAt: string;
  approvedAt?: string;
}

// Backward compatibility with the rest of the app which uses 'Vehicle'
export type Vehicle = Student;

export interface Attendance {
  id: string;
  studentId: string;
  date: string;
  status: string;
  approvalStatus: string;
}

export interface Result {
  id: string;
  studentId: string;
  subject: string;
  marks: string;
  totalMarks: string;
  date: string;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  amount: string;
  date: string;
  time: string;
  month: string;
  receivingId?: string;
  feeType: string;
  status: string;
  paymentMethod: string;
  bankName?: string;
  transactionId?: string;
  remarks?: string;
  courseName?: string;
  bankAccount?: string;
  receiptNumber?: string;
  requestedAt: string;
  approvedAt?: string;
}

export interface SystemConfig {
  admissionFee: string;
  monthlyFee: string;
  lastRollNumber: string;
  lastReceiptNumber: string;
  googleSheetUrl: string;
}

export interface Workshop {
  id: string;
  subName: string;
  foreman: string;
  location: string;
  arabicName?: string;
  Monthlyfee?: string | number;
  DIscountperstage?: string | number;
  DIscountamount?: string | number;
  netAmount?: string | number;
}

export type Course = Workshop;

export interface Camp {
  id: string;
  name: string;
  type: string;
  siteManager: string;
  hasClassroom: boolean;
}

export interface User {
  id: string;
  UserID: string;
  password: string;
  role: string;
  Camps?: string;
  status: string;
}

export interface Settings {
  lastJobCardNumber?: string;
  admissionFee?: string;
  monthlyFee?: string;
  lastRollNumber?: string;
  lastReceiptNumber?: string;
  googleSheetUrl?: string;
}
