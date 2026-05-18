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
    <div className="fixed inset-0 bg-black/60 flex justify-center items-start z-[110] p-4 overflow-y-auto backdrop-blur-xs pt-8 pb-12 print:p-0 print:bg-white print:overflow-visible">
      <div className="bg-white w-full max-w-lg rounded-2xl md:rounded-3xl shadow-2xl flex flex-col relative animate-fade-in-up print:shadow-none print:rounded-none overflow-hidden h-auto max-h-fit">
        {/* Header - Hidden on print */}
        <div className="flex justify-between items-center px-6 py-4 border-b print:hidden shrink-0 bg-white sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <div className="w-2 h-6 bg-green-600 rounded-full"></div>
            <h3 className="font-black text-gray-800 uppercase tracking-widest text-xs">{t('feeReceipt') || 'Fee Receipt'}</h3>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={handlePrint}
              className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-green-600 hover:text-white transition-all transform active:scale-95 shadow-xs"
              title="Print"
            >
              <PrinterIcon className="h-5 w-5" />
            </button>
            <button 
              onClick={onClose}
              className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-all transform active:scale-95 shadow-xs"
              title="Close"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Receipt Content */}
        <div className="p-6 md:p-10 print:p-10 flex-1 overflow-y-visible" id="receipt-printarea">
          <div className="flex justify-between items-start mb-8 border-b-4 border-green-700/10 pb-6 relative">
            <div>
              <h1 className="text-2xl font-black text-green-700 tracking-tighter leading-tight italic">{t('academy_name') || 'Quran Academy'}</h1>
              <p className="text-[10px] font-bold text-green-600 uppercase tracking-[0.2em] mt-1">{t('academy_subtitle') || 'LEARNING CENTER'}</p>
            </div>
            <div className="text-right">
              <div className="bg-green-800 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest inline-block mb-2 shadow-lg">
                Official Receipt
              </div>
              <p className="text-sm font-mono font-black text-gray-800 block">{fee.receiptNumber || fee.receivingId}</p>
            </div>
          </div>

          {student.studentType === 'Scholarship' && (
            <div className="mb-8 relative overflow-hidden bg-linear-to-r from-blue-500 to-blue-600 p-4 rounded-2xl shadow-lg border border-blue-400">
               <div className="absolute top-0 right-0 p-2 opacity-20"><DownloadIcon className="h-16 w-16 text-white" /></div>
               <p className="text-white font-black uppercase tracking-widest text-sm relative z-10">Scholarship Benefit</p>
               <p className="text-blue-50 text-xs font-bold mt-1 relative z-10 italic">"Proud to support excellence in learning."</p>
               <div className="mt-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-lg inline-block">
                  <p className="text-white text-[10px] font-black uppercase tracking-tighter">Full Fee Waiver Applied</p>
               </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 mb-8">
            <div className="border-s-4 border-green-600 ps-4">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Student Details</p>
              <p className="text-xl font-black text-gray-900">{student.name}</p>
              <p className="text-sm font-bold text-gray-500">{student.rollNo} | {fee.courseName || student.courseName}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Transaction Details</p>
              <p className="text-sm font-bold text-gray-800">{formatDate(fee.date)}</p>
              <p className="text-[10px] font-bold text-gray-400 font-mono italic tracking-tighter">{fee.time}</p>
            </div>
          </div>

          <div className={`rounded-2xl p-6 mb-8 border shadow-inner ${student.studentType === 'Scholarship' ? 'bg-blue-50/50 border-blue-100' : 'bg-green-50/50 border-green-100'}`}>
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200/50">
              <span className={`text-sm font-black uppercase tracking-widest ${student.studentType === 'Scholarship' ? 'text-blue-700' : 'text-green-700'}`}>{fee.feeType}</span>
              <span className="text-sm font-black text-gray-900 bg-white px-3 py-1 rounded-lg shadow-xs">{formatMonth(fee.month)}</span>
            </div>

            {breakdown ? (
                <div className="space-y-3 mb-8 text-sm text-gray-600 border-b border-gray-200/50 pb-4">
                    <div className="flex justify-between">
                        <span className="font-bold opacity-70">Admission Fee:</span>
                        <span className="font-black text-gray-900">{breakdown.admissionFee} PKR</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="font-bold opacity-70">Monthly Fee ({breakdown.proRatedMonth}):</span>
                        <span className="font-black text-gray-900">{breakdown.monthlyFee} PKR</span>
                    </div>
                    {breakdown.proRatedDays < 30 && (
                        <div className="flex justify-between text-xs text-green-600 bg-green-100/50 px-2 py-1 rounded italic font-bold">
                            <span>Adjusted for {breakdown.proRatedDays} days:</span>
                            <span>{breakdown.proRatedAmount} PKR</span>
                        </div>
                    )}
                    <div className="flex justify-between items-center">
                        <span className="font-bold opacity-70">Scholarship / Discount:</span>
                        <span className={`font-black px-2 py-0.5 rounded text-[10px] uppercase ${student.studentType === 'Scholarship' ? 'bg-blue-600 text-white shadow-sm' : 'bg-green-600 text-white'}`}>
                            {student.studentType === 'Scholarship' ? '100% Scholarship' : '0 PKR'}
                        </span>
                    </div>
                </div>
            ) : null}

            <div className="flex justify-between items-end">
              <div>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-0.5">Final Total</span>
                  <span className={`text-4xl font-black ${student.studentType === 'Scholarship' ? 'text-blue-700' : 'text-green-700'}`}>{fee.amount}</span>
                  <span className={`text-sm font-black ms-2 uppercase ${student.studentType === 'Scholarship' ? 'text-blue-700' : 'text-green-700'}`}>PKR</span>
              </div>
              <div className="text-[10px] font-black italic text-gray-400 mb-1">
                 No Dues Remaining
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
