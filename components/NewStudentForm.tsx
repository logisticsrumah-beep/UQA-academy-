import React, { useState, useEffect } from 'react';
import type { Student } from '../types';
import { XMarkIcon } from './Icons';
import { useTranslation } from '../hooks/useTranslation';
import { useData } from '../context/DataContext';
import { NewLocationForm } from './NewLocationForm';
import { generateId } from '../utils/idGenerator';

import { useAuth } from '../context/AuthContext';

interface NewStudentFormProps {
  onClose: () => void;
  addStudent: (student: Omit<Student, 'id'>) => void;
  updateStudent: (student: Student) => void;
  studentToEdit: Student | null;
}

export const NewStudentForm: React.FC<NewStudentFormProps> = ({ onClose, addStudent, updateStudent, studentToEdit: vehicleToEdit }) => {
  const isEditMode = vehicleToEdit !== null;
  const { t, language } = useTranslation();
  const { workshops, camps: allCamps, createData } = useData();

  const [rollNo, setRollNo] = useState('');
  const [name, setName] = useState('');
  const [gender, setGender] = useState('Male');
  const [dob, setDob] = useState('');
  const [address, setAddress] = useState('');
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [classType, setClassType] = useState<'Online' | 'Offline'>('Online');
  const [admissionDate, setAdmissionDate] = useState(new Date().toISOString().split('T')[0]);
  const [photo, setPhoto] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [relationship, setRelationship] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [status, setStatus] = useState<Student['status']>('New Admission');
  const [admissionStatus, setAdmissionStatus] = useState<string>('Pending');
  const [studentType, setStudentType] = useState<Student['studentType']>('Paid');
  const [fatherName, setFatherName] = useState('');
  const [password, setPassword] = useState('123');

  const [camps, setCamps] = useState('');
  const [showLocationModal, setShowLocationModal] = useState(false);

  const toggleCourse = (course: string) => {
    setSelectedCourses(prev => 
      prev.includes(course) 
        ? prev.filter(c => c !== course) 
        : [...prev, course]
    );
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 5MB safety limit for reader, though we'll compress it
      if (file.size > 5 * 1024 * 1024) {
        alert('File is too large. Please select an image under 5MB.');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Max dimensions for student photos (400x400 is plenty)
          const MAX_SIZE = 400;
          
          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            // Draw with smoothing
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, width, height);
            
            // Convert to JPEG with reasonable compression to keep cell size small
            const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
            setPhoto(compressedBase64);
          }
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    if (isEditMode && vehicleToEdit) {
        setRollNo(vehicleToEdit.rollNo || '');
        setName(vehicleToEdit.name || '');
        setGender(vehicleToEdit.gender || 'Male');
        setDob(vehicleToEdit.dob || '');
        setAddress(vehicleToEdit.address || '');
        const courses = vehicleToEdit.courseName ? vehicleToEdit.courseName.split(',').map(c => c.trim()) : [];
        setSelectedCourses(courses);
        setClassType(vehicleToEdit.classType || 'Online');
        setAdmissionDate(vehicleToEdit.admissionDate || '');
        setPhoto(vehicleToEdit.photo || '');
        setContactPerson(vehicleToEdit.contactPerson || '');
        setRelationship(vehicleToEdit.relationship || '');
        setContactNumber(vehicleToEdit.contactNumber || '');
        setStatus(vehicleToEdit.status || 'New Admission');
        setAdmissionStatus(vehicleToEdit['Admission status'] || 'Pending');
        setStudentType(vehicleToEdit.studentType || 'Paid');
        setFatherName(vehicleToEdit.fatherName || '');
        setPassword(vehicleToEdit.password || '123');
        setCamps(vehicleToEdit.camps || '');
    }
  }, [vehicleToEdit, isEditMode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name ) {
        alert(t('alert_fillRequiredFields'));
        return;
    }

    let finalStatus = status;
    let finalAdmissionStatus = admissionStatus;
    
    if (studentType === 'Scholarship') {
        finalStatus = 'Active';
        finalAdmissionStatus = 'Done';
    }

    const studentData: Omit<Student, 'id'> = { 
        rollNo,
        name,
        gender,
        fatherName,
        dob,
        address,
        courseName: selectedCourses.join(', '),
        classType,
        admissionDate,
        photo,
        contactPerson,
        relationship,
        contactNumber,
        status: finalStatus,
        studentType,
        camps,
        password: password || '123',
        'Admission status': finalAdmissionStatus as any,
        performanceFeedback: vehicleToEdit?.performanceFeedback || '',
        behaviorRating: vehicleToEdit?.behaviorRating || '',
        leaveDate: vehicleToEdit?.leaveDate || '',
        leaveReason: vehicleToEdit?.leaveReason || ''
    };

    if (isEditMode && vehicleToEdit) {
      updateStudent({ ...studentData, id: vehicleToEdit.id } as Student);
    } else {
      addStudent(studentData as Student);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-2xl relative animate-fade-in-up overflow-y-auto max-h-[90vh]">
        <button onClick={onClose} className="absolute top-4 end-4 text-gray-400 hover:text-gray-600">
          <XMarkIcon className="h-6 w-6" />
        </button>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">{isEditMode ? t('editStudent') : t('addNewStudent')}</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4" dir={language === 'ur' ? 'rtl' : 'ltr'}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">{t('camp')}</label>
              <div className="flex gap-2">
                <select
                  value={camps}
                  onChange={(e) => {
                    if (e.target.value === 'ADD_NEW') {
                      setShowLocationModal(true);
                    } else {
                      setCamps(e.target.value);
                    }
                  }}
                  className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm"
                  required
                >
                  <option value="">{t('selectLocation')}</option>
                  {allCamps.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                  <option value="ADD_NEW" className="font-bold text-green-600">+ {t('addNew')}</option>
                </select>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-widest">{t('studentPhoto')}</label>
              <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-2xl bg-gray-50 hover:bg-gray-100 hover:border-green-400 transition-all cursor-pointer relative group overflow-hidden">
                {photo ? (
                  <div className="relative z-10">
                    <img src={photo} alt="Student" className="h-40 w-40 object-cover rounded-2xl border-4 border-white shadow-2xl" />
                    <button 
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPhoto('');
                      }}
                      className="absolute -top-3 -right-3 bg-red-600 text-white p-2 rounded-full shadow-xl hover:bg-red-700 transition-colors z-20"
                    >
                      <XMarkIcon className="h-5 w-5" />
                    </button>
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex items-center justify-center">
                        <p className="text-white text-[10px] font-black uppercase tracking-widest">Change Photo</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center py-4">
                    <div className="bg-white p-4 rounded-full shadow-lg mb-4 text-green-600 group-hover:scale-110 transition-transform">
                      <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <p className="text-sm font-black text-gray-800 uppercase tracking-tighter mb-1">{t('uploadFromGallery') || 'Upload Student Photo'}</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Click to browse or drag & drop</p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="absolute inset-0 opacity-0 cursor-pointer z-30"
                  title="Choose a student photo"
                />
              </div>
            </div>
            <div className="hidden">
              <label className="block text-sm font-medium text-gray-700">{t('studentRollNumber')}</label>
              <input
                type="text"
                value={rollNo}
                onChange={(e) => setRollNo(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm"
                placeholder="Auto-generated if empty"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('studentName')}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('fatherName')}</label>
              <input
                type="text"
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('gender')}</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm"
              >
                <option value="Male">{t('male')}</option>
                <option value="Female">{t('female')}</option>
                <option value="NoMention">{t('nomention')}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('dob')}</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">{t('addressCity')}</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Password</label>
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm font-mono"
                placeholder="Student password"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('dateIn')}</label>
              <input
                type="date"
                value={admissionDate}
                onChange={(e) => setAdmissionDate(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-widest">{t('workshops')} (Multi-Select)</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-gray-50 p-4 rounded-2xl border border-gray-100 max-h-40 overflow-y-auto">
                {workshops.map(w => (
                  <label key={w.id} className={`flex items-center p-2 rounded-xl border transition-all cursor-pointer ${
                    selectedCourses.includes(w.subName) 
                      ? 'bg-green-600 border-green-600 text-white shadow-md' 
                      : 'bg-white border-gray-200 text-gray-600 hover:border-green-300'
                  }`}>
                    <input 
                      type="checkbox" 
                      className="hidden" 
                      checked={selectedCourses.includes(w.subName)}
                      onChange={() => toggleCourse(w.subName)}
                    />
                    <span className="text-[10px] font-black uppercase truncate">{w.subName}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Class Type</label>
              <select
                value={classType}
                onChange={(e) => setClassType(e.target.value as any)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm"
                required
              >
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('admissionType')}</label>
              <select
                value={studentType}
                onChange={(e) => setStudentType(e.target.value as any)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm"
              >
                <option value="Paid">{t('admissionPaid')}</option>
                <option value="Scholarship">{t('admissionScholarship')}</option>
              </select>
            </div>
            <div className={isEditMode ? "" : "hidden"}>
              <label className="block text-sm font-medium text-gray-700">Admission Status</label>
              <select
                value={admissionStatus}
                onChange={(e) => setAdmissionStatus(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm"
              >
                <option value="Pending">Pending</option>
                <option value="Done">Done</option>
              </select>
            </div>
            <div className={isEditMode ? "" : "hidden"}>
              <label className="block text-sm font-medium text-gray-700">{t('studentStatus')}</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm"
              >
                <option value="New Admission">{t('newAdmissionStatus')}</option>
                <option value="Active">{t('activeStatus')}</option>
                <option value="Pending">{t('pendingStatus')}</option>
                <option value="Unpaid">{t('unpaidStatus')}</option>
                <option value="Leave">{t('leaveStatus') || 'Leave'}</option>
                <option value="Terminated">{t('terminatedStatus')}</option>
              </select>
            </div>

            <div className="md:col-span-2 border-t pt-4 mt-2">
              <h3 className="font-bold text-gray-700 mb-2">Guardian Information</h3>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('guardianName')}</label>
              <input
                type="text"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('guardianRelation')}</label>
              <input
                type="text"
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('guardianContact')}</label>
              <input
                type="text"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm"
              />
            </div>
          </div>
          <div className="flex justify-end pt-4 border-t border-gray-100 mt-6">
            <button type="button" onClick={onClose} className="bg-gray-200 text-gray-700 px-6 py-2.5 rounded-lg me-3 hover:bg-gray-300 transition-colors font-medium">{t('cancel')}</button>
            <button type="submit" className="bg-green-600 text-white px-6 py-2.5 rounded-lg hover:bg-green-700 transition-colors shadow-md font-medium">{isEditMode ? t('updateStudent') : t('addStudent')}</button>
          </div>
        </form>
        {showLocationModal && (
          <NewLocationForm 
            onClose={() => setShowLocationModal(false)}
            onAddLocation={async (loc) => {
              const newLoc = { ...loc, id: generateId() };
              await createData('camps', newLoc);
              setCamps(newLoc.id);
              setShowLocationModal(false);
            }}
            onUpdateLocation={async () => {}}
            locationToEdit={null}
          />
        )}
      </div>
    </div>
  );
};
