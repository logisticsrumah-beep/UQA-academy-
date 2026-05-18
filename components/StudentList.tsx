import React, { useState, useEffect } from 'react';
import type { Student, FeeRecord } from '../types';
import { NewStudentForm } from './NewStudentForm';
import { PlusIcon, PencilIcon, TrashIcon, WhatsappIcon, EyeIcon, CheckIcon, PrinterIcon, XCircleIcon } from './Icons';
import { useTranslation } from '../hooks/useTranslation';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { StudentDetailsView } from './StudentDetailsView';
import { StudentCard } from './StudentCard';
import { FeeFormModal } from './FeeFormModal';

import { formatDate } from '../utils/formatters';

interface StudentListProps {
  students: Student[];
  addStudent: (student: Omit<Student, 'id'>) => Promise<Student | void>;
  deleteStudent: (studentId: string) => void;
  updateStudent: (student: Student) => Promise<void>;
  initialSearchQuery?: string;
  initialLocationFilter?: string;
  onCreateFee?: (fee: Omit<FeeRecord, 'id'>) => Promise<void | any>;
  showOnlyActive?: boolean;
  isPendingView?: boolean;
  title?: string;
}

export const StudentList: React.FC<StudentListProps> = ({ 
  students, 
  addStudent, 
  deleteStudent, 
  updateStudent, 
  initialSearchQuery = '',
  initialLocationFilter = '',
  onCreateFee,
  showOnlyActive = false,
  isPendingView = false,
  title: overridenTitle
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Student | null>(null);
  const [searchQuery, setSearchQuery] = useState(String(initialSearchQuery || ''));
  const [campFilter, setCampFilter] = useState(initialLocationFilter);
  const [statusFilter, setStatusFilter] = useState('');
  const [admissionStatusFilter, setAdmissionStatusFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [classTypeFilter, setClassTypeFilter] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [printingStudent, setPrintingStudent] = useState<Student | null>(null);
  const [feeStudent, setFeeStudent] = useState<Student | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const { workshops, camps, fees } = useData();

  useEffect(() => {
    if (initialSearchQuery) {
      setSearchQuery(initialSearchQuery);
    }
  }, [initialSearchQuery]);

  useEffect(() => {
    if (initialLocationFilter) {
      setCampFilter(initialLocationFilter);
    }
  }, [initialLocationFilter]);

  const handleAddVehicle = async (vehicle: Omit<Student, 'id'>) => {
    try {
      await addStudent(vehicle);
      handleCloseModal();
    } catch (error) {
      console.error(error);
      alert(t('alert_vehicleAddFailed') || 'Failed to add student.');
    }
  };
  
  const handleUpdateVehicle = async (updatedVehicle: Student) => {
    try {
      await updateStudent(updatedVehicle);
      handleCloseModal();
    } catch (error) {
      console.error('Failed to update student:', error);
      alert(t('alert_vehicleUpdateFailed'));
    }
  };

  const handleTerminate = async (student: Student) => {
    if (window.confirm(t('confirm_terminate') || `Are you sure you want to terminate ${student.name}?`)) {
      try {
        const leaveDate = new Date().toISOString().split('T')[0];
        await updateStudent({
          ...student,
          status: 'Terminated',
          leaveDate: leaveDate,
          leaveReason: 'Terminated by admin'
        });
        alert(t('alert_studentTerminated') || `${student.name} has been terminated successfully.`);
      } catch (error) {
        console.error('Failed to terminate student:', error);
        alert(t('alert_terminateFailed') || 'Failed to terminate student. Please try again.');
      }
    }
  };

  const handleEditClick = (vehicle: Student) => {
    setEditingVehicle(vehicle);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingVehicle(null);
  };
  
  const filteredVehicles = students.filter(v => {
    if (currentUser?.role === 'Student' && v.id !== currentUser.id) return false;
    
    if (showOnlyActive) {
      // Only show students who can pay (Active, Unpaid, New Admission, etc.)
      // Exclude Terminated and explicitly Scholarship students
      const currentStatus = String(v.status || '').trim().toLowerCase();
      const stType = String(v.studentType || '').trim().toLowerCase();
      
      const isInactive = currentStatus === 'terminated' || currentStatus === 'leave';
      const isScholarship = stType === 'scholarship';
      
      if (isInactive || isScholarship) return false;
    }
    
    if (campFilter) {
      const camp = camps.find(c => c.id === campFilter);
      const campName = camp?.name?.toLowerCase();
      const studentCamp = String(v.camps || '').toLowerCase();
      const studentCampName = camps.find(c => c.id === v.camps)?.name?.toLowerCase();
      
      if (v.camps !== campFilter && studentCamp !== campName && studentCampName !== campName) {
          return false;
      }
    }

    if (statusFilter && v.status !== statusFilter) {
      return false;
    }

    if (admissionStatusFilter && v['Admission status'] !== admissionStatusFilter) {
      return false;
    }

    if (courseFilter) {
      const studentCourses = String(v.courseName || '').split(',').map(c => c.trim().toLowerCase());
      if (!studentCourses.includes(courseFilter.toLowerCase())) {
        return false;
      }
    }

    if (classTypeFilter && v.classType !== classTypeFilter) {
      return false;
    }

    const query = String(searchQuery || '').toLowerCase();
    if (!query) return true;
    
    const sName = String(v.name || '').toLowerCase();
    const rNum = String(v.rollNo || '').toLowerCase();
    const course = String(v.classType || '').toLowerCase();
    const fName = String(v.fatherName || '').toLowerCase();
    
    return sName.includes(query) || rNum.includes(query) || course.includes(query) || fName.includes(query);
  });

  const totalPages = Math.ceil(filteredVehicles.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentVehicles = filteredVehicles.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, campFilter, statusFilter, admissionStatusFilter, courseFilter]);

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col mb-8 space-y-4 text-gray-800">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
          <h1 className="text-2xl md:text-4xl font-bold bg-clip-text text-transparent bg-linear-to-r from-green-700 to-green-900">{overridenTitle || t('students')}</h1>
          {currentUser?.role !== 'Student' && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center justify-center bg-green-600 text-white px-4 py-2 rounded-lg shadow-md hover:bg-green-700 transition-all transform active:scale-95"
            >
              <PlusIcon className="h-5 w-5 me-2" />
              {t('addNewStudent')}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder={t('dashboard_searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
              className="w-full p-2 border border-gray-300 rounded-md ps-9 text-sm focus:ring-2 focus:ring-green-500 outline-hidden transition-all"
            />
            <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none text-gray-400">
                <EyeIcon className="h-4 w-4" />
            </div>
          </div>

          {/* Camp Filter */}
          <select
            value={campFilter}
            onChange={(e) => setCampFilter(e.target.value)}
            className="p-2 border border-gray-300 rounded-md bg-white text-sm focus:ring-2 focus:ring-green-500 transition-all outline-hidden"
          >
            <option value="">{t('allCamps') || 'All Camps'}</option>
            {camps.map(loc => (
              <option key={loc.id} value={loc.id}>{loc.name}</option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-2 border border-gray-300 rounded-md bg-white text-sm focus:ring-2 focus:ring-green-500 transition-all outline-hidden"
          >
            <option value="">{t('studentStatus')}: {t('all') || 'All'}</option>
            <option value="Active">{t('activeStatus')}</option>
            <option value="Unpaid">{t('unpaidStatus')}</option>
            <option value="New Admission">{t('newAdmissionStatus')}</option>
            <option value="Pending">{t('pendingStatus')}</option>
            <option value="Terminated">{t('terminatedStatus')}</option>
          </select>

          {/* Admission Status Filter */}
          <select
            value={admissionStatusFilter}
            onChange={(e) => setAdmissionStatusFilter(e.target.value)}
            className="p-2 border border-gray-300 rounded-md bg-white text-sm focus:ring-2 focus:ring-green-500 transition-all outline-hidden"
          >
            <option value="">{t('admissionStatus')}: {t('all') || 'All'}</option>
            <option value="Done">Done</option>
            <option value="Pending">Pending</option>
          </select>

          {/* Course Filter */}
          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="p-2 border border-gray-300 rounded-md bg-white text-sm focus:ring-2 focus:ring-green-500 transition-all outline-hidden"
          >
            <option value="">{t('type')}: {t('all') || 'All'}</option>
            {workshops.map(course => (
              <option key={course.id} value={course.subName}>{course.subName}</option>
            ))}
          </select>

          {/* Class Type Filter */}
          <select
            value={classTypeFilter}
            onChange={(e) => setClassTypeFilter(e.target.value)}
            className="p-2 border border-gray-300 rounded-md bg-white text-sm focus:ring-2 focus:ring-green-500 transition-all outline-hidden"
          >
            <option value="">Class Type: All</option>
            <option value="Online">Online</option>
            <option value="Offline">Offline</option>
          </select>
        </div>
      </div>

      {selectedVehicleId && students.find(v => v.id === selectedVehicleId) && (
        <div className="mb-8 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-4 duration-300">
          <StudentDetailsView
            student={students.find(v => v.id === selectedVehicleId)!}
            feeRecords={fees.filter(f => f.studentId === selectedVehicleId)}
            onBack={() => setSelectedVehicleId(null)}
            onEdit={handleEditClick}
            onDelete={deleteStudent}
            onCreateFee={onCreateFee}
          />
        </div>
      )}

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50/50">
                <tr>
                    {!isPendingView && <th scope="col" className="px-6 py-4 text-start text-xs font-bold text-gray-500 uppercase tracking-wider">{t('studentRollNumber')}</th>}
                    <th scope="col" className="px-6 py-4 text-start text-xs font-bold text-gray-500 uppercase tracking-wider">{t('studentName')}</th>
                    <th scope="col" className="px-6 py-4 text-start text-xs font-bold text-gray-500 uppercase tracking-wider">{t('camp')}</th>
                    <th scope="col" className="px-6 py-4 text-start text-xs font-bold text-gray-500 uppercase tracking-wider">{t('course')}</th>
                    <th scope="col" className="px-6 py-4 text-start text-xs font-bold text-gray-500 uppercase tracking-wider">{t('studentStatus')}</th>
                    <th scope="col" className="px-6 py-4 text-start text-xs font-bold text-gray-500 uppercase tracking-wider">{t('admissionStatus')}</th>
                    <th scope="col" className="px-6 py-4 text-start text-xs font-bold text-gray-500 uppercase tracking-wider">{t('actions')}</th>
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
                {currentVehicles.length > 0 ? (
                    currentVehicles.map((vehicle, index) => (
                    <tr key={`${vehicle.id}-${index}`} className="hover:bg-green-50/30 transition-colors">
                        {!isPendingView && <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-green-700">{vehicle.rollNo}</td>}
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                            {vehicle.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {camps.find(c => String(c.id) === String(vehicle.camps))?.name || vehicle.camps}
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-gray-700">
                            <div className="flex flex-wrap gap-1 max-w-[150px]">
                                {String(vehicle.courseName || vehicle.classType).split(',').map((c, i) => (
                                    <span key={i} className="text-[10px] bg-gray-100 px-1.5 py-0.5 rounded truncate max-w-[100px]">
                                        {c.trim()}
                                    </span>
                                ))}
                            </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-black uppercase tracking-tighter ${
                                vehicle.status === 'Terminated' ? 'bg-red-100 text-red-700' : 
                                vehicle.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                                vehicle.status === 'New Admission' ? 'bg-blue-100 text-blue-700' :
                                vehicle.status === 'Unpaid' ? 'bg-orange-100 text-orange-700' :
                                'bg-green-100 text-green-700'
                            }`}>
                                {t(
                                    vehicle.status === 'Terminated' ? 'terminatedStatus' : 
                                    vehicle.status === 'Pending' ? 'pendingStatus' :
                                    vehicle.status === 'New Admission' ? 'newAdmissionStatus' :
                                    vehicle.status === 'Unpaid' ? 'unpaidStatus' :
                                    'activeStatus'
                                )}
                            </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-black uppercase tracking-tighter ${
                                vehicle['Admission status'] === 'Pending' ? 'bg-yellow-100 text-yellow-700' : 
                                'bg-green-100 text-green-700'
                            }`}>
                                {vehicle['Admission status'] || 'Pending'}
                            </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex items-center space-x-2 rtl:space-x-reverse">
                                <button onClick={() => setSelectedVehicleId(vehicle.id)} className="p-1.5 text-green-600 hover:bg-green-100 rounded-lg transition-all" title={t('details')}>
                                    <EyeIcon className="h-5 w-5"/>
                                </button>
                                <button onClick={() => handleEditClick(vehicle)} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition-all" title={t('edit')}>
                                    <PencilIcon className="h-5 w-5"/>
                                </button>
                                <button onClick={() => setPrintingStudent(vehicle)} className="p-1.5 text-orange-600 hover:bg-orange-100 rounded-lg transition-all" title={t('printStudentCard')}>
                                    <PrinterIcon className="h-5 w-5"/>
                                </button>
                                {onCreateFee && currentUser?.role !== 'Student' && (
                                    <button onClick={() => setFeeStudent(vehicle)} className="p-1.5 text-green-600 hover:bg-green-100 rounded-lg transition-all" title={t('payFee')}>
                                        <CheckIcon className="h-5 w-5"/>
                                    </button>
                                )}
                                {vehicle.status !== 'Terminated' && currentUser?.role !== 'Student' && (
                                    <button onClick={() => handleTerminate(vehicle)} className="p-1.5 text-red-600 hover:bg-red-100 rounded-lg transition-all" title={t('terminate')}>
                                        <XCircleIcon className="h-5 w-5"/>
                                    </button>
                                )}
                            </div>
                        </td>
                    </tr>
                ))
                ) : (
                    <tr>
                        <td colSpan={isPendingView ? 6 : 7} className="text-center py-20 text-gray-400 italic">
                            {t('noVehicleFound')}
                        </td>
                    </tr>
                )}
            </tbody>
            </table>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {currentVehicles.length > 0 ? (
            currentVehicles.map((vehicle, index) => (
                <div key={`${vehicle.id}-${index}`} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-5">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex gap-3">
                                <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center shrink-0 border border-green-100">
                                    <span className="text-green-700 font-black text-sm">{vehicle.rollNo?.slice(-2)}</span>
                                </div>
                                <div>
                                    <h3 className="font-black text-gray-900 text-lg leading-none mb-1">{vehicle.name}</h3>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-black text-green-600 bg-green-50 px-1.5 py-0.5 rounded uppercase tracking-wider">{vehicle.rollNo}</span>
                                        <span className="text-[10px] font-bold text-gray-400">•</span>
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{vehicle.classType}</span>
                                    </div>
                                </div>
                            </div>
                            <div className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                                vehicle.status === 'Terminated' ? 'bg-red-50 text-red-600 border border-red-100' : 
                                vehicle.status === 'Pending' ? 'bg-yellow-50 text-yellow-600 border border-yellow-100' :
                                vehicle.status === 'New Admission' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                                vehicle.status === 'Unpaid' ? 'bg-orange-50 text-orange-600 border border-orange-100' :
                                'bg-green-50 text-green-600 border border-green-100'
                            }`}>
                                {t(
                                    vehicle.status === 'Terminated' ? 'terminatedStatus' : 
                                    vehicle.status === 'Pending' ? 'pendingStatus' :
                                    vehicle.status === 'New Admission' ? 'newAdmissionStatus' :
                                    vehicle.status === 'Unpaid' ? 'unpaidStatus' :
                                    'activeStatus'
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-y-3 mb-5">
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Courses</p>
                                <div className="flex flex-wrap gap-1">
                                    {String(vehicle.courseName || 'General').split(',').map((c, i) => (
                                        <span key={i} className="text-[10px] font-bold text-gray-700 bg-gray-100 px-1.5 py-0.5 rounded">
                                            {c.trim()}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Location</p>
                                <p className="text-xs font-bold text-gray-700 truncate">{camps.find(c => String(c.id) === String(vehicle.camps))?.name || vehicle.camps || '-'}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Admission</p>
                                <p className={`text-xs font-black ${vehicle['Admission status'] === 'Pending' ? 'text-yellow-600' : 'text-green-600'}`}>
                                    {vehicle['Admission status'] || 'Pending'}
                                </p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Joined</p>
                                <p className="text-xs font-bold text-gray-700">{formatDate(vehicle.admissionDate)}</p>
                            </div>
                        </div>

                        <div className="flex gap-2 pt-4 border-t border-gray-50">
                            <button 
                                onClick={() => setSelectedVehicleId(vehicle.id)}
                                className="flex-1 flex items-center justify-center gap-2 bg-gray-50 text-gray-700 py-2.5 rounded-xl text-xs font-black hover:bg-gray-100 transition-colors border border-gray-100 shadow-xs"
                            >
                                <EyeIcon className="h-4 w-4" />
                                {t('details')}
                            </button>
                            <button 
                                onClick={() => handleEditClick(vehicle)}
                                className="flex-1 flex items-center justify-center gap-2 bg-blue-50 text-blue-700 py-2.5 rounded-xl text-xs font-black hover:bg-blue-100 transition-colors border border-blue-100 shadow-xs"
                            >
                                <PencilIcon className="h-4 w-4" />
                                {t('edit')}
                            </button>
                        </div>
                    </div>

                    {/* Quick Access Actions Bar */}
                    <div className="bg-gray-50/80 px-2 py-2 flex gap-2 border-t border-gray-100 overflow-x-auto no-scrollbar">
                        <button 
                            onClick={() => setPrintingStudent(vehicle)}
                            className="shrink-0 flex items-center gap-2 bg-white text-gray-600 hover:text-green-600 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase border border-gray-200 transition-all active:scale-95 shadow-xs"
                        >
                            <PrinterIcon className="h-3.5 w-3.5" />
                            Card
                        </button>
                        {onCreateFee && currentUser?.role !== 'Student' && (
                            <button 
                                onClick={() => setFeeStudent(vehicle)}
                                className="shrink-0 flex items-center gap-2 bg-white text-green-700 hover:bg-green-600 hover:text-white px-3 py-1.5 rounded-lg text-[10px] font-black uppercase border border-green-200 transition-all active:scale-95 shadow-xs"
                            >
                                <CheckIcon className="h-3.5 w-3.5" />
                                {t('payFee')}
                            </button>
                        )}
                        {vehicle.status !== 'Terminated' && currentUser?.role !== 'Student' && (
                            <button 
                                onClick={() => handleTerminate(vehicle)}
                                className="shrink-0 flex items-center gap-2 bg-white text-red-600 hover:bg-red-600 hover:text-white px-3 py-1.5 rounded-lg text-[10px] font-black uppercase border border-red-200 transition-all active:scale-95 shadow-xs ml-auto"
                            >
                                <XCircleIcon className="h-3.5 w-3.5" />
                                {t('terminate')}
                            </button>
                        )}
                    </div>
                </div>
            ))
        ) : (
            <div className="text-center py-10 bg-white rounded-xl shadow-md text-gray-500">
                {t('noVehicleFound')}
            </div>
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-2 mt-8 pb-8">
          <button
            onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className={`px-3 py-1 rounded-md border ${currentPage === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
          >
            {t('previous') || 'Prev'}
          </button>
          <span className="text-sm font-medium text-gray-600 px-2">
            {currentPage} / {totalPages}
          </span>
          <button
            onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className={`px-3 py-1 rounded-md border ${currentPage === totalPages ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
          >
            {t('next') || 'Next'}
          </button>
        </div>
      )}

      {isModalOpen && (
        <NewStudentForm
          onClose={handleCloseModal}
          addStudent={handleAddVehicle}
          updateStudent={handleUpdateVehicle}
          studentToEdit={editingVehicle}
        />
      )}

      {printingStudent && (
        <StudentCard 
            student={printingStudent}
            onClose={() => setPrintingStudent(null)}
        />
      )}

      {feeStudent && onCreateFee && (
          <FeeFormModal 
            student={feeStudent}
            onClose={() => setFeeStudent(null)}
            onSubmit={async (fee) => {
                await onCreateFee(fee);
                setFeeStudent(null);
            }}
          />
      )}
    </div>
  );
};
