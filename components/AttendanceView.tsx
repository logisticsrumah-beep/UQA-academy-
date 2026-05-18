import React, { useState } from 'react';
import type { Student, Attendance } from '../types';
import { useTranslation } from '../hooks/useTranslation';
import { useData } from '../context/DataContext';
import { generateId } from '../utils/idGenerator';
import { CheckCircleIcon, XCircleIcon, ClockIcon } from './Icons';
import { formatDate } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';

export const AttendanceView: React.FC = () => {
    const { t } = useTranslation();
    const { students, attendance, createData } = useData();
    const { currentUser } = useAuth();
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [attendanceData, setAttendanceData] = useState<Record<string, { status: string }>>({});
    const [isSaving, setIsSaving] = useState(false);

    const isStudent = currentUser?.role === 'Student';
    const currentStudent = isStudent ? students.find(s => s.id === currentUser?.id) : null;
    const studentAttendance = isStudent 
        ? attendance.filter(a => a.studentId === currentUser?.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        : [];

    const eligibleStudents = students.filter(s => 
        s.status === 'Active' && s['Admission status'] === 'Done'
    );

    if (isStudent) {
        const today = new Date().toISOString().split('T')[0];
        const hasMarkedToday = attendance.some(a => a.studentId === currentUser?.id && a.date === today);
        const pendingToday = attendance.some(a => a.studentId === currentUser?.id && a.date === today && a.approvalStatus === 'Pending');

        const handleSelfMarkAttendance = async () => {
            if (hasMarkedToday) return;
            
            setIsSaving(true);
            try {
                await createData('attendance', {
                    id: generateId(),
                    studentId: currentUser?.id,
                    date: today,
                    status: 'Present',
                    approvalStatus: 'Pending'
                });
                alert('Attendance request submitted for approval!');
            } catch (err) {
                alert('Failed to submit attendance.');
            } finally {
                setIsSaving(false);
            }
        };

        return (
            <div className="p-4 md:p-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <h1 className="text-2xl md:text-4xl font-black text-gray-800">{t('attendance') || 'Attendance'}</h1>
                    <div className="flex flex-wrap gap-2">
                        <button 
                             onClick={handleSelfMarkAttendance}
                             disabled={isSaving || hasMarkedToday}
                             className={`px-6 py-2 rounded-xl text-sm font-black transition-all shadow-sm flex items-center gap-2 ${
                                hasMarkedToday 
                                    ? (pendingToday ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600')
                                    : 'bg-green-600 text-white hover:bg-green-700 active:scale-95'
                             }`}
                        >
                             {hasMarkedToday 
                                ? (pendingToday ? 'Request Pending' : 'Marked Present') 
                                : isSaving ? 'Submitting...' : 'Mark Present Today'}
                        </button>
                        <button 
                             onClick={() => {
                                 const event = new CustomEvent('set-active-view', { detail: 'leaveRequests' });
                                 window.dispatchEvent(event);
                             }}
                             className="bg-orange-50 text-orange-600 px-4 py-2 rounded-xl text-sm font-black hover:bg-orange-100 transition-colors shadow-sm"
                        >
                             Generate Leave Request
                        </button>
                    </div>
                </div>
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 p-6">
                    <div className="flex items-center space-x-4 mb-6">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-black text-xl">
                            {currentStudent?.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-800">{currentStudent?.name}</h2>
                            <p className="text-sm text-gray-500 font-bold uppercase tracking-widest">{currentStudent?.rollNo}</p>
                        </div>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-widest">Date</th>
                                    <th className="px-6 py-4 text-center text-xs font-black text-gray-500 uppercase tracking-widest">Status</th>
                                    <th className="px-6 py-4 text-center text-xs font-black text-gray-500 uppercase tracking-widest">Approval</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {studentAttendance.map((record, index) => (
                                    <tr key={record.id || index} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-700">{formatDate(record.date)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <span className={`px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest ${
                                                record.status === 'Present' ? 'bg-green-50 text-green-700' :
                                                record.status === 'Absent' ? 'bg-red-50 text-red-700' :
                                                'bg-orange-50 text-orange-700'
                                            }`}>
                                                {record.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-xs">
                                            <span className={`font-black uppercase italic ${
                                                record.approvalStatus === 'Pending' ? 'text-orange-500' :
                                                record.approvalStatus === 'Approved' ? 'text-green-600' :
                                                'text-red-500'
                                            }`}>
                                                {record.approvalStatus || 'Approved'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {studentAttendance.length === 0 && (
                                    <tr>
                                        <td colSpan={3} className="px-6 py-10 text-center text-gray-500 italic">No attendance records found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    }

    const handleStatusChange = (studentId: string, status: string) => {
        setAttendanceData(prev => ({
            ...prev,
            [studentId]: { status }
        }));
    };

    const handleSave = async () => {
        if (Object.keys(attendanceData).length === 0) {
            alert(t('alert_noAttendanceMarked') || 'Please mark attendance for at least one student.');
            return;
        }

        setIsSaving(true);
        try {
            const records = Object.entries(attendanceData).map(([studentId, data]) => ({
                id: generateId(),
                studentId,
                date,
                status: data.status,
                approvalStatus: 'Approved'
            }));

            // In our current architecture, createData handles one record at a time via the API 
            // but we can loop through them. Ideally the API would support batch, but let's follow the existing pattern.
            await Promise.all(records.map(record => createData('attendance', record)));
            
            alert(t('attendance_savedSuccess') || 'Attendance saved successfully!');
            setAttendanceData({});
        } catch (error) {
            console.error('Failed to save attendance:', error);
            alert('Failed to save attendance.');
        } finally {
            setIsSaving(false);
        }
    };

    const markAllAs = (status: string) => {
        const newData: Record<string, { status: string }> = {};
        eligibleStudents.forEach(s => {
            newData[s.id] = { status };
        });
        setAttendanceData(newData);
    };

    return (
        <div className="p-4 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <h1 className="text-2xl md:text-4xl font-black text-gray-800">{t('attendance') || 'Attendance'}</h1>
                <div className="flex items-center gap-4 bg-white p-2 rounded-xl shadow-sm border">
                    <label className="text-sm font-bold text-gray-500 uppercase tracking-wider">{t('date')}:</label>
                    <input 
                        type="date" 
                        value={date} 
                        onChange={(e) => setDate(e.target.value)}
                        className="bg-transparent border-none focus:ring-0 font-bold text-gray-800"
                    />
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 mb-8">
                <div className="p-4 bg-gray-50 border-b flex flex-wrap items-center justify-between gap-4">
                    <div className="flex gap-2">
                        <button 
                            onClick={() => markAllAs('Present')}
                            className="px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-black hover:bg-green-200 transition-colors"
                        >
                            Mark All Present
                        </button>
                        <button 
                            onClick={() => markAllAs('Absent')}
                            className="px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-black hover:bg-red-200 transition-colors"
                        >
                            Mark All Absent
                        </button>
                    </div>
                    <p className="text-sm text-gray-500 font-bold bg-white px-3 py-1 rounded-full shadow-inner border">
                        {eligibleStudents.length} Students Active
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-widest">{t('rollNo')}</th>
                                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-widest">{t('name')}</th>
                                <th className="px-6 py-4 text-center text-xs font-black text-gray-500 uppercase tracking-widest">{t('status')}</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {eligibleStudents.map(student => {
                                const currentStatus = attendanceData[student.id]?.status;
                                return (
                                    <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-400">{student.rollNo}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-black text-gray-900">{student.name}</span>
                                                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">{student.classType}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex justify-center items-center gap-1">
                                                <button 
                                                    onClick={() => handleStatusChange(student.id, 'Present')}
                                                    className={`p-2 rounded-xl transition-all ${currentStatus === 'Present' ? 'bg-green-600 text-white shadow-lg scale-110' : 'bg-gray-100 text-gray-400 hover:bg-green-50 hover:text-green-600'}`}
                                                    title="Present"
                                                >
                                                    <CheckCircleIcon className="h-6 w-6" />
                                                </button>
                                                <button 
                                                    onClick={() => handleStatusChange(student.id, 'Absent')}
                                                    className={`p-2 rounded-xl transition-all ${currentStatus === 'Absent' ? 'bg-red-600 text-white shadow-lg scale-110' : 'bg-gray-100 text-gray-400 hover:bg-red-50 hover:text-red-600'}`}
                                                    title="Absent"
                                                >
                                                    <XCircleIcon className="h-6 w-6" />
                                                </button>
                                                <button 
                                                    onClick={() => handleStatusChange(student.id, 'Leave')}
                                                    className={`p-2 rounded-xl transition-all ${currentStatus === 'Leave' ? 'bg-orange-600 text-white shadow-lg scale-110' : 'bg-gray-100 text-gray-400 hover:bg-orange-50 hover:text-orange-600'}`}
                                                    title="Leave"
                                                >
                                                    <ClockIcon className="h-6 w-6" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <div className="p-6 bg-gray-50 border-t flex justify-end">
                    <button 
                        onClick={handleSave}
                        disabled={isSaving || Object.keys(attendanceData).length === 0}
                        className="bg-green-600 text-white px-10 py-3 rounded-2xl shadow-xl hover:bg-green-700 transition-all font-black disabled:bg-gray-300 disabled:shadow-none active:scale-95"
                    >
                        {isSaving ? 'Saving...' : 'Save Attendance'}
                    </button>
                </div>
            </div>
        </div>
    );
};
