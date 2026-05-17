import React, { useState } from 'react';
import { useTranslation } from '../hooks/useTranslation';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import type { LeaveRequest } from '../types';
import { generateId } from '../utils/idGenerator';

export const LeaveRequestForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const { createData } = useData();

  const [leaveType, setLeaveType] = useState<LeaveRequest['leaveType']>('Sick Leave');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !reason) return;
    
    setLoading(true);
    try {
      const leaveRequest: LeaveRequest = {
        id: generateId(),
        studentId: currentUser.id,
        leaveType,
        startDate,
        endDate: endDate || undefined,
        reason,
        status: 'Pending',
        requestedAt: new Date().toISOString()
      };
      
      await createData('leave_requests', leaveRequest);
      alert(t('alert_requestSubmitted') || "Leave request submitted for approval.");
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to submit request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-8 border border-orange-100">
        <h2 className="text-2xl font-black text-orange-700 mb-6 uppercase tracking-tight">Leave Request</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Leave Type</label>
            <select 
              value={leaveType} 
              onChange={(e) => setLeaveType(e.target.value as any)} 
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-hidden"
            >
              <option value="Sick Leave">Sick Leave</option>
              <option value="Occasional Leave">Occasional Leave</option>
              <option value="Other Leave">Other Leave</option>
              <option value="Permanent Leave">Permanent Leave</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Start Date</label>
              <input 
                type="date" 
                value={startDate} 
                onChange={(e) => setStartDate(e.target.value)} 
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-hidden"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">End Date (Optional)</label>
              <input 
                type="date" 
                value={endDate} 
                onChange={(e) => setEndDate(e.target.value)} 
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-hidden"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Reason</label>
            <textarea 
              value={reason} 
              onChange={(e) => setReason(e.target.value)} 
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-hidden h-32"
              placeholder="Why are you requesting leave?"
              required
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button 
              type="submit" 
              disabled={loading}
              className="flex-1 bg-orange-600 text-white font-black py-4 rounded-xl shadow-lg hover:bg-orange-700 active:scale-95 transition-all disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Leave Request'}
            </button>
            <button 
              type="button" 
              onClick={onClose}
              className="px-8 bg-gray-100 text-gray-600 font-bold py-4 rounded-xl hover:bg-gray-200 transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
