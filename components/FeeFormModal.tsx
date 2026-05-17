import React, { useState, useEffect, useMemo } from 'react';
import type { Student, FeeRecord, Settings, Workshop } from '../types';
import { XMarkIcon } from './Icons';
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

  const studentCourse = useMemo(() => 
    workshops.find(w => w.subName === student.classType),
  [workshops, student.classType]);

  const studentFees = useMemo(() => 
    fees.filter(f => f.studentId === student.id),
  [fees, student.id]);

  const isAdmissionFeePaid = useMemo(() => 
    studentFees.some(f => f.feeType === 'Admission Fee'),
  [studentFees]);

  const [feeType, setFeeType] = useState('All Dues');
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

  useEffect(() => {
    if (student.studentType === 'Scholarship') {
       setAmount('0');
       setPaymentMethod('Cash');
       setBankName('Academy');
       setBankAccount('N/A');
       setRemarks('100% scholarship no amount received free');
    }
  }, [student]);

  // Calculate current month's pro-rated if needed
  const feeDetails = useMemo(() => {
    const monthlyFee = parseFloat(studentCourse?.Monthlyfee || settings?.monthlyFee || '0');
    const admissionFee = parseFloat(settings?.admissionFee || '500');
    return calculateFeeDetails(student.admissionDate, monthlyFee, admissionFee);
  }, [student.admissionDate, studentCourse, settings]);

  useEffect(() => {
    const monthlyFee = parseFloat(studentCourse?.Monthlyfee || settings?.monthlyFee || '0');
    const admissionFee = parseFloat(settings?.admissionFee || '500');

    if (feeType === 'Admission Fee') {
        setAmount(admissionFee.toString());
    } else if (feeType === 'Monthly Fee') {
        setAmount(monthlyFee.toString());
    } else if (feeType === 'All Dues') {
        let total = monthlyFee;
        if (!isAdmissionFeePaid) {
            // If No fees at all, use the pro-rated initial calculation
            if (studentFees.length === 0) {
                total = feeDetails.totalInitialDues;
            } else {
                // If some fees exist but not admission fee, add admission fee to standard monthly
                total = monthlyFee + admissionFee;
            }
        }
        setAmount(total.toString());
    }

    if (student.studentType === 'Scholarship') {
        setAmount('0');
    }

    if (settings?.lastReceiptNumber) {
        import('../utils/idGenerator').then(({ incrementId }) => {
            setReceiptNumber(incrementId(settings.lastReceiptNumber!));
        });
    }
  }, [feeType, settings, studentCourse, studentFees, feeDetails, isAdmissionFeePaid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;

    if (feeType === 'Admission Fee' && isAdmissionFeePaid) {
        alert('Admission Fee has already been paid for this student.');
        return;
    }

    if ((paymentMethod === 'Bank Transfer' || paymentMethod === 'Easypaisa/JazzCash') && !transactionId) {
        alert('Transaction ID is required for digital payments.');
        return;
    }

    setIsSubmitting(true);
    try {
      let finalRemarks = remarks;
      if (feeType === 'All Dues' && studentFees.length === 0) {
        finalRemarks = JSON.stringify({
            admissionFee: feeDetails.admissionFee,
            monthlyFee: parseFloat(studentCourse?.Monthlyfee || settings?.monthlyFee || '0'),
            proRatedMonth: feeDetails.monthName,
            proRatedDays: feeDetails.daysRemaining,
            proRatedAmount: feeDetails.proRatedMonthlyFee,
            originalRemarks: remarks
        });
      }

      const feeData: Omit<FeeRecord, 'id'> = {
        studentId: student.id,
        amount,
        date,
        time: new Date().toLocaleTimeString(),
        month,
        receivingId: receiptNumber,
        receiptNumber: receiptNumber,
        feeType,
        status: 'Approved',
        paymentMethod,
        bankName: bankName,
        bankAccount: bankAccount,
        transactionId,
        remarks: finalRemarks,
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md relative my-8">
        <button onClick={onClose} className="absolute top-4 end-4 text-gray-400 hover:text-gray-600">
          <XMarkIcon className="h-6 w-6" />
        </button>
        <div className="flex justify-between items-start mb-6">
            <div>
                <h2 className="text-2xl font-black text-gray-800 mb-1">{t('collectFee') || 'Collect Fee'}</h2>
                <p className="text-sm text-gray-500">{student.rollNo} - {student.name}</p>
            </div>
            {receiptNumber && (
                <div className="bg-green-50 px-3 py-1 rounded-lg border border-green-100">
                    <p className="text-[10px] text-green-600 font-black uppercase tracking-wider">Receipt No</p>
                    <p className="text-sm font-mono font-bold text-green-700">{receiptNumber}</p>
                </div>
            )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" dir={language === 'ur' ? 'rtl' : 'ltr'}>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">{t('feeType') || 'Fee Type'}</label>
            <select
              value={feeType}
              onChange={(e) => setFeeType(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 font-bold"
            >
              <option value="All Dues">{t('allDues') || 'All Dues'}</option>
              <option value="Monthly Fee">{t('monthlyFee') || 'Monthly Fee'}</option>
              <option value="Admission Fee" disabled={isAdmissionFeePaid}>{t('admissionFee') || 'Admission Fee'} {isAdmissionFeePaid ? '(Paid)' : ''}</option>
              <option value="Fine">{t('fine') || 'Fine'}</option>
            </select>
          </div>

          {feeType === 'All Dues' && studentFees.length === 0 && (
            <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-sm space-y-1">
                <p className="font-bold text-green-800 border-b border-green-200 pb-1 mb-2">Initial Dues Breakdown</p>
                <div className="flex justify-between">
                    <span>Admission Fee:</span>
                    <span className="font-bold">{feeDetails.admissionFee} PKR</span>
                </div>
                <div className="flex justify-between">
                    <span>{feeDetails.monthName} ({feeDetails.daysRemaining} days):</span>
                    <span className="font-bold">{feeDetails.proRatedMonthlyFee} PKR</span>
                </div>
                <div className="flex justify-between text-green-700 border-t border-green-200 pt-1 mt-1">
                    <span className="font-black text-xs uppercase">Total Calculated:</span>
                    <span className="font-black underline">{feeDetails.totalInitialDues} PKR</span>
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
  );
};
