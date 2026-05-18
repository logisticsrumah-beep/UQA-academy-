import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import type { Student, Workshop, User, Settings, Camp, FeeRecord, Attendance, Result, LeaveRequest } from '../types';
import { getAllData, createRecord, updateRecord, deleteRecord } from '../services/googleSheetService';
import { generateId } from '../utils/idGenerator';

interface DataContextType {
  students: Student[];
  workshops: Workshop[];
  attendance: Attendance[];
  results: Result[];
  leaveRequests: LeaveRequest[];
  users: User[];
  camps: Camp[];
  locations: Camp[];
  fees: FeeRecord[];
  settings: Settings | null;
  studentSheetName: string;
  loading: boolean;
  error: Error | null;
  refetchData: () => Promise<void>;
  createData: (sheetName: string, payload: any) => Promise<any>;
  updateData: (sheetName: string, payload: any) => Promise<any>;
  deleteData: (sheetName: string, id: string) => Promise<any>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [camps, setCamps] = useState<Camp[]>([]);
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [studentSheetName, setStudentSheetName] = useState<string>('students');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllData();
      
      const findKey = (search: string) => {
        const keys = Object.keys(data);
        const exact = keys.find(k => k === search);
        if (exact) return exact;
        const caseInsensitive = keys.find(k => k.toLowerCase() === search.toLowerCase());
        if (caseInsensitive) return caseInsensitive;
        const singularPlural = keys.find(k => k.toLowerCase().replace(/s$/, '') === search.toLowerCase().replace(/s$/, ''));
        if (singularPlural) return singularPlural;
        return null;
      };

      const vKey = findKey('students') || findKey('Vehicles') || 'students';
      setStudentSheetName(vKey);
      const wsKey = findKey('courses') || findKey('Workshops') || 'courses';
      const attKey = findKey('attendance') || 'attendance';
      const resKey = findKey('results') || 'results';
      const lrKey = findKey('leave_requests') || findKey('LeaveRequests') || 'leave_requests';
      const fKey = findKey('fees') || findKey('Fees') || 'fees';
      const usKey = findKey('users') || findKey('Users') || 'users';
      const locKey = findKey('camps') || findKey('Locations') || 'camps';
      const stKey = findKey('setting') || findKey('config') || findKey('Settings') || 'setting';

      console.log('Detected Keys:', { vKey, wsKey, attKey, resKey, fKey, usKey, locKey, stKey });

      const rawVehicles = (data[vKey] || []).filter((v: any) => v.id || v.name || v.rollNo);
      const parsedVehicles = rawVehicles.map((v: any) => ({
        id: String(v.id || ''),
        rollNo: v.rollNo || '',
        name: v.name || '',
        gender: v.gender || 'Male',
        fatherName: v.fatherName || '',
        dob: v.dob || '',
        address: v.address || '',
        courseName: v.coursename || v.Coursename || v.courseName || v.Course || '',
        classType: (v.classType === 'Offline' || v.classType === 'Online') ? v.classType : 'Online',
        admissionDate: v.admissionDate || '',
        photo: v.photo || '',
        contactPerson: v.contactPerson || '',
        relationship: v.relationship || '',
        contactNumber: v.contactNumber || '',
        status: String(v.status || 'Active').trim(),
        studentType: String(v.studentType || 'Paid').trim(),
        performanceFeedback: v.performanceFeedback || '',
        behaviorRating: v.behaviorRating || '',
        leaveDate: v.leaveDate || '',
        leaveReason: v.leaveReason || '',
        password: String(v.password || v.pwassward || v.Password || v.PW || '').trim(),
        'Admission status': v['Admission status'] || v.admissionStatus || 'Pending',
        camps: v.camps || v.camp || '',
        pendingChanges: v.pendingChanges || '',
      }));
      setStudents(parsedVehicles);

      const rawWorkshops = (data[wsKey] || []).filter((w: any) => w.id || w.subName || w.foreman);
      const parsedWorkshops = rawWorkshops.map((w: any) => ({
        id: String(w.id || ''),
        subName: w.subName || '',
        foreman: w.foreman || '',
        location: w.location || '',
        arabicName: w.arabicName || '',
        Monthlyfee: w.Monthlyfee || w.monthlyFee || w.monthlyfee || '',
        DIscountperstage: w.DIscountperstage || w.discountPerStage || '',
        DIscountamount: w.DIscountamount || w.discountAmount || '',
        netAmount: w.netAmount || w.NetAmount || w['net amount'] || '',
      }));
      setWorkshops(parsedWorkshops);
      
      setAttendance((data[attKey] || []).filter((a: any) => a.id || a.studentId));
      setResults((data[resKey] || []).filter((r: any) => r.id || r.studentId));
      setLeaveRequests((data[lrKey] || []).filter((l: any) => l.id || l.studentId));
      
