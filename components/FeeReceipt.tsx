import React from 'react';
import type { Student, FeeRecord, Settings } from '../types';
import { useTranslation } from '../hooks/useTranslation';
import { PrinterIcon, DownloadIcon, XMarkIcon } from './Icons';
import { formatDate, formatMonth } from '../utils/formatters';

interface FeeReceiptProps {
  student: Student;
  fee: FeeRecord;
  settings: Settings | null;
  onClose: () => void;
}

export const FeeReceipt: React.FC<FeeReceiptProps> = ({ student, fee, settings, onClose }) => {
  const { t, language } = useTranslation();

  const handlePrint = () => {
    window.print();
  };

  const breakdown = React.useMemo(() => {
    try {
        if (fee.remarks && fee.remarks.startsWith('{')) {
            return JSON.parse(fee.remarks);
        }
    } catch (e) {
        console.error('Failed to parse breakdown:', e);
    }
    return null;
  }, [fee.remarks]);

  return (
    <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-[110] p-0 md:p-4 animate-fade-in print:p-0 print:bg-white overflow-hidden">
      <div className="bg-white w-full h-full md:h-auto md:max-w-lg rounded-none md:rounded-2xl shadow-2xl flex flex-col relative print:shadow-none print:rounded-none overflow-hidden">
        {/* Header - Hidden on print */}
        <div className="flex justify-between items-center p-4 border-b print:hidden shrink-0 bg-white sticky top-0 z-10">
          <h3 className="font-black text-gray-800">Fee Receipt</h3>
          <div className="flex gap-2">
            <button 
              onClick={handlePrint}
              className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-green-600 hover:text-white transition-all focus:ring-2 focus:ring-green-500 outline-hidden"
              title="Print"
            >
              <PrinterIcon className="h-5 w-5" />
            </button>
            <button 
              onClick={onClose}
              className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-all focus:ring-2 focus:ring-red-500 outline-hidden shadow-sm"
              title="Close"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Receipt Content - Scrollable on mobile */}
        <div className="p-6 md:p-8 print:p-10 flex-1 overflow-y-auto" id="receipt-printarea">
          <div className="flex justify-between items-start mb-8 border-b-2 border-gray-100 pb-6">
            <div>
              <h1 className="text-xl font-black text-green-700 tracking-tighter leading-tight mt-2 italic">Um e Taha</h1>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">quran acadmey</p>
            </div>
            <div className="text-right">
              <div className="bg-gray-900 text-white px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest inline-block mb-2">
                Official Receipt
              </div>
              <p className="text-sm font-mono font-black text-gray-800">{fee.receiptNumber || fee.receivingId}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 mb-8">
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Received From</p>
              <p className="text-lg font-black text-gray-900">{student.name}</p>
              <p className="text-sm font-bold text-gray-500">{student.rollNo} | {student.classType}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Date & Time</p>
              <p className="text-sm font-bold text-gray-800">{formatDate(fee.date)}</p>
              <p className="text-[10px] font-bold text-gray-400">{fee.time}</p>
            </div>
          </div>

          <div className="bg-green-50/50 rounded-2xl p-6 mb-8 border border-green-100 shadow-sm">
            <div className="flex justify-between items-center mb-4 pb-4 border-b border-green-100">
              <span className="text-sm font-bold text-green-700 uppercase tracking-widest">{fee.feeType}</span>
              <span className="text-sm font-black text-gray-900">{formatMonth(fee.month)}</span>
            </div>

            {breakdown ? (
                <div className="space-y-2 mb-6 text-sm text-gray-600 border-b border-green-100 pb-4">
                    <div className="flex justify-between">
                        <span>Admission Fee:</span>
                        <span className="font-bold">{breakdown.admissionFee} PKR</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Monthly Fee ({breakdown.proRatedMonth}):</span>
                        <span className="font-bold">{breakdown.monthlyFee} PKR</span>
                    </div>
                    {breakdown.proRatedDays < 30 && (
                        <div className="flex justify-between text-[11px] text-gray-400 italic">
                            <span>Adjusted for {breakdown.proRatedDays} days:</span>
                            <span>{breakdown.proRatedAmount} PKR</span>
                        </div>
                    )}
                    <div className="flex justify-between">
                        <span>Discount:</span>
                        <span className="font-bold">{String(fee.amount) === '0' || fee.remarks?.includes('scholarship') ? '100% (Scholarship)' : '0 PKR'}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Service Charges:</span>
                        <span className="font-bold">0 PKR</span>
                    </div>
                </div>
            ) : null}

            <div className="flex justify-between items-baseline">
              <span className="text-sm font-black text-gray-800 uppercase tracking-widest">Total Amount</span>
              <div className="text-right">
                <span className="text-3xl font-black text-green-700">{(breakdown && fee.feeType === 'All Dues') ? (breakdown.admissionFee + breakdown.proRatedAmount) : fee.amount}</span>
                <span className="text-sm font-black text-green-700 ms-1 uppercase">PKR</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Payment Method</p>
              <p className="font-bold text-gray-800">{fee.paymentMethod}</p>
              {fee.transactionId && (
                <p className="font-mono text-gray-500 mt-0.5 break-all">TXN: {fee.transactionId}</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                {fee.paymentMethod === 'Cash' ? 'Received By' : 'Bank/Account'}
              </p>
              <p className="font-bold text-gray-800 break-words">{fee.bankAccount || fee.bankName || fee.remarks || '-'}</p>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-dashed border-gray-300 flex justify-between items-end">
            <div className="text-[10px] text-gray-400 font-bold max-w-[200px]">
              This is a computer generated receipt and does not require a physical signature. Thank you for your payment.
            </div>
            <div className="text-center">
                <div className="w-24 md:w-32 h-0.5 bg-gray-200 mb-2"></div>
                <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Accountant Signature</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
