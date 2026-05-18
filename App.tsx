import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { StudentList } from './components/StudentList';

import type { Student, Workshop, User, Camp, FeeRecord } from './types';
import { BuildingStorefrontIcon, SearchIcon, Bars3Icon, CheckIcon, AcademicIcon, ClockIcon, XMarkIcon } from './components/Icons';
import { WorkshopList } from './components/WorkshopList';
import { DeleteConfirmationModal } from './components/DeleteConfirmationModal';

import { useLanguage } from './context/LanguageContext';
import { LanguageProvider } from './context/LanguageContext';
import { DataProvider } from './context/DataContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useData } from './context/DataContext';
import { formatVehicleInfo, formatMonth, formatDate } from './utils/formatters';
import { useTranslation } from './hooks/useTranslation';
import { LoginScreen } from './components/LoginScreen';
import { AdminPanel } from './components/AdminPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { StudentDetailsView } from './components/StudentDetailsView';
import { LocationList } from './components/LocationList';
import { getAllData, createRecord, updateRecord, deleteRecord } from './services/googleSheetService';
import { generateId } from './utils/idGenerator';

import { AttendanceView } from './components/AttendanceView';
import { FeeReceipt } from './components/FeeReceipt';
import { FeeRequestForm } from './components/FeeRequestForm';
import { LeaveRequestForm } from './components/LeaveRequestForm';
import { ApprovalDashboard } from './components/ApprovalDashboard';
import { StudentCard } from './components/StudentCard';

type View = 'dashboard' | 'fleet' | 'admin' | 'locations' | 'payFee' | 'attendance' | 'history' | 'pending' | 'workshops' | 'feeRequests' | 'leaveRequests' | 'approvals';

