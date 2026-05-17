import React, { useRef } from 'react';
import type { Student } from '../types';
import { useTranslation } from '../hooks/useTranslation';
import { PrinterIcon, XMarkIcon } from './Icons';

interface StudentCardProps {
  student: Student;
  onClose: () => void;
}

export const StudentCard: React.FC<StudentCardProps> = ({ student, onClose }) => {
  const { t, language } = useTranslation();
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md relative animate-fade-in-up">
        <button onClick={onClose} className="absolute top-4 end-4 text-gray-400 hover:text-gray-600 print:hidden">
          <XMarkIcon className="h-6 w-6" />
        </button>
        
        <div className="flex justify-between items-center mb-6 print:hidden">
          <h2 className="text-xl font-bold text-gray-800">{t('printStudentCard')}</h2>
          <button 
            onClick={handlePrint}
            className="flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <PrinterIcon className="h-5 w-5 me-2" />
            {t('print')}
          </button>
        </div>

        <div 
          className="printable-card bg-white border-2 border-green-800 rounded-lg p-6 font-sans relative overflow-hidden"
          style={{ width: '100%', aspectRatio: '1.6 / 1' }}
          dir={language === 'ur' ? 'rtl' : 'ltr'}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-green-800 pb-2 mb-4">
            <div className="flex-1">
              <h1 className="text-green-800 font-bold text-lg leading-tight">Ume taha Quran Academy</h1>
              <p className="text-[10px] text-gray-600 font-black uppercase tracking-wider">Student card</p>
            </div>
            <div className="bg-green-800 text-white p-1 rounded text-center min-w-[60px]">
              <p className="text-[8px] uppercase font-bold">{t('studentRollNumber')}</p>
              <p className="text-sm font-bold">{student.rollNo}</p>
            </div>
          </div>

          {/* Student Info */}
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 space-y-1.5 text-[11px]">
              <div className="flex flex-col">
                <span className="text-[9px] text-gray-500 uppercase font-bold">{t('studentName')}</span>
                <span className="font-black text-gray-900 leading-none">{student.name}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col">
                    <span className="text-[9px] text-gray-500 uppercase font-bold">{t('course')}</span>
                    <span className="font-bold text-green-700 leading-none">{student.courseName} | {student.classType}</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-[9px] text-gray-500 uppercase font-bold">{t('camp')}</span>
                    <span className="font-bold text-gray-800 leading-none">{student.camps}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col">
                    <span className="text-[9px] text-gray-500 uppercase font-bold">{t('status')}</span>
                    <span className={`font-bold leading-none ${student.status === 'Active' ? 'text-green-600' : 'text-red-600'}`}>{student.status}</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-[9px] text-gray-500 uppercase font-bold">{t('type') || 'Type'}</span>
                    <span className="font-bold text-gray-800 leading-none">{student.studentType}</span>
                </div>
              </div>
            </div>
            
            {/* Student Photo */}
            <div className="flex flex-col items-center justify-center border-2 border-gray-100 rounded-md p-0.5 bg-gray-50 aspect-square overflow-hidden shadow-inner">
              {student.photo ? (
                <img src={student.photo} alt={student.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center opacity-30">
                    <div className="w-12 h-12 rounded-full bg-gray-400 mb-1"></div>
                    <span className="text-[8px] text-center">NO PHOTO</span>
                </div>
              )}
            </div>
          </div>

          {/* Footer Card */}
          <div className="absolute bottom-4 left-6 right-6 flex justify-between items-end">
            <div className="text-[8px] text-gray-500 font-medium">
              <p>Issue Date: {new Date().toLocaleDateString()}</p>
              <p>Location: {student.address}</p>
            </div>
            <div className="text-center">
              <div className="w-20 border-b border-gray-400 mb-1"></div>
              <p className="text-[8px] text-gray-600 font-bold uppercase tracking-widest">{t('managerSignature')}</p>
            </div>
          </div>

          {/* Background Watermark/Decoration */}
          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-green-50 rounded-full flex items-center justify-center -z-10 opacity-50">
             <div className="w-32 h-32 border-4 border-green-100 rounded-full"></div>
          </div>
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
