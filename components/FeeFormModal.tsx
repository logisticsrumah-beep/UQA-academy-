import React, { useState, useEffect, useMemo } from 'react';
import type { Student, FeeRecord, Settings, Workshop } from '../types';
import { XMarkIcon, AcademicIcon } from './Icons';
import { useTranslation } from '../hooks/useTranslation';
import { useData } from '../context/DataContext';
import { calculateFeeDetails } from '../utils/feeCalculations';

interface FeeFormModalProps {
  student: Student;
  onClose: () => void;
  onSubmit: (fee: Omit<FeeRecord, 'id'>) => Promise<void>;
}

export const FeeFormModal: React.FC<FeeFormModalProps> = ({ student, onClose, onSubmit }) => {
  const { t, language } = useTranslation();
  const { settings, workshops, fees } = useData();

  const firstCourse = useMemo(() => {
    if (!student.courseName) return null;
    const names = student.courseName.split(',').map(c => c.trim().toLowerCase());
    return workshops.find(w => names.includes(w.subName.toLowerCase())) || null;
  }, [workshops, student.courseName]);

  const studentFees = useMemo(() => 
    fees.filter(f => f.studentId === student.id),
  [fees, student.id]);

  const isAdmissionFeePaid = useMemo(() => 
    studentFees.some(f => f.status === 'Approved' && (f.feeType?.includes('Admission Fee') || f.feeType?.includes('All Dues'))),
  [studentFees]);

  const [selectedFees, setSelectedFees] = useState<string[]>([]);
  const [otherFeeLabel, setOtherFeeLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [month, setMonth] = useState(new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date()));
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [bankName, setBankName] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [bankAccount, setBankAccount] = useState('');
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receiptNumber, setReceiptNumber] = useState('');

  // Initial selection for new admissions
  useEffect(() => {
    if (student.status === 'New Admission' || student['Admission status'] === 'Pending') {
        const initial = [];
        if (!isAdmissionFeePaid) initial.push('Admission Fee');
        initial.push('Monthly Fee');
        setSelectedFees(initial);
    } else {
        setSelectedFees(['Monthly Fee']);
    }
  }, [student, isAdmissionFeePaid]);

  useEffect(() => {
    if (student.studentType === 'Scholarship') {
       setAmount('0');
       setPaymentMethod('Cash');
       setBankName('Academy');
       setBankAccount('N/A');
       setRemarks('100% scholarship no amount received free');
    }
  }, [student]);

  // Calculate fees
  const feeDetails = useMemo(() => {
    const monthlyFee = parseFloat(String(firstCourse?.Monthlyfee || settings?.monthlyFee || '0'));
    const admissionFee = parseFloat(String(settings?.admissionFee || '500'));
    const discount = parseFloat(String(firstCourse?.DIscountamount || '0'));
    return calculateFeeDetails(student.admissionDate, monthlyFee, admissionFee, discount);
  }, [student.admissionDate, firstCourse, settings]);

  useEffect(() => {
    if (selectedFees.length > 0) {
        let total = 0;
        const netMonthlyFee = parseFloat(String(firstCourse?.netAmount || firstCourse?.Monthlyfee || settings?.monthlyFee || '0'));
        const admissionFee = parseFloat(String(settings?.admissionFee || '500'));
        
        // Check if student has already paid a Monthly Fee
        const hasPaidMonthly = studentFees.some(f => 
            f.status === 'Approved' && 
            (f.feeType?.includes('Monthly Fee') || f.feeType?.includes('All Dues'))
        );

        selectedFees.forEach(type => {
            if (type === 'Admission Fee') total += admissionFee;
            if (type === 'Monthly Fee') {
                if (!hasPaidMonthly) {
                    total += feeDetails.proRatedMonthlyFee;
                } else {
                    total += netMonthlyFee;
                }
            }
            if (type === 'Pick & Drop Fee') total += 1000;
            if (type === 'Fines') total += 200;
        });

        if (student.studentType === 'Scholarship') {
            setAmount('0');
        } else {
            setAmount(Math.round(total).toString());
        }
    } else {
        setAmount('');
    }

    if (settings?.lastReceiptNumber) {
        import('../utils/idGenerator').then(({ incrementId }) => {
            setReceiptNumber(incrementId(settings.lastReceiptNumber!));
        });
    }
  }, [selectedFees, settings, firstCourse, studentFees, feeDetails, student.studentType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFees.length === 0) {
        alert('Please select at least one fee type.');
        return;
    }

    // Admission Priority Rule: Only for "Paid" students
    const isNew = student.status === 'New Admission' || student['Admission status'] === 'Pending';
    const isAdmissionPaid = studentFees.some(f => 
        f.status === 'Approved' && 
        (f.feeType?.includes('Admission Fee') || f.feeType?.includes('All Dues'))
    );
    
    if (student.studentType === 'Paid' && isNew && !isAdmissionPaid && !selectedFees.includes('Admission Fee')) {
        alert('You must pay Admission Fee first for new students!');
        return;
    }

    if (!amount && student.studentType !== 'Scholarship') return;

    setIsSubmitting(true);
    try {
      const hasPaidMonthly = studentFees.some(f => 
        f.status === 'Approved' && 
        (f.feeType?.includes('Monthly Fee') || f.feeType?.includes('All Dues'))
      );
      
      const feeTypeStr = selectedFees.includes('Other Fee') 
        ? selectedFees.map(f => f === 'Other Fee' ? otherFeeLabel || 'Other' : f).join(', ')
        : selectedFees.join(', ');

      // Determine what to save in the Course column
      let displayCourseName = student.courseName;
      if (selectedFees.includes('Admission Fee') && !selectedFees.includes('Monthly Fee')) {
          displayCourseName = 'Admission';
      } else if (selectedFees.includes('Admission Fee') && selectedFees.includes('Monthly Fee')) {
          displayCourseName = `Admission + ${student.courseName}`;
      }

      const feeData: Omit<FeeRecord, 'id'> = {
        studentId: student.id,
        amount,
        date,
        time: new Date().toLocaleTimeString(),
        month,
        courseName: displayCourseName,
        receivingId: receiptNumber,
        receiptNumber: receiptNumber,
        feeType: feeTypeStr,
        status: 'Approved',
        paymentMethod,
        bankName: bankName,
        bankAccount: bankAccount,
        transactionId,
        remarks: JSON.stringify({
            admissionFee: selectedFees.includes('Admission Fee') ? feeDetails.admissionFee : 0,
            monthlyFee: selectedFees.includes('Monthly Fee') ? (!hasPaidMonthly ? feeDetails.proRatedMonthlyFee : parseFloat(String(firstCourse?.netAmount || firstCourse?.Monthlyfee || settings?.monthlyFee || '0'))) : 0,
            proRatedMonth: feeDetails.monthName,
            proRatedDays: !hasPaidMonthly ? feeDetails.daysRemaining : 30,
            discount: feeDetails.discount,
            originalRemarks: remarks
        }),
        requestedAt: new Date().toISOString()
      };

      await onSubmit(feeData);
      onClose();
    } catch (error) {
      console.error('Failed to save fee:', error);
      alert('Failed to save fee record.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleFee = (type: string) => {
    if (selectedFees.includes(type)) {
        setSelectedFees(selectedFees.filter(f => f !== type));
    } else {
        setSelectedFees([...selectedFees, type]);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex justify-center items-start z-50 p-4 overflow-y-auto backdrop-blur-sm pt-8 pb-12">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg relative animate-fade-in-up flex flex-col h-auto max-h-[90vh]">
        {/* Header - Fixed */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-md z-20 px-8 py-5 rounded-t-3xl border-b border-gray-100 flex justify-between items-start shrink-0">
            <div className="border-s-4 border-green-600 ps-4">
                <h2 className="text-2xl font-black text-gray-800 mb-0.5">{t('collectFee') || 'Collect Fee'}</h2>
                <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.15em]">{student.rollNo} <span className="mx-2 opacity-30">|</span> {student.name}</p>
            </div>
            <div className="flex items-center gap-3">
                {receiptNumber && (
                    <div className="bg-green-50 px-3 py-1.5 rounded-xl border border-green-100 shadow-xs hidden sm:block">
                        <p className="text-[9px] text-green-600 font-black uppercase tracking-wider leading-none mb-1">Receipt No</p>
                        <p className="text-xs font-mono font-black text-green-700 leading-none">{receiptNumber}</p>
                    </div>
                )}
                <button onClick={onClose} className="text-gray-400 hover:text-red-500 bg-gray-50 p-2 rounded-full border border-gray-100 transition-all hover:rotate-90">
                    <XMarkIcon className="h-6 w-6" />
                </button>
            </div>
        </div>

        {/* Scrollable Content Part */}
        <div className="p-8 overflow-y-auto flex-1 custom-scrollbar">
            <form onSubmit={handleSubmit} className="space-y-6" dir={language === 'ur' ? 'rtl' : 'ltr'}>
          <div className="bg-gray-50/55 p-5 rounded-2xl border border-gray-100 shadow-inner">
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Select Fee Types</label>
            <div className="grid grid-cols-2 gap-3">
                {['Admission Fee', 'Monthly Fee', 'Fines', 'Pick & Drop Fee', 'Other Fee'].map(type => {
                    const isDisabled = type === 'Admission Fee' && isAdmissionFeePaid;
                    return (
                        <label 
                            key={type} 
                            className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all ${
                                selectedFees.includes(type) 
                                ? 'bg-green-600 border-green-600 text-white shadow-md' 
                                : 'bg-white border-gray-100 text-gray-600 hover:border-green-200'
                            } ${isDisabled ? 'opacity-30 cursor-not-allowed grayscale' : ''}`}
                        >
                            <input 
                                type="checkbox" 
                                className="hidden" 
                                checked={selectedFees.includes(type)}
                                onChange={() => !isDisabled && toggleFee(type)}
                                disabled={isDisabled}
                            />
                            <div className={`w-4 h-4 rounded-full border-2 me-3 flex items-center justify-center ${selectedFees.includes(type) ? 'border-white' : 'border-gray-300'}`}>
                                {selectedFees.includes(type) && <div className="w-2 h-2 rounded-full bg-white animate-scale-in"></div>}
                            </div>
                            <span className="text-xs font-black uppercase tracking-tighter">{type} {isDisabled ? '(Paid)' : ''}</span>
                        </label>
                    );
                })}
            </div>

            {selectedFees.includes('Other Fee') && (
                <div className="mt-4 animate-scale-in">
                    <input 
                        type="text" 
                        placeholder="Enter Fee Title (e.g. Exam Fee)" 
                        value={otherFeeLabel}
                        onChange={(e) => setOtherFeeLabel(e.target.value)}
                        className="w-full p-2 border-2 border-green-200 rounded-lg text-sm font-bold bg-white focus:ring-2 focus:ring-green-500 outline-hidden"
                    />
                </div>
            )}
          </div>

          {(selectedFees.includes('Admission Fee') || (selectedFees.includes('Monthly Fee') && studentFees.length === 0)) && (
            <div className="bg-green-50 p-5 rounded-2xl border border-green-200 text-sm space-y-3 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-5 text-green-900 font-black italic select-none">BREAKDOWN</div>
                <p className="font-black text-green-800 border-b border-green-200 pb-2 mb-2 uppercase tracking-widest text-[10px]">Initial Dues Breakdown</p>
                
                {selectedFees.includes('Admission Fee') && (
                    <div className="flex justify-between items-center bg-white/50 p-2.5 rounded-xl border border-white/50">
                        <span className="font-bold text-gray-600">Admission Fee:</span>
                        <span className="font-black text-gray-900">{feeDetails.admissionFee} PKR</span>
                    </div>
                )}
                
                {selectedFees.includes('Monthly Fee') && (
                    <div className="space-y-2">
                        <div className="flex justify-between items-center bg-white/50 p-2.5 rounded-xl border border-white/50">
                            <span className="font-bold text-gray-600">
                                {feeDetails.monthName} 
                                <span className="ms-2 px-1.5 py-0.5 bg-green-100 text-green-700 rounded text-[9px] font-black uppercase">
                                    {feeDetails.daysRemaining} days
                                </span>
                            </span>
                            <span className="font-black text-gray-900">
                                {feeDetails.proRatedMonthlyFee + feeDetails.discount} PKR
                            </span>
                        </div>
                        
                        {feeDetails.discount > 0 && (
                            <div className="flex justify-between items-center bg-orange-50/50 p-2.5 rounded-xl border border-orange-100/50 text-orange-700">
                                <span className="font-bold text-xs flex items-center">
                                    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full me-2"></span>
                                    Discount (Applied):
                                </span>
                                <span className="font-black">-{feeDetails.discount} PKR</span>
                            </div>
                        )}
                        <div className="flex justify-between items-center px-2 py-1 text-xs font-black text-green-700 border-t border-green-100 mt-1">
                            <span>Net Monthly Dues:</span>
                            <span>{feeDetails.proRatedMonthlyFee} PKR</span>
                        </div>
                    </div>
                )}
                
                <div className="flex justify-between items-center bg-green-600 text-white p-3 rounded-xl shadow-md mt-4">
                    <span className="font-black text-[10px] uppercase tracking-[0.2em] opacity-80">Final Calculated Dues</span>
                    <span className="text-2xl font-black tracking-tight">
                        {parseFloat(amount || '0').toLocaleString()} PKR
                    </span>
                </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">{t('amount') || 'Amount'}</label>
                <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 font-black text-green-600"
                required
                />
            </div>
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">{t('month') || 'Month'}</label>
                <input
                type="text"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                placeholder="e.g. May 2024"
                />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">{t('date') || 'Date'}</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">{t('paymentMethod') || 'Payment Method'}</label>
              <select
                value={paymentMethod}
                onChange={(e) => {
                    setPaymentMethod(e.target.value);
                    setBankName('');
                    setTransactionId('');
                }}
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 font-bold"
              >
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Easypaisa/JazzCash">Easypaisa/JazzCash</option>
              </select>
            </div>
          </div>

          {paymentMethod === 'Cash' && (
              <div className="animate-fade-in-down">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Received By (Name)</label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                    placeholder="Enter name of person who received cash"
                    required
                  />
              </div>
          )}

          {paymentMethod === 'Bank Transfer' && (
              <div className="space-y-4 animate-fade-in-down">
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Bank Name</label>
                    <input
                        type="text"
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                        placeholder="e.g. HBL, Meezan, etc."
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Account Number (Paid To)</label>
                    <input
                        type="text"
                        value={bankAccount}
                        onChange={(e) => setBankAccount(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                        placeholder="Account number or Title"
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Transaction ID</label>
                    <input
                        type="text"
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                        placeholder="Required for Bank Transfer"
                        required
                    />
                </div>
              </div>
          )}

          {paymentMethod === 'Easypaisa/JazzCash' && (
              <div className="space-y-4 animate-fade-in-down">
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Paid To Account</label>
                    <input
                        type="text"
                        value={bankAccount}
                        onChange={(e) => setBankAccount(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                        placeholder="Academy Wallet Number"
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Transaction ID</label>
                    <input
                        type="text"
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                        placeholder="Required for Easypaisa/JazzCash"
                        required
                    />
                </div>
              </div>
          )}

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">{t('remarks') || 'Additional Remarks'}</label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
              rows={2}
            />
          </div>

          <div className="flex justify-end pt-4 space-x-3 rtl:space-x-reverse">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-bold"
            >
              {t('cancel') || 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-bold shadow-md ${
                isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {isSubmitting ? 'Saving...' : (t('save') || 'Save')}
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
};
