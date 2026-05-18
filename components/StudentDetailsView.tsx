import React, { useState } from 'react';
import type { Student, FeeRecord } from '../types';
import { useTranslation } from '../hooks/useTranslation';
import { useAuth } from '../context/AuthContext';
import { WhatsappIcon } from './Icons';
import { FeeFormModal } from './FeeFormModal';
import { FeeReceipt } from './FeeReceipt';
import { useData } from '../context/DataContext';
import { formatDate, formatMonth } from '../utils/formatters';

interface StudentDetailsViewProps {
  student: Student;
  feeRecords?: FeeRecord[];
  onBack: () => void;
  onEdit: (student: Student) => void;
  onDelete: (studentId: string) => void;
  onCreateFee?: (fee: Omit<FeeRecord, 'id'>) => Promise<void | any>;
}

export const StudentDetailsView: React.FC<StudentDetailsViewProps> = ({
  student: vehicle,
  feeRecords = [],
  onBack,
  onEdit,
  onDelete,
  onCreateFee,
}) => {
  const { t, language } = useTranslation();
  const { currentUser } = useAuth();
  const { createData, updateData, studentSheetName, settings, camps, workshops, fees: allFees } = useData();
  const [activeTab, setActiveTab] = useState<'details' | 'fees'>('details');
  const [isFeeModalOpen, setIsFeeModalOpen] = useState(false);
  const [selectedFeeForReceipt, setSelectedFeeForReceipt] = useState<FeeRecord | null>(null);

  // Auto-approve if fees found but status is pending
  React.useEffect(() => {
    if (vehicle['Admission status'] === 'Pending' && currentUser?.role !== 'Student') {
        const hasPaidAdmission = feeRecords.some(f => 
            f.status === 'Approved' && 
            (f.feeType?.includes('Admission Fee') || f.feeType?.includes('All Dues'))
        );
        
        if (hasPaidAdmission) {
            updateData(studentSheetName, { 
                ...vehicle, 
                status: 'Active', 
                'Admission status': 'Done' 
            });
        }
    }
  }, [feeRecords, vehicle, currentUser, updateData, studentSheetName]);

  const studentCourses = React.useMemo(() => {
    const names = String(vehicle.courseName || '').split(',').map(c => c.trim());
    return workshops.filter(w => names.includes(w.subName));
  }, [workshops, vehicle.courseName]);

  const duesDetails = React.useMemo(() => {
    if (vehicle.studentType !== 'Paid') return { totalDue: 0, pending: 0 };
    
    // Calculate based on first course found or sum if complex, but keeping it simple for now
    const firstCourse = studentCourses[0];
    const monthlyFee = parseFloat(String(firstCourse?.Monthlyfee || settings?.monthlyFee || '0'));
    const admissionFee = parseFloat(String(settings?.admissionFee || '500'));
    
    const admDate = new Date(vehicle.admissionDate);
    if (isNaN(admDate.getTime())) return { totalDue: 0, pending: 0 };
    
    // Pro-rated first month
    const admDay = admDate.getDate();
    const daysRemaining = Math.max(0, Math.min(30, 30 - admDay + 1));
    const firstMonthFee = Math.round((monthlyFee / 30) * daysRemaining);
    
    let totalDue = admissionFee + firstMonthFee;
    
    // Full months since then
    const today = new Date();
    let iterDate = new Date(admDate.getFullYear(), admDate.getMonth() + 1, 1);
    while (iterDate <= today) {
        // Only if it's a different month
        if (iterDate.getMonth() !== admDate.getMonth() || iterDate.getFullYear() !== admDate.getFullYear()) {
            totalDue += monthlyFee;
        }
        iterDate.setMonth(iterDate.getMonth() + 1);
    }
    
    const totalPaid = feeRecords.reduce((sum, f) => sum + (parseFloat(f.amount) || 0), 0);
    const pending = Math.max(0, totalDue - totalPaid);
    
    return { totalDue, pending };
  }, [vehicle, studentCourses, settings, feeRecords]);

  const handleCreateFee = async (fee: Omit<FeeRecord, 'id'>) => {
    if (onCreateFee) {
        await onCreateFee(fee);
    }
  };

  return (
    <div className="border-2 border-green-100 rounded-xl p-6 bg-green-50 shadow-inner">
      <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
        <div className="flex items-center gap-4">
          {vehicle.photo && (
            <img src={vehicle.photo} alt={vehicle.name} className="h-20 w-20 object-cover rounded-full border-4 border-white shadow-md" />
          )}
          <div>
            <h2 className="text-xl font-bold text-green-600 mb-1">{t('studentDetails')}</h2>
            <p className="text-2xl font-black text-green-900 uppercase">
               {vehicle.rollNo} - {vehicle.name}
            </p>
          </div>
        </div>
        <button 
          onClick={onBack}
          className="bg-white text-green-600 px-4 py-2 rounded-lg border border-green-200 shadow-sm hover:bg-green-100 transition font-bold text-sm"
        >
          {t('back')}
        </button>
      </div>

      <div className="flex space-x-4 rtl:space-x-reverse mb-6 border-b border-green-200 overflow-x-auto no-scrollbar">
        <button 
          onClick={() => setActiveTab('details')}
          className={`pb-2 px-4 font-bold transition whitespace-nowrap ${activeTab === 'details' ? 'border-b-4 border-green-600 text-green-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          {t('details')}
        </button>
        <button 
          onClick={() => setActiveTab('fees')}
          className={`pb-2 px-4 font-bold transition whitespace-nowrap ${activeTab === 'fees' ? 'border-b-4 border-green-600 text-green-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          {t('feesHistory') || 'Fees History'}
        </button>
      </div>

      {activeTab === 'details' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-8 mb-8 bg-white p-6 rounded-xl border border-green-100 shadow-sm">
          <DetailItem label={t('studentName')} value={vehicle.name} />
          <DetailItem label={t('fatherName')} value={vehicle.fatherName} />
          <DetailItem label={t('studentRollNumber')} value={vehicle.rollNo} />
          <DetailItem label={t('gender')} value={t(vehicle.gender as any)} />
          <DetailItem label={t('dob')} value={formatDate(vehicle.dob)} />
          <DetailItem label={t('camp')} value={camps.find(c => String(c.id) === String(vehicle.camps))?.name || vehicle.camps} />
          <DetailItem label={t('addressCity')} value={vehicle.address} />
          <DetailItem label={t('dateIn')} value={formatDate(vehicle.admissionDate)} />
          <div className="flex flex-col">
            <span className="text-xs font-bold text-green-500 uppercase tracking-wider">{t('course')}</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {String(vehicle.courseName || '').split(',').map((c, i) => (
                <span key={i} className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-black rounded-lg border border-green-200">
                  {c.trim()}
                </span>
              ))}
              {!vehicle.courseName && <span className="font-bold text-gray-800">-</span>}
            </div>
          </div>
          <DetailItem label="Class Type" value={vehicle.classType} />
          <DetailItem label={t('admissionType')} value={t(vehicle.studentType === 'Paid' ? 'admissionPaid' : 'admissionScholarship')} />
          <DetailItem label={t('admissionStatus')} value={vehicle['Admission status']} />
          <DetailItem label={t('guardianName')} value={vehicle.contactPerson} />
          <DetailItem label={t('guardianRelation')} value={vehicle.relationship} />
          <DetailItem label={t('guardianContact')} value={vehicle.contactNumber} />
          <div className="flex flex-col">
            <span className="text-xs font-bold text-green-500 uppercase tracking-wider">{t('studentStatus')}</span>
            <span className={`font-bold ${
              vehicle.status === 'Terminated' ? 'text-red-600' : 
              vehicle.status === 'Pending' ? 'text-yellow-600' : 
              vehicle.status === 'Leave' ? 'text-orange-600' : 
              vehicle.status === 'New Admission' ? 'text-blue-600' : 
              'text-green-600'
            }`}>
              {t(
                vehicle.status === 'Terminated' ? 'terminatedStatus' : 
                vehicle.status === 'Pending' ? 'pendingStatus' : 
                vehicle.status === 'New Admission' ? 'newAdmissionStatus' : 
                vehicle.status === 'Leave' ? 'leaveStatus' : 
                'activeStatus'
              )}
            </span>
          </div>
        </div>
      )}

      {activeTab === 'fees' && (
        <div className="space-y-4 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-green-100 shadow-sm">
              <p className="text-xs font-bold text-gray-500 uppercase">{t('totalFeesPaid') || 'Total Fees Paid'}</p>
              <p className="text-xl font-black text-green-700">
                {feeRecords.reduce((sum, f) => sum + (parseFloat(f.amount) || 0), 0)} PKR
              </p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-red-100 shadow-sm">
              <p className="text-xs font-bold text-red-500 uppercase">{t('pendingFee') || 'Pending Fee'}</p>
              <p className="text-xl font-black text-red-700">
                {duesDetails.pending} PKR
              </p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-blue-100 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-bold text-blue-500 uppercase">{t('totalDues') || 'Total Dues'}</p>
                    <p className="text-xl font-black text-blue-700">
                        {duesDetails.totalDue} PKR
                    </p>
                  </div>
                  <button 
                    onClick={() => setIsFeeModalOpen(true)}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-md hover:bg-green-700 active:scale-95 transition-all self-center"
                  >
                    {t('collectFee') || 'Collect Fee'}
                  </button>
              </div>
            </div>
          </div>

          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
            {feeRecords.length > 0 ? (
               feeRecords
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map((fee, index) => (
                  <div key={`${fee.id}-${index}`} className="bg-white p-4 rounded-lg border border-green-100 shadow-sm flex justify-between items-center group">
                      <div className="flex-1">
                          <p className="font-bold text-gray-800">{formatMonth(fee.month)} - {formatDate(fee.date)}</p>
                          <p className="text-xs font-black text-green-700 uppercase tracking-tighter">{fee.courseName || studentCourses[0]?.subName || '-'}</p>
                          <p className="text-xs text-gray-500">{t('receiptNo') || 'Receipt'}: <span className="font-mono font-bold text-green-600">{fee.receiptNumber || fee.receivingId}</span></p>
                          <p className="text-xs text-gray-500">{fee.feeType} | {fee.paymentMethod}</p>
                      </div>
                      <div className="text-right flex items-center gap-4">
                          <div className="flex flex-col items-end">
                            <p className="font-black text-green-700">{fee.amount} PKR</p>
                            <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${fee.status === 'Approved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{fee.status}</span>
                          </div>
                          <button 
                            onClick={() => setSelectedFeeForReceipt(fee)}
                            className="p-2 bg-green-50 text-green-600 rounded-lg opacity-0 group-hover:opacity-100 transition-all hover:bg-green-600 hover:text-white"
                            title="View Receipt"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                      </div>
                  </div>
               ))
            ) : (
              <p className="text-center py-6 text-gray-500 bg-white rounded-lg border border-dashed border-gray-300">No fee records found.</p>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3 pt-6 border-t border-green-200">
        <button 
          onClick={() => onEdit(vehicle)}
          className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition shadow-sm"
        >
          {currentUser?.role === 'Student' ? 'Request Edit' : t('edit')}
        </button>
        {currentUser?.role !== 'Student' && vehicle.status !== 'Terminated' && (
          <button 
            onClick={async () => {
                if (window.confirm(t('confirm_terminate'))) {
                    try {
                        const leaveDate = new Date().toISOString().split('T')[0];
                        await updateData(studentSheetName, { 
                            ...vehicle, 
                            status: 'Terminated',
                            leaveDate: leaveDate,
                            leaveReason: 'Terminated by admin'
                        });
                        alert(t('alert_studentTerminated'));
                        onBack();
                    } catch (err) {
                        alert(t('alert_terminateFailed'));
                    }
                }
            }}
            className="px-4 py-2 bg-orange-50 text-orange-600 border border-orange-100 rounded-lg text-sm font-bold hover:bg-orange-100 transition shadow-sm"
          >
            {t('terminate')}
          </button>
        )}
        {currentUser?.role !== 'Student' && (
          <button 
            onClick={() => onDelete(vehicle.id)}
            className="px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-lg text-sm font-bold hover:bg-red-100 transition shadow-sm"
          >
            {t('delete')}
          </button>
        )}
        {currentUser?.role === 'Student' && (
          <button 
            onClick={() => {
              // Trigger student card view/download (handled in parent or here)
              const event = new CustomEvent('show-student-card', { detail: vehicle });
              window.dispatchEvent(event);
            }}
            className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-bold shadow-md hover:bg-green-700 active:scale-95 transition-all"
          >
            View/Download Student Card
          </button>
        )}
      </div>
      {isFeeModalOpen && (
        <FeeFormModal 
          student={vehicle} 
          onClose={() => setIsFeeModalOpen(false)} 
          onSubmit={handleCreateFee} 
        />
      )}
      {selectedFeeForReceipt && (
        <FeeReceipt 
            student={vehicle} 
            fee={selectedFeeForReceipt} 
            settings={settings} 
            onClose={() => setSelectedFeeForReceipt(null)} 
        />
      )}
    </div>
  );
};

const DetailItem: React.FC<{ label: string, value?: string }> = ({ label, value }) => (
  <div className="flex flex-col">
    <span className="text-xs font-bold text-green-500 uppercase tracking-wider">{label}</span>
    <span className="font-bold text-gray-800">{value || '-'}</span>
  </div>
);
