import React, { useState } from 'react';
import { useTranslation } from '../hooks/useTranslation';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import type { Student, FeeRecord, LeaveRequest } from '../types';
import { formatDate } from '../utils/formatters';
import { CheckIcon, XMarkIcon, ClockIcon } from './Icons';

export const ApprovalDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const { students, fees, leaveRequests, attendance, updateData, studentSheetName } = useData();
  const [activeTab, setActiveTab] = useState<'edits' | 'fees' | 'leaves' | 'attendance'>('edits');

  // Helper to check if a student belongs to the current user's camp(s)
  const isAccessible = (studentId: string) => {
    if (!currentUser || currentUser.role === 'admin') return true;
    if (!currentUser.Camps) return true;
    
    const student = students.find(s => s.id === studentId);
    if (!student) return false;
    
    const userCamps = String(currentUser.Camps).split(',').map(c => c.trim().toLowerCase());
    const studentCamp = String(student.camps).trim().toLowerCase();
    
    return userCamps.includes(studentCamp);
  };

  // 1. Profile Edits
  const pendingEdits = students.filter(s => 
    s.pendingChanges && 
    s.pendingChanges.trim() !== '' && 
    isAccessible(s.id)
  );

  const handleApproveEdit = async (student: Student) => {
    try {
      const updatedData = JSON.parse(student.pendingChanges!);
      const finalStudent = { ...updatedData, id: student.id, pendingChanges: '' };
      await updateData(studentSheetName, finalStudent);
      alert("Profile update approved!");
    } catch (e) {
      console.error(e);
      alert("Failed to approve edit.");
    }
  };

  const handleRejectEdit = async (student: Student) => {
    try {
      const finalStudent = { ...student, pendingChanges: '' };
      await updateData(studentSheetName, finalStudent);
      alert("Profile update rejected.");
    } catch (e) {
      console.error(e);
    }
  };

  // 2. Fee Requests
  const pendingFees = fees.filter(f => f.status === 'Pending' && isAccessible(f.studentId));

  const handleApproveFee = async (fee: FeeRecord) => {
    await updateData('fees', { ...fee, status: 'Approved', approvedAt: new Date().toISOString() });
    alert("Fee payment approved!");
  };

  const handleRejectFee = async (fee: FeeRecord) => {
    await updateData('fees', { ...fee, status: 'Rejected' });
    alert("Fee payment rejected.");
  };

  // 3. Leave Requests
  const pendingLeaves = leaveRequests.filter(l => l.status === 'Pending' && isAccessible(l.studentId));

  const handleApproveLeave = async (leave: LeaveRequest) => {
    await updateData('leave_requests', { ...leave, status: 'Approved', approvedAt: new Date().toISOString() });
    const student = students.find(s => s.id === leave.studentId);
    if (student) {
        await updateData(studentSheetName, { ...student, status: 'Leave', leaveDate: leave.startDate, leaveReason: leave.reason });
    }
    alert("Leave request approved!");
  };

  const handleRejectLeave = async (leave: LeaveRequest) => {
    await updateData('leave_requests', { ...leave, status: 'Rejected' });
    alert("Leave request rejected.");
  };

  // 4. Attendance Requests
  const pendingAttendance = attendance.filter(a => a.approvalStatus === 'Pending' && isAccessible(a.studentId));

  const handleApproveAttendance = async (record: any) => {
    await updateData('attendance', { ...record, approvalStatus: 'Approved' });
    alert("Attendance approved!");
  };

  const handleRejectAttendance = async (record: any) => {
    await updateData('attendance', { ...record, approvalStatus: 'Rejected' });
    alert("Attendance rejected.");
  };

  return (
    <div className="p-4 md:p-8">
      <h1 className="text-2xl md:text-4xl font-black text-gray-800 mb-8 uppercase tracking-tight">Approvals Dashboard</h1>
      
      <div className="flex space-x-2 mb-8 bg-gray-200 p-1 rounded-xl w-fit overflow-x-auto no-scrollbar">
        {[
          { id: 'edits', label: 'Profile Edits', count: pendingEdits.length },
          { id: 'fees', label: 'Fee Payments', count: pendingFees.length },
          { id: 'leaves', label: 'Leave Requests', count: pendingLeaves.length },
          { id: 'attendance', label: 'Attendance', count: pendingAttendance.length }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-6 py-2.5 rounded-lg text-sm font-black transition-all flex items-center gap-2 shrink-0 ${
              activeTab === tab.id 
                ? 'bg-white text-green-700 shadow-sm' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full inline-flex items-center justify-center min-w-[20px]">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {activeTab === 'edits' && (
          pendingEdits.length > 0 ? pendingEdits.map(student => {
            const pending = JSON.parse(student.pendingChanges!);
            return (
              <div key={student.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-4">
                    <div className="bg-green-100 p-2 rounded-full"><ClockIcon className="h-6 w-6 text-green-600" /></div>
                    <div>
                      <h3 className="font-black text-gray-900">{student.name}</h3>
                      <p className="text-xs text-gray-500">{student.rollNo} requested a profile update</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleApproveEdit(student)} className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow-md transition-all"><CheckIcon className="h-5 w-5" /></button>
                    <button onClick={() => handleRejectEdit(student)} className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-all"><XMarkIcon className="h-5 w-5" /></button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-xs bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <DiffField label="Name" oldVal={student.name} newVal={pending.name} />
                  <DiffField label="Father Name" oldVal={student.fatherName} newVal={pending.fatherName} />
                  <DiffField label="Address" oldVal={student.address} newVal={pending.address} />
                  <DiffField label="Course" oldVal={student.courseName} newVal={pending.courseName} />
                  <DiffField label="Class Type" oldVal={student.classType} newVal={pending.classType} />
                  <DiffField label="Contact" oldVal={student.contactNumber} newVal={pending.contactNumber} />
                </div>
              </div>
            );
          }) : <EmptyState message="No pending profile edits." />
        )}

        {activeTab === 'fees' && (
          pendingFees.length > 0 ? pendingFees.map(fee => {
            const student = students.find(s => s.id === fee.studentId);
            return (
              <div key={fee.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="bg-blue-100 p-2 rounded-full"><ClockIcon className="h-6 w-6 text-blue-600" /></div>
                  <div>
                    <h3 className="font-black text-gray-900">{student?.name || 'Unknown Student'}</h3>
                    <p className="text-sm font-bold text-green-600">{fee.amount} PKR for {fee.month}</p>
                    <p className="text-[10px] text-gray-400 font-mono italic">{fee.paymentMethod} | {fee.transactionId || 'No TXN ID'}</p>
                    <p className="text-[10px] text-gray-500 mt-1">{fee.remarks}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleApproveFee(fee)} className="bg-green-600 text-white px-4 py-2 rounded-lg text-xs font-black shadow-md hover:bg-green-700 transition-all uppercase tracking-widest">Approve</button>
                  <button onClick={() => handleRejectFee(fee)} className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-xs font-black hover:bg-red-600 hover:text-white transition-all uppercase tracking-widest">Reject</button>
                </div>
              </div>
            );
          }) : <EmptyState message="No pending fee payments." />
        )}

        {activeTab === 'leaves' && (
          pendingLeaves.length > 0 ? pendingLeaves.map(leave => {
            const student = students.find(s => s.id === leave.studentId);
            return (
              <div key={leave.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-4">
                    <div className="bg-orange-100 p-2 rounded-full"><ClockIcon className="h-6 w-6 text-orange-600" /></div>
                    <div>
                      <h3 className="font-black text-gray-900">{student?.name || 'Unknown Student'}</h3>
                      <p className="text-xs font-bold text-orange-600 uppercase tracking-widest">{leave.leaveType}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleApproveLeave(leave)} className="bg-green-600 text-white px-4 py-2 rounded-lg text-xs font-black shadow-md hover:bg-green-700 transition-all uppercase tracking-widest">Approve</button>
                    <button onClick={() => handleRejectLeave(leave)} className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-xs font-black hover:bg-red-600 hover:text-white transition-all uppercase tracking-widest">Reject</button>
                  </div>
                </div>
                <div className="bg-orange-50 p-4 rounded-xl border border-orange-100">
                    <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-1">Duration & Reason</p>
                    <p className="text-sm font-bold text-gray-800">{formatDate(leave.startDate)} {leave.endDate ? `to ${formatDate(leave.endDate)}` : '(Start)'}</p>
                    <p className="text-gray-600 mt-2 text-sm italic">"{leave.reason}"</p>
                </div>
              </div>
            );
          }) : <EmptyState message="No pending leave requests." />
        )}

        {activeTab === 'attendance' && (
          pendingAttendance.length > 0 ? pendingAttendance.map(record => {
            const student = students.find(s => s.id === record.studentId);
            return (
              <div key={record.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="bg-green-100 p-2 rounded-full"><ClockIcon className="h-6 w-6 text-green-600" /></div>
                  <div>
                    <h3 className="font-black text-gray-900">{student?.name || 'Unknown Student'}</h3>
                    <p className="text-sm font-bold text-green-600">{formatDate(record.date)}</p>
                    <p className="text-[10px] text-gray-400 font-mono italic uppercase tracking-widest">{record.status} Request</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleApproveAttendance(record)} className="bg-green-600 text-white px-4 py-2 rounded-lg text-xs font-black shadow-md hover:bg-green-700 transition-all uppercase tracking-widest">Approve</button>
                  <button onClick={() => handleRejectAttendance(record)} className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-xs font-black hover:bg-red-600 hover:text-white transition-all uppercase tracking-widest">Reject</button>
                </div>
              </div>
            );
          }) : <EmptyState message="No pending attendance requests." />
        )}
      </div>
    </div>
  );
};

const DiffField: React.FC<{ label: string, oldVal?: string, newVal?: string }> = ({ label, oldVal, newVal }) => {
  if (oldVal === newVal) return null;
  return (
    <div className="flex flex-col">
      <span className="font-bold text-gray-400 uppercase text-[9px] mb-0.5">{label}</span>
      <div className="flex items-center gap-2">
        <span className="line-through text-red-400">{oldVal || '-'}</span>
        <svg className="h-3 w-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
        <span className="font-black text-green-700">{newVal || '-'}</span>
      </div>
    </div>
  );
};

const EmptyState: React.FC<{ message: string }> = ({ message }) => (
  <div className="bg-white py-12 px-6 rounded-2xl border-2 border-dashed border-gray-200 text-center">
    <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
        <CheckIcon className="h-8 w-8 text-gray-300" />
    </div>
    <p className="text-gray-500 font-bold">{message}</p>
  </div>
);
