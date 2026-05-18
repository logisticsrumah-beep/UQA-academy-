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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4 overflow-y-auto backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-lg relative animate-fade-in-up">
        <button onClick={onClose} className="absolute top-4 end-4 text-gray-400 hover:text-gray-600 print:hidden z-10 bg-gray-100 p-1 rounded-full border border-gray-200 transition-all hover:bg-red-50 hover:text-red-500">
          <XMarkIcon className="h-6 w-6" />
        </button>
        
        <div className="flex justify-between items-center mb-6 print:hidden">
          <h2 className="text-xl font-black text-gray-800 uppercase tracking-tight">Print Student Identity</h2>
          <button 
            onClick={handlePrint}
            className="flex items-center bg-green-600 text-white px-6 py-2.5 rounded-xl hover:bg-green-700 transition-all shadow-lg active:scale-95 font-bold"
          >
            <PrinterIcon className="h-5 w-5 me-2" />
            {t('print')}
          </button>
        </div>

        <div 
          className="printable-card bg-white border-2 border-green-800 rounded-2xl p-6 font-sans relative overflow-hidden shadow-inner"
          style={{ width: '100%', aspectRatio: '1.6 / 1' }}
          dir={language === 'ur' ? 'rtl' : 'ltr'}
        >
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-100/50 rounded-bl-full -z-0"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-green-50/50 rounded-tr-full -z-0"></div>

          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-green-800/20 pb-3 mb-5 relative z-10">
            <div className="flex-1">
              <h1 className="text-green-800 font-extrabold text-xl leading-tight">Ume Taha Quran Academy</h1>
              <p className="text-[10px] text-green-600 font-bold uppercase tracking-[0.2em]">Student Identity Card</p>
            </div>
            <div className="bg-green-800 text-white px-3 py-1 rounded-lg text-center shadow-md">
              <p className="text-[8px] uppercase font-bold opacity-80">{t('studentRollNumber')}</p>
              <p className="text-sm font-black tracking-widest">{student.rollNo}</p>
            </div>
          </div>

          {/* Student Info */}
          <div className="grid grid-cols-4 gap-4 relative z-10">
            <div className="col-span-3 space-y-3">
              <div className="flex flex-col border-s-4 border-green-600 ps-3 py-1">
                <span className="text-[9px] text-gray-500 uppercase font-black tracking-wider">{t('studentName')}</span>
                <span className="font-black text-gray-900 text-lg leading-none">{student.name}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                    <span className="text-[9px] text-gray-500 uppercase font-black tracking-wider">{t('course')} & Mode</span>
                    <span className="font-bold text-green-700 text-xs leading-none mt-1">
                        {student.courseName} 
                        <span className="mx-1.5 opacity-30">|</span>
                        <span className={`px-1.5 py-0.5 rounded text-[9px] uppercase ${student.classType === 'Online' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
                            {student.classType}
                        </span>
                    </span>
                </div>
                <div className="flex flex-col">
                    <span className="text-[9px] text-gray-500 uppercase font-black tracking-wider">Camps / Location</span>
                    <span className="font-bold text-gray-800 text-xs leading-none mt-1 truncate">{campName}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                    <span className="text-[9px] text-gray-500 uppercase font-black tracking-wider font-mono">Admission Date</span>
                    <span className="font-bold text-gray-700 text-xs leading-none mt-1">{formatDate(student.admissionDate)}</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-[9px] text-gray-500 uppercase font-black tracking-wider">Emergency Contact</span>
                    <span className="font-bold text-gray-900 text-xs leading-none mt-1">{student.contactNumber}</span>
                </div>
              </div>
            </div>
            
            {/* Student Photo */}
            <div className="col-span-1 flex flex-col items-center">
                <div className="w-full aspect-square border-4 border-white rounded-2xl shadow-lg bg-gray-100 overflow-hidden relative group">
                    {student.photo ? (
                        <img src={student.photo} alt={student.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center opacity-30">
                            <div className="w-12 h-12 rounded-full bg-gray-400 mb-1"></div>
                            <span className="text-[8px] text-center font-bold">MISSING PHOTO</span>
                        </div>
                    )}
                </div>
                <div className="mt-5 text-center">
                    <div className="w-20 border-b-2 border-gray-200 mb-0.5"></div>
                    <p className="text-[8px] text-gray-500 font-black uppercase tracking-tight">Authorized</p>
                </div>
            </div>
          </div>

          {/* Footer Card */}
          <div className="absolute bottom-4 left-6 right-6 flex justify-between items-end z-10">
            <div className="text-[8px] text-gray-500 font-bold bg-gray-50/80 px-2 py-1 rounded-md border border-gray-100">
              <p className="flex items-center gap-1">
                  <span className="text-green-600 font-black">Address:</span> {student.address}
              </p>
            </div>
            <div className="flex items-center gap-2">
                <span className="text-[7px] font-black text-gray-300 transform -rotate-90">STUDENT</span>
                <div className="w-2 h-10 bg-green-800 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Background Watermark/Decoration - Move inside if intended, or just fix tags */}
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