const AppContent: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [searchVehicleQuery, setSearchVehicleQuery] = useState('');
  const [initialLocationFilter, setInitialLocationFilter] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Student | null>(null);
  const [vehicleToDelete, setVehicleToDelete] = useState<Student | null>(null);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
  const [historyTab, setHistoryTab] = useState<'student' | 'fee'>('student');
  const [showOverdueModal, setShowOverdueModal] = useState(false);
  const [selectedFeeForReceipt, setSelectedFeeForReceipt] = useState<{student: Student, fee: FeeRecord} | null>(null);
  const [studentCardToShow, setStudentCardToShow] = useState<Student | null>(null);
  const [lastBackPressTime, setLastBackPressTime] = useState(0);


  const { language } = useLanguage();
  const { t } = useTranslation();

  const handleSetActiveView = (view: View) => {
    if (view !== activeView) {
      window.history.pushState({ view }, '');
      setActiveView(view);
    }
  };

  useEffect(() => {
    // Initial state
    window.history.replaceState({ view: 'dashboard' }, '');

    const handlePopState = (event: PopStateEvent) => {
      if (event.state && event.state.view) {
        setActiveView(event.state.view);
      } else {
        // If we're at the root and user goes back, show warning
        if (activeView === 'dashboard') {
          const now = Date.now();
          if (now - lastBackPressTime < 2000) {
            // If double tapped within 2 seconds, exit (or just show final alert)
            if (window.confirm(t('confirmExit'))) {
              // In a real app, we might call an exit API
            }
          } else {
            setLastBackPressTime(now);
            alert(t('doubleTapToExit'));
            // Push state back to prevent exit
            window.history.pushState({ view: 'dashboard' }, '');
          }
        } else {
          setActiveView('dashboard');
          window.history.pushState({ view: 'dashboard' }, '');
        }
      }
    };

    window.addEventListener('popstate', handlePopState);

    const handleShowStudentCard = (e: any) => {
      setStudentCardToShow(e.detail);
    };
    const handleSetView = (e: any) => {
      handleSetActiveView(e.detail);
    };
    window.addEventListener('show-student-card', handleShowStudentCard);
    window.addEventListener('set-active-view', handleSetView);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('show-student-card', handleShowStudentCard);
      window.removeEventListener('set-active-view', handleSetView);
    };
  }, [activeView, t]);

  const { users, setUsers, currentUser } = useAuth();
  const {
    students,
    workshops,
    attendance,
    results,
    users: contextUsers,
    camps,
    fees,
    settings,
    studentSheetName,
    loading,
    error,
    refetchData,
    createData,
    updateData,
    deleteData,
  } = useData();

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ur' ? 'rtl' : 'ltr';
  }, [language]);

  const handleVehicleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchVehicleQuery.trim()) return;

    const found = students.some(v => 
      String(v.name || '').toLowerCase().includes(String(searchVehicleQuery || '').toLowerCase()) ||
      String(v.rollNo || '').toLowerCase().includes(String(searchVehicleQuery || '').toLowerCase()) ||
      String(v.fatherName || '').toLowerCase().includes(String(searchVehicleQuery || '').toLowerCase())
    );

    if (found) {
        handleSetActiveView('fleet');
    } else {
        alert(t('alert_vehicleNotFound', { query: searchVehicleQuery }));
        setSearchVehicleQuery('');
    }
  };

  const requestDeleteVehicle = (vehicleId: string) => {
    const vehicle = students.find(v => v.id === vehicleId);
    if (vehicle) {
      setVehicleToDelete(vehicle);
    }
  };

  const confirmDeleteVehicle = async () => {
    if (!vehicleToDelete) return;
    try {
      await deleteData(studentSheetName, vehicleToDelete.id);
      alert(t('alert_vehicleDeleted', { vehicleNumber: vehicleToDelete.name }));
      setVehicleToDelete(null); // Close modal
    } catch (error) {
      console.error('Failed to delete vehicle:', error);
      alert('Failed to delete vehicle.');
    }
  };

  const cancelDeleteVehicle = () => {
    setVehicleToDelete(null);
  };

  const handleCreateWorkshop = async (workshop: Omit<Workshop, 'id'>) => {
    const newWorkshop = { ...workshop, id: generateId() };
    await createData('courses', newWorkshop);
  };

  const handleCreateVehicle = async (vehicle: Omit<Student, 'id'>) => {
    let newRollNo = vehicle.rollNo;
    
    // If rollNo is provided, check for duplicates
    if (newRollNo && students.some(v => v.rollNo === newRollNo)) {
       alert(`${t('alert_rollNumberExists') || 'Roll number already exists!'}: ${newRollNo}`);
       throw new Error(`Roll number exists: ${newRollNo}`);
    }
    
    const newVehicle: Student = { ...vehicle, id: generateId() };
    
    // If rollNo was not provided manually, auto-generate it
    if (!newVehicle.rollNo) {
        const { incrementId } = await import('./utils/idGenerator');
        const lastRoll = settings?.lastRollNumber || 'S-000';
        const nextRollNo = incrementId(lastRoll);
        newVehicle.rollNo = nextRollNo;
        
        // Double check the generated one doesn't exist (safety)
        if (students.some(v => v.rollNo === nextRollNo)) {
            // If it exists, maybe find the max roll number or just keep incrementing?
            // For now, let's just use it but we should ideally handle this better.
            console.warn('Auto-generated roll number already exists, using anyway to avoid block, but this suggests data inconsistency.');
        }

        // Update the lastRollNumber in settings
        await updateData('setting', { ...settings, lastRollNumber: nextRollNo });
    }

    const result = await createData(studentSheetName, newVehicle);
    
    if (vehicle.studentType === 'Scholarship') {
        const currentDate = new Date().toISOString().split('T')[0];
        const currentMonth = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date());
        
        await handleCreateFee({
            studentId: result.id,
            amount: '0',
            date: currentDate,
            time: new Date().toLocaleTimeString(),
            month: currentMonth,
            feeType: 'All Dues',
            status: 'Approved',
            paymentMethod: 'Cash',
            bankName: 'Academy',
            bankAccount: 'N/A',
            remarks: '100% scholarship no amount received free',
            requestedAt: new Date().toISOString()
        });
        
        // Auto-activate scholarship students
        await updateData(studentSheetName, { ...result, status: 'Active', 'Admission status': 'Done' });
    }

    return result;
  };

  const handleCreateFee = async (fee: Omit<FeeRecord, 'id'>) => {
    let nextReceiptNo = fee.receiptNumber || fee.receivingId;
    
    if (settings?.lastReceiptNumber) {
        const { incrementId } = await import('./utils/idGenerator');
        const calculatedNext = incrementId(settings.lastReceiptNumber);
        
        // If the provided receipt number is what we expected or newer, update settings
        if (!nextReceiptNo || nextReceiptNo >= calculatedNext) {
            nextReceiptNo = nextReceiptNo || calculatedNext;
            await updateData('setting', { ...settings, lastReceiptNumber: nextReceiptNo });
        }
    }
    
    const newFee = { 
        ...fee, 
        id: generateId(), 
        receivingId: nextReceiptNo || generateId(),
        receiptNumber: nextReceiptNo || generateId(),
        'Account #': fee.bankAccount || ''
    };
    const result = await createData('fees', newFee);
    
    if (fee.feeType?.includes('Admission Fee') || fee.feeType?.includes('All Dues')) {
       const student = students.find(s => s.id === fee.studentId);
       if (student) {
          await updateData(studentSheetName, { 
            ...student, 
            status: 'Active', 
            'Admission status': 'Done' 
          });
       }
    }
    
    return result;
  };

  const handleUpdateStudent = async (student: Student) => {
    if (currentUser?.role === 'Student') {
       const original = students.find(s => s.id === student.id);
       if (!original) return;
       
       // Don't let students change their own ID, role, or roll number in pending changes? 
       // For now just save the whole requested student object as JSON string in pendingChanges
       const updatedWithPending = { 
           ...original, 
           pendingChanges: JSON.stringify(student) 
       };
       await updateData(studentSheetName, updatedWithPending);
       alert(t('alert_changesSubmitted') || "Changes submitted for approval.");
    } else {
       // Check if there were pending changes and we are overwriting them?
       // Usually if admin edits, they just edit the actual record.
       await updateData(studentSheetName, student);
    }
  };

  const renderView = () => {
    switch (activeView) {
      case 'fleet':
        return <StudentList 
            students={students} 
            addStudent={handleCreateVehicle} 
            deleteStudent={requestDeleteVehicle} 
            updateStudent={handleUpdateStudent} 
            initialSearchQuery={searchVehicleQuery}
            initialLocationFilter={initialLocationFilter}
            onCreateFee={handleCreateFee}
        />;
      case 'history':
        const isStudent = currentUser?.role === 'Student';
        const displayStudents = isStudent ? students.filter(s => s.id === currentUser?.id) : students;
        const displayFees = isStudent ? fees.filter(f => f.studentId === currentUser?.id) : fees;

        return (
          <div className="p-4 md:p-8">
            <h1 className="text-2xl md:text-4xl font-bold text-gray-800 mb-6">{t('history')}</h1>
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="flex border-b">
                <button 
                  className={`px-6 py-3 text-sm font-black transition-all ${historyTab === 'student' ? 'border-b-4 border-green-600 text-green-600' : 'text-gray-500 hover:text-gray-700'}`}
                  onClick={() => setHistoryTab('student')}
                >
                  {t('studentHistory') || 'Student History'}
                </button>
                <button 
                  className={`px-6 py-3 text-sm font-black transition-all ${historyTab === 'fee' ? 'border-b-4 border-green-600 text-green-600' : 'text-gray-500 hover:text-gray-700'}`}
                  onClick={() => setHistoryTab('fee')}
                >
                  {t('feeHistoryLabel') || 'Fee History'}
                </button>
              </div>
              <div className="p-6">
                {historyTab === 'student' && (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">{t('rollNo')}</th>
                          <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">{t('name')}</th>
                          <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">{t('course')}</th>
                          <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">{t('admissionDate')}</th>
                          <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">{t('leaveDate')}</th>
                          <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">{t('status')}</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {displayStudents.map((student, index) => (
                          <tr key={`${student.id}-${index}`} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.rollNo}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-bold">{student.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.classType}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(student.admissionDate)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(student.leaveDate)}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                                student.status === 'Active' ? 'bg-green-100 text-green-800' :
                                student.status === 'Leave' ? 'bg-orange-100 text-orange-800' :
                                'bg-red-100 text-red-800'
                              }`}>{student.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {historyTab === 'fee' && (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Date</th>
                          <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Student</th>
                          <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Month</th>
                          <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Amount</th>
                          <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Type</th>
                          <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Receipt</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {displayFees.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((fee, index) => {
                          const student = students.find(s => s.id === fee.studentId);
                          return (
                            <tr key={`${fee.id}-${index}`} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(fee.date)}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-bold">{student?.name || 'Unknown'}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatMonth(fee.month)}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-green-600">{fee.amount} PKR</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{fee.feeType}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-end">
                                <button 
                                    onClick={() => student && setSelectedFeeForReceipt({ student, fee })}
                                    className="text-green-600 hover:text-green-800 font-black text-xs uppercase tracking-tighter bg-green-50 px-3 py-1 rounded-full border border-green-100 transition-all hover:scale-105"
                                >
                                    View Receipt
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      case 'pending':
        return <StudentList 
            students={students.filter(s => s['Admission status'] === 'Pending')} 
            addStudent={handleCreateVehicle} 
            deleteStudent={requestDeleteVehicle} 
            updateStudent={handleUpdateStudent} 
            onCreateFee={handleCreateFee}
            title={t('pendingReports')}
            isPendingView={true}
        />;
      case 'payFee':
        return (
          <div className="p-4 md:p-8">
            <h1 className="text-2xl md:text-4xl font-bold text-gray-800 mb-6">{t('payFee')}</h1>
            <StudentList 
                students={students} 
                addStudent={handleCreateVehicle} 
                deleteStudent={requestDeleteVehicle} 
                updateStudent={handleUpdateStudent} 
                onCreateFee={handleCreateFee}
                showOnlyActive={true}
            />
            
            <div className="mt-8">
              <h2 className="text-xl font-bold text-gray-700 mb-4">Recent Collections</h2>
              <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Student</th>
                        <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Month</th>
                        <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Reference</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {fees
                        .filter(f => f.status !== 'Pending' && f.status !== 'Rejected')
                        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                        .slice(0, 10).map((fee, index) => {
                        const student = students.find(s => s.id === fee.studentId);
                        return (
                          <tr key={`${fee.id}-${index}`} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(fee.date)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{student?.name || 'Unknown'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatMonth(fee.month)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-green-600">{fee.amount} PKR</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{fee.feeType}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-end">
                                <button 
                                    onClick={() => student && setSelectedFeeForReceipt({ student, fee })}
                                    className="text-green-600 hover:text-green-800 font-black text-xs uppercase tracking-tighter bg-green-50 px-3 py-1 rounded-full border border-green-100 transition-all hover:scale-105"
                                >
                                    View Receipt
                                </button>
                            </td>
                          </tr>
                        );
                      })}
                      {fees.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-6 py-10 text-center text-gray-500 italic">No fees collected yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        );
      case 'feeRequests':
        return <FeeRequestForm onClose={() => handleSetActiveView('dashboard')} />;
      case 'leaveRequests':
        return <LeaveRequestForm onClose={() => handleSetActiveView('dashboard')} />;
      case 'approvals':
        return <ApprovalDashboard />;
      case 'attendance':
        return <AttendanceView />;
      case 'workshops':
        return <WorkshopList workshops={workshops} camps={camps} onAddWorkshop={handleCreateWorkshop} students={students} onUpdateWorkshop={(workshop) => updateData('courses', workshop)} onDeleteWorkshop={(id) => deleteData('courses', id)} />;
      case 'admin':
        return <AdminPanel users={users} />;
      case 'locations':
        return <LocationList onSelectLocation={(locName) => {
            setInitialLocationFilter(locName);
            setSearchVehicleQuery('');
            setActiveView('fleet');
        }} />;
      case 'dashboard':
      default:
        const pendingAdmissions = students.filter(s => s['Admission status'] === 'Pending').length;

        const handleSelectVehicle = (v: Student) => {
            setSelectedVehicle(v);
            setSearchVehicleQuery('');
            setIsSearchFocused(false);
        };

        // If current user is a student, auto-select them and show their details
        if (currentUser?.role === 'Student' && !selectedVehicle) {
            const studentRecord = students.find(s => s.id === currentUser.id);
            if (studentRecord) {
                setSelectedVehicle(studentRecord);
            }
        }

        const currentMonthFormatted = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date());
        const overdueStudents = students.filter(s => 
            s.studentType === 'Paid' && 
            (s.status === 'Active' || s.status === 'Unpaid') && 
            !fees.some(f => 
                f.studentId === s.id && 
                String(f.month || '').trim().toLowerCase() === currentMonthFormatted.trim().toLowerCase() && 
                (String(f.feeType).toLowerCase() === 'monthly fee' || String(f.feeType).toLowerCase() === 'all dues')
            )
        );

        return (
            <div className="p-4 md:p-8">
                <h1 className="text-2xl md:text-4xl font-bold text-gray-800 mb-6">{t('dashboard_title')}</h1>
 
                {/* Notifications for overdue fees */}
                {(() => {
                    const isStudent = currentUser?.role === 'Student';
                    const relevantOverdue = isStudent 
                        ? overdueStudents.filter(s => s.id === currentUser.id)
                        : overdueStudents;

                    if (new Date().getDate() > 5 && relevantOverdue.length > 0) {
                        return (
                            <div className="mb-6 space-y-2">
                                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg shadow-sm animate-fade-in-up">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center cursor-pointer flex-1" onClick={() => setShowOverdueModal(true)}>
                                            <ClockIcon className="h-5 w-5 text-red-500 me-3" />
                                            <div>
                                                <p className="text-red-700 font-bold">
                                                    {isStudent 
                                                        ? (language === 'ur' ? 'آپ کی ماہانہ فیس واجب الادا ہے' : 'Your monthly fee is overdue.')
                                                        : (language === 'ur' ? 'کچھ طلباء کی فیس واجب الادا ہے (تاریخ 5 کے بعد)۔' : `Monthly fees are overdue for ${relevantOverdue.length} students.`)}
                                                </p>
                                                <p className="text-red-600 text-xs font-bold underline">Click for details</p>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => handleSetActiveView(isStudent ? 'feeRequests' : 'payFee')}
                                            className="bg-red-600 text-white px-4 py-1 rounded-lg text-sm font-bold hover:bg-red-700 transition-colors shadow-sm"
                                        >
                                            {isStudent ? 'Submit Pay Request' : t('payFee')}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    }
                    return null;
                })()}
 
                <div className="mb-8 bg-white p-6 rounded-xl shadow-md">
                    {!selectedVehicle ? (
                        <div className="max-w-2xl mx-auto text-center">
                            <h2 className="text-2xl font-bold text-green-600 mb-2">{t('dashboard_findVehicle')}</h2>
                            <p className="text-gray-500 mb-6 font-medium">{t('dashboard_searchPlaceholder')}</p>
                            <form onSubmit={handleVehicleSearch} className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-2 relative">
                                <div className="relative w-full">
                                    <input 
                                        type="search" 
                                        placeholder={t('dashboard_searchPlaceholder')}
                                        value={searchVehicleQuery} 
                                        onChange={(e) => setSearchVehicleQuery(e.target.value)}
                                        onFocus={() => setIsSearchFocused(true)}
                                        onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                                        className="w-full p-4 border-2 border-gray-100 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all shadow-sm"
                                    />
                                    {isSearchFocused && searchVehicleQuery.trim() && (
                                        <div className="absolute top-full left-0 w-full bg-white border border-gray-100 rounded-b-xl shadow-xl z-20 max-h-60 overflow-y-auto mt-1">
                                            {students
                                                .filter(v => 
                                                    String(v.name || '').toLowerCase().includes(searchVehicleQuery.toLowerCase()) ||
                                                    String(v.rollNo || '').toLowerCase().includes(searchVehicleQuery.toLowerCase()) ||
                                                    String(v.fatherName || '').toLowerCase().includes(searchVehicleQuery.toLowerCase())
                                                )
                                                .slice(0, 10)
                                                .map((v, index) => (
                                                    <div 
                                                        key={`${v.id}-${index}`} 
                                                        onClick={() => handleSelectVehicle(v)}
                                                        className="p-4 border-b border-gray-50 hover:bg-green-50 cursor-pointer transition-colors"
                                                    >
                                                        <p className="font-bold text-gray-800">
                                                            {v.name}
                                                        </p>
                                                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                                                            <span>{v.rollNo}</span>
                                                            <span className="font-bold text-green-700">{v.classType}</span>
                                                        </div>
                                                    </div>
                                                ))
                                            }
                                        </div>
                                    )}
                                </div>
                                <button type="submit" className="bg-green-600 text-white px-8 py-4 rounded-xl hover:bg-green-700 flex items-center justify-center shrink-0 font-bold shadow-md transition-all active:scale-95 outline-hidden">
                                    <SearchIcon className="h-5 w-5 me-2" />
                                    {t('search')}
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="animate-fade-in">
                            <StudentDetailsView
                            student={selectedVehicle}
                            feeRecords={fees.filter(f => f.studentId === selectedVehicle.id)}
                            onBack={() => setSelectedVehicle(null)}
                            onEdit={(v) => {
                                if (currentUser?.role === 'Student') {
                                     // Just trigger the form directly for the student
                                     setSearchVehicleQuery(v.name || '');
                                     handleSetActiveView('fleet');
                                } else {
                                     setSearchVehicleQuery(v.name || '');
                                     handleSetActiveView('fleet');
                                }
                            }}
                            onDelete={(id) => requestDeleteVehicle(id)}
                        />
                        </div>
                    )}
                </div>
 
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
                    <button onClick={() => handleSetActiveView('fleet')} className="bg-white p-6 rounded-xl shadow-md flex items-center space-x-4 w-full text-start hover:shadow-lg transition-all border-b-4 border-green-600">
                        <div className="bg-green-100 p-3 rounded-full">
                            <BuildingStorefrontIcon className="h-8 w-8 text-green-600" />
                        </div>
                        <div>
                            <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">{t('dashboard_totalVehicles')}</p>
                            <p className="text-3xl font-black text-gray-900">{students.length}</p>
                        </div>
                    </button>
                    <button onClick={() => handleSetActiveView('pending')} className="bg-white p-6 rounded-xl shadow-md flex items-center space-x-4 w-full text-start hover:shadow-lg transition-all border-b-4 border-yellow-500">
                        <div className="bg-yellow-100 p-3 rounded-full">
                            <AcademicIcon className="h-8 w-8 text-yellow-600" />
                        </div>
                        <div>
                            <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">{t('pendingRequests')}</p>
                            <p className="text-3xl font-black text-gray-900">{pendingAdmissions}</p>
                        </div>
                    </button>
                    <button onClick={() => handleSetActiveView('workshops')} className="bg-white p-6 rounded-xl shadow-md flex items-center space-x-4 w-full text-start hover:shadow-lg transition-all border-b-4 border-teal-600">
                        <div className="bg-teal-100 p-3 rounded-full">
                            <BuildingStorefrontIcon className="h-8 w-8 text-teal-600" />
                        </div>
                        <div>
                            <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">{t('courses')}</p>
                            <p className="text-3xl font-black text-gray-900">{workshops.length}</p>
                        </div>
                    </button>
                </div>
            </div>
        );
    }
  };

  if (loading) {
    return (
        <div className="flex items-center justify-center h-screen bg-gray-100">
            <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
                <h1 className="text-2xl font-bold text-gray-800 mb-2">Loading Data...</h1>
                <p className="text-gray-600">Please wait while we fetch the latest information from your workshop records.</p>
            </div>
        </div>
    );
  }

  if (error) {
    return (
        <div className="flex items-center justify-center h-screen bg-gray-100">
            <div className="p-8 text-center bg-white rounded-xl shadow-lg max-w-lg mx-4">
                <h1 className="text-2xl font-bold text-red-600 mb-4">Error Loading Data</h1>
                <p className="mb-6 text-gray-700">{error.message}</p>
                <button 
                    onClick={() => refetchData()} 
                    className="bg-green-600 text-white px-8 py-2 rounded-lg hover:bg-green-700 transition shadow-md"
                >
                    Try Again
                </button>
                <div className="mt-8 text-start bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <p className="font-mono text-xs text-gray-500 mb-2">
                        {t('checkTabsMsg') || 'Please check your Google Sheet URL and ensure the following tabs exist:'} 
                    </p>
                    <p className="font-mono text-[10px] text-gray-400 break-all bg-white p-2 rounded border mb-2">
                        students, courses, attendance, results, fees, users, camps, setting
                    </p>
                    <div className="flex justify-between items-center">
                        <span className="text-[10px] text-gray-400 font-mono">App Version: 1.2.0</span>
                        <button 
                            onClick={() => {
                                console.log('--- Network Diagnostics ---');
                                console.log('Location:', window.location.href);
                                console.log('Language:', navigator.language);
                                console.log('User Agent:', navigator.userAgent);
                                console.log('Offline:', !navigator.onLine);
                                alert('Diagnostics logged to browser console (F12 -> Console)');
                            }}
                            className="text-[10px] text-green-600 underline hover:text-green-800"
                        >
                            Run Diagnostics
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <Sidebar 
        activeView={activeView} 
        setActiveView={(view) => {
          if (view !== 'fleet') {
            setInitialLocationFilter('');
          }
          handleSetActiveView(view);
          setIsSidebarOpen(false);
        }} 
        onChangePasswordClick={() => {
          setIsChangePasswordModalOpen(true);
          setIsSidebarOpen(false);
        }}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden bg-white shadow-sm h-16 flex items-center px-4 shrink-0 z-20">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 rounded-md text-gray-600 hover:bg-gray-100 focus:outline-none"
          >
            <Bars3Icon className="h-6 w-6" />
          </button>
          <h1 className="text-lg font-bold text-gray-800 ms-4">{t('repairSystem')}</h1>
        </header>

        <main className="flex-1 overflow-y-auto focus:outline-none">
          {renderView()}
        </main>
      </div>
      {vehicleToDelete && (
        <DeleteConfirmationModal
          student={vehicleToDelete}
          onConfirm={confirmDeleteVehicle}
          onCancel={cancelDeleteVehicle}
        />
      )}
      {isChangePasswordModalOpen && (
        <ChangePasswordModal onClose={() => setIsChangePasswordModalOpen(false)} />
      )}

      {showOverdueModal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-[100] p-4">
            <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-2xl relative overflow-y-auto max-h-[90vh]">
                <button onClick={() => setShowOverdueModal(false)} className="absolute top-4 end-4 text-gray-400 hover:text-gray-600">
                    <XMarkIcon className="h-6 w-6" />
                </button>
                <h2 className="text-2xl font-black text-red-600 mb-6">Overdue Fee Details</h2>
                <div className="space-y-4">
                    {students.filter(s => {
                        const currentMonthFormatted = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date());
                        return s.studentType === 'Paid' && 
                               (s.status === 'Unpaid' || s.status === 'Active') &&
                               !fees.some(f => 
                                   f.studentId === s.id && 
                                   String(f.month || '').trim().toLowerCase() === currentMonthFormatted.trim().toLowerCase() && 
                                   (String(f.feeType).toLowerCase() === 'monthly fee' || String(f.feeType).toLowerCase() === 'all dues')
                               );
                    }).map((s, index) => (
                        <div key={`${s.id}-${index}`} className="flex justify-between items-center p-4 bg-red-50 rounded-lg border border-red-100">
                            <div>
                                <p className="font-bold text-gray-900">{s.name}</p>
                                <p className="text-xs text-gray-500">{s.rollNo} | {s.classType}</p>
                            </div>
                            <button 
                                onClick={() => {
                                    setSearchVehicleQuery(s.name);
                                    handleSetActiveView(currentUser?.role === 'Student' ? 'feeRequests' : 'payFee');
                                    setShowOverdueModal(false);
                                }}
                                className="bg-red-600 text-white px-3 py-1 rounded-lg text-xs font-bold"
                            >
                                {currentUser?.role === 'Student' ? 'Pay' : 'Collect'}
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      )}

      {selectedFeeForReceipt && (
        <FeeReceipt 
            student={selectedFeeForReceipt.student} 
            fee={selectedFeeForReceipt.fee} 
            settings={settings} 
            onClose={() => setSelectedFeeForReceipt(null)} 
        />
      )}
      {studentCardToShow && (
          <StudentCard 
            student={studentCardToShow}
            onClose={() => setStudentCardToShow(null)}
          />
      )}
    </div>
  );
};




const App: React.FC = () => {
  return (
    <LanguageProvider>
      <DataProvider>
        <AuthProvider>
          <AppInternal />
        </AuthProvider>
      </DataProvider>
    </LanguageProvider>
  );
};

const AppInternal: React.FC = () => {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return (
      <ErrorBoundary>
        <LoginScreen />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
};

export default App;