      const rawUsers = (data[usKey] || []).filter((u: any) => u.id || u.UserID || u.name);
      const parsedUsers = rawUsers.map((u: any) => {
        const id = String(u.id || u.userId || u['User ID'] || u.name || '').trim();
        const UserID = String(u.UserID || u.UserID || u.username || u.Username || u.id || '').trim();
        const password = String(u.password || u.Password || u.pass || '').trim();
        const role = String(u.role || u.Role || 'user').trim();
        const status = String(u.status || u.Status || 'active').trim();
        const Camps = u.Camps || u.camps || u.camp || u.location || u.Location || '';
        return { id, UserID, password, role, status: status.toLowerCase(), Camps };
      });
      setUsers(parsedUsers);
      
      const rawCamps = (data[locKey] || []).filter((c: any) => c.id || c.name);
      const parsedCamps = rawCamps.map((loc: any): Camp => ({
          ...loc,
          id: String(loc.id || ''),
          name: loc.name || '',
          type: loc.type || '',
          siteManager: loc.siteManager || '',
          hasClassroom: String(loc.hasClassroom).toUpperCase() === 'TRUE' || loc.hasClassroom === true || loc.hasClassroom === 1 || loc.hasClassroom === '1'
      }));
      setCamps(parsedCamps);
      
      const rawFees = (data[fKey] || []).filter((f: any) => f.id || f.studentId);
      const parsedFees = rawFees.map((f: any) => ({
        ...f,
        id: String(f.id || ''),
        amount: String(f.amount || '0'),
        courseName: f.Course || f.courseName || f.CourseName || '',
        bankAccount: f['Account #'] || f['Bank/Account'] || f.bankAccount || f.account || '',
      }));
      setFees(parsedFees);
      
      // Handle config tab
      const settingsData = data[stKey];
      if (Array.isArray(settingsData) && settingsData.length > 0) {
          const firstRow = settingsData[0];
          // If vertical structure (Key/valve)
          if ('Key' in firstRow) {
              const settingsObj: any = {};
              settingsData.forEach((item: any) => {
                  if (item.Key) settingsObj[item.Key] = item.valve ?? item.Value ?? item.value ?? '';
              });
              setSettings(settingsObj);
          } else {
              // Horizontal structure
              setSettings(firstRow);
          }
      } else {
          setSettings(settingsData || null);
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch data'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const createData = async (sheetName: string, payload: any) => {
    let finalPayload = { ...payload };
    const sheetNameLower = sheetName.toLowerCase();
    
    if (sheetNameLower === studentSheetName.toLowerCase() || sheetNameLower === 'students') {
        const val = payload.courseName || payload.coursename || '';
        finalPayload.coursename = val;
        finalPayload.Coursename = val;
        finalPayload.courseName = val;
        finalPayload['Course Name'] = val;
        
        const cVal = payload.camps || payload.Camps || '';
        finalPayload.camps = cVal;
        finalPayload.Camps = cVal;
    }
    
    if (sheetNameLower === 'fees') {
        const val = payload.courseName || payload.Course || '';
        finalPayload.Course = val;
        finalPayload.course = val;
        finalPayload.courseName = val;
        finalPayload.CourseName = val;
    }

    const result = await createRecord(finalPayload, sheetName);
    await fetchData();
    // Return original payload merged with result (to get generated ID if exists)
    return { ...payload, ...result };
  };

  const updateData = async (sheetName: string, payload: any) => {
    let finalPayload = { ...payload };
    const sheetNameLower = sheetName.toLowerCase();

    if (sheetNameLower === studentSheetName.toLowerCase() || sheetNameLower === 'students') {
        const val = payload.courseName || payload.coursename || '';
        finalPayload.coursename = val;
        finalPayload.Coursename = val;
        finalPayload.courseName = val;
        finalPayload['Course Name'] = val;
        
        const cVal = payload.camps || payload.Camps || '';
        finalPayload.camps = cVal;
        finalPayload.Camps = cVal;
    }
    
    if (sheetNameLower === 'fees') {
        const val = payload.courseName || payload.Course || '';
        finalPayload.Course = val;
        finalPayload.course = val;
        finalPayload.courseName = val;
        finalPayload.CourseName = val;
    }

    const result = await updateRecord(finalPayload, sheetName);
    await fetchData();
    return { ...payload, ...result };
  };

  const deleteData = async (sheetName: string, id: string) => {
    const result = await deleteRecord(id, sheetName);
    await fetchData();
    return result;
  };

  const value = {
    students,
    workshops,
    attendance,
    results,
    leaveRequests,
    users,
    camps,
    locations: camps,
    fees,
    settings,
    studentSheetName,
    loading,
    error,
    refetchData: fetchData,
    createData,
    updateData,
    deleteData,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
