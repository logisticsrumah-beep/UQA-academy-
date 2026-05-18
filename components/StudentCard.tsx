import React, { useRef } from 'react';
import type { Student } from '../types';
import { useTranslation } from '../hooks/useTranslation';
import { useData } from '../context/DataContext';
import { PrinterIcon, XMarkIcon } from './Icons';
import { formatDate } from '../utils/formatters';

interface StudentCardProps {
  student: Student;
  onClose: () => void;
}

export const StudentCard: React.FC<StudentCardProps> = ({ student, onClose }) => {
  const { t, language } = useTranslation();
  const { camps } = useData();
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const campName = camps.find(c => String(c.id) === String(student.camps))?.name || student.camps;

  return (
    <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50 p-2 sm:p-4 overflow-y-auto backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl p-4 sm:p-8 w-full max-w-lg relative animate-fade-in-up">
        <button onClick={onClose} className="absolute -top-2 -right-2 sm:top-4 sm:right-4 text-gray-400 hover:text-red-500 print:hidden z-20 bg-white p-2 rounded-full border border-gray-100 shadow-lg transition-all hover:rotate-90">
          <XMarkIcon className="h-6 w-6" />
        </button>
        
        <div className="flex justify-between items-center mb-6 print:hidden border-b border-gray-100 pb-4">
          <div className="border-s-4 border-green-600 ps-3">
            <h2 className="text-xl font-black text-gray-800 leading-none">Identity Card</h2>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Ready for Print</p>
          </div>
          <button 
            onClick={handlePrint}
            className="flex items-center bg-green-600 text-white px-5 py-2.5 rounded-xl hover:bg-green-700 transition-all shadow-md active:scale-95 font-black text-sm"
          >
            <PrinterIcon className="h-4 w-4 me-2" />
            {t('print')}
          </button>
        </div>

        <div className="overflow-x-auto pb-4 custom-scrollbar">
          <div 
            className="printable-card bg-white border-2 border-green-800 rounded-2xl p-4 sm:p-6 font-sans relative overflow-hidden shadow-inner mx-auto shrink-0 flex flex-col sm:block"
            style={{ 
                width: '100%', 
                minWidth: '280px', 
                maxWidth: '450px', 
                aspectRatio: window.innerWidth < 640 ? '0.7 / 1' : '1.6 / 1',
                height: 'auto' 
            }}
            dir={language === 'ur' ? 'rtl' : 'ltr'}
          >
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-100/50 rounded-bl-full -z-0"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-green-50/50 rounded-tr-full -z-0"></div>

          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-green-800/20 pb-3 mb-4 sm:mb-5 relative z-10">
            <div className="flex-1">
              <h1 className="text-green-800 font-extrabold text-base sm:text-xl leading-tight">Ume Taha Quran Academy</h1>
              <p className="text-[10px] text-green-600 font-bold uppercase tracking-[0.2em]">{t('studentIdentityCard') || 'Student Identity Card'}</p>
            </div>
            <div className="bg-green-800 text-white px-2 sm:px-3 py-1 rounded-lg text-center shadow-md">
              <p className="text-[7px] sm:text-[8px] uppercase font-bold opacity-80">{t('studentRollNumber')}</p>
              <p className="text-xs sm:text-sm font-black tracking-widest">{student.rollNo}</p>
            </div>
          </div>

          {/* Student Info Container */}
          <div className="flex flex-col sm:grid sm:grid-cols-4 gap-4 relative z-10 flex-1">
            
            {/* Portrait Mobile Header: Photo at top */}
            <div className="sm:hidden flex justify-center mb-2">
                <div className="w-28 h-28 border-4 border-white rounded-2xl shadow-xl bg-gray-50 overflow-hidden relative">
                    {student.photo ? (
                        <img src={student.photo} alt={student.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center opacity-30">
                            <div className="w-10 h-10 rounded-full bg-gray-400 mb-1"></div>
                            <span className="text-[8px] font-bold">NO PHOTO</span>
                        </div>
                    )}
                </div>
            </div>

            <div className="sm:col-span-3 space-y-4 sm:space-y-3">
              <div className="flex flex-col border-s-4 border-green-600 ps-3 py-1 bg-green-50/30 sm:bg-transparent rounded-e-lg sm:rounded-none">
                <span className="text-[9px] text-gray-500 uppercase font-black tracking-wider">{t('studentName')}</span>
                <span className="font-black text-gray-900 text-lg sm:text-xl leading-none">{student.name}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                <div className="flex flex-col">
                    <span className="text-[9px] text-gray-500 uppercase font-black tracking-wider">{t('course')} & Mode</span>
                    <div className="flex flex-wrap items-center gap-1 mt-1">
                        <span className="font-bold text-green-700 text-[10px] sm:text-xs leading-none">{student.courseName}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] uppercase font-black ${student.classType === 'Online' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
                            {student.classType}
                        </span>
                    </div>
                </div>
                <div className="flex flex-col">
                    <span className="text-[9px] text-gray-500 uppercase font-black tracking-wider">Location</span>
                    <span className="font-bold text-gray-800 text-[10px] sm:text-xs leading-none mt-1 truncate">{campName}</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-[9px] text-gray-500 uppercase font-black tracking-wider font-mono">Admission</span>
                    <span className="font-bold text-gray-700 text-[10px] sm:text-xs leading-none mt-1">{formatDate(student.admissionDate)}</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-[9px] text-gray-500 uppercase font-black tracking-wider">Contact</span>
                    <span className="font-bold text-gray-900 text-[10px] sm:text-xs leading-none mt-1">{student.contactNumber}</span>
                </div>
              </div>

              <div className="flex flex-col sm:hidden border-t border-gray-100 pt-2 mt-2">
                 <span className="text-[9px] text-gray-400 uppercase font-black tracking-wider">Home Address</span>
                 <p className="text-[10px] text-gray-600 font-bold leading-tight mt-1">{student.address || 'N/A'}</p>
              </div>
            </div>
            
            {/* Desktop Side Photo */}
            <div className="hidden sm:flex col-span-1 flex-col items-center">
                <div className="w-full aspect-square border-4 border-white rounded-2xl shadow-lg bg-gray-100 overflow-hidden relative group">
                    {student.photo ? (
                        <img src={student.photo} alt={student.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center opacity-30">
                            <div className="w-12 h-12 rounded-full bg-gray-400 mb-1"></div>
                            <span className="text-[8px] text-center font-bold">NO PHOTO</span>
                        </div>
                    )}
                </div>
                <div className="mt-5 text-center">
                    <div className="w-16 sm:w-20 border-b-2 border-gray-200 mb-0.5 mx-auto"></div>
                    <p className="text-[8px] text-gray-500 font-black uppercase tracking-tight">Authorized</p>
                </div>
            </div>
          </div>

          {/* Footer Card (Desktop) */}
          <div className="hidden sm:flex absolute bottom-4 left-6 right-6 justify-between items-end z-10">
            <div className="text-[8px] text-gray-500 font-bold bg-gray-50/80 px-2 py-1 rounded-md border border-gray-100 max-w-[70%]">
              <p className="truncate">
                  <span className="text-green-600 font-black mr-1">Addr:</span> {student.address}
              </p>
            </div>
            <div className="flex items-center gap-2">
                <span className="text-[7px] font-black text-gray-300 transform -rotate-90 tracking-tighter">STUDENT</span>
                <div className="w-1.5 h-8 bg-green-800 rounded-full"></div>
            </div>
          </div>

          {/* Mobile Signature Slot */}
          <div className="sm:hidden mt-auto flex justify-between items-end relative z-10 pt-4">
             <div className="w-1/2">
                <div className="w-16 border-b border-gray-300 mb-1"></div>
                <p className="text-[7px] text-gray-400 font-black uppercase">Guardian Sig</p>
             </div>
             <div className="w-1/2 flex flex-col items-end">
                <div className="w-16 border-b border-gray-300 mb-1"></div>
                <p className="text-[7px] text-gray-400 font-black uppercase">Principal Sig</p>
             </div>
          </div>
        </div>
      </div>

       {/* Background Watermark/Decoration */}
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-green-50 rounded-full flex items-center justify-center -z-10 opacity-50">
           <div className="w-32 h-32 border-4 border-green-100 rounded-full"></div>
        </div>

        <style>{`
          @media print {
            body * {
              visibility: hidden;
            }
            .print\\:hidden {
              display: none !important;
            }
            .printable-card, .printable-card * {
              visibility: visible !important;
            }
            .printable-card {
              position: absolute !important;
              left: 50% !important;
              top: 50% !important;
              transform: translate(-50%, -50%) scale(1.5) !important;
              border: 2px solid #065f46 !important;
              color-adjust: exact;
              -webkit-print-color-adjust: exact;
              width: 85.6mm !important;
              height: 54mm !important;
            }
          }
        `}</style>
      </div>
    </div>
  );
};
