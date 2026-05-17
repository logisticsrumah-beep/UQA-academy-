import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useTranslation } from '../hooks/useTranslation';
import { useLanguage } from '../context/LanguageContext';
import { CogIcon, UserCircleIcon, ArrowRightOnRectangleIcon, LanguageIcon } from './Icons';

export const LoginScreen: React.FC = () => {
  const { users, login, createUser } = useAuth();
  const { locations } = useData();
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();

  const [selectedUserId, setSelectedUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [saveLogin, setSaveLogin] = useState(false);
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [loginTab, setLoginTab] = useState<'management' | 'student'>('management');
  
  const [newUserId, setNewUserId] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState('User');
  const [newUserCamp, setNewUserCamp] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) {
      alert(t('alert_selectUser'));
      return;
    }
    if (!password) {
      alert(t('alert_enterPassword'));
      return;
    }
    const success = login(selectedUserId, password, saveLogin);
    if (!success) {
      alert(t('alert_invalidCredentials') || 'Invalid ID or Password');
    }
  };
  
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserId.trim() || !newUserPassword.trim()) {
        alert(t('alert_fillAllFields'));
        return;
    }
    const success = await createUser({ 
        id: newUserId.trim(), 
        UserID: newUserId.trim(),
        password: newUserPassword.trim(),
        role: newUserRole,
        Camps: newUserCamp === 'other' ? '' : newUserCamp
    });
    if (success) {
        alert(t('alert_userCreated'));
        setNewUserId('');
        setNewUserPassword('');
        setNewUserRole('User');
        setNewUserCamp('');
        setShowCreateUser(false);
    } else {
        alert(t('alert_userExists'));
    }
  };
  
  const activeUsers = users.filter(u => {
      if (u.status !== 'active') return false;
      return u.role !== 'Student';
  }).sort((a, b) => {
      if (a.role === 'admin') return -1;
      if (b.role === 'admin') return 1;
      return (a.UserID || a.id).localeCompare(b.UserID || b.id);
  });

  const { students } = useData();
  const studentList = students.filter(s => 
    s.status === 'Active' || 
    s.status === 'Unpaid' || 
    s.status === 'New Admission' || 
    s.status === 'Pending'
  ).sort((a, b) => (a.rollNo || '').localeCompare(b.rollNo || ''));

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4 font-sans" dir={language === 'ur' ? 'rtl' : 'ltr'}>
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
        <div className="text-center relative">
          <button 
            onClick={() => setLanguage(language === 'en' ? 'ur' : 'en')}
            className={`absolute top-0 ${language === 'ur' ? 'left-0' : 'right-0'} bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-full inline-flex items-center transition text-xs`}
          >
            <LanguageIcon className="h-4 w-4 mr-1" />
            <span>{language === 'en' ? 'اردو' : 'English'}</span>
          </button>
          
          {/* Logo UQA Green + White */}
          <div className="w-24 h-24 mx-auto mb-4 bg-green-600 rounded-full flex items-center justify-center border-4 border-white shadow-md">
            <span className="text-3xl font-black text-white">UQA</span>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-800">{t('login_title')}</h1>
          <p className="text-lg text-gray-600 font-medium">{t('login_subtitle')}</p>
        </div>

        {!showCreateUser && (
          <div className="flex bg-gray-100 p-1 rounded-lg">
            <button
               onClick={() => {
                 setLoginTab('management');
                 setSelectedUserId('');
                 setPassword('');
               }}
               className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${loginTab === 'management' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {t('login_management_tab')}
            </button>
            <button
               onClick={() => {
                 setLoginTab('student');
                 setSelectedUserId('');
                 setPassword('');
               }}
               className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${loginTab === 'student' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {t('login_student_tab')}
            </button>
          </div>
        )}
        
        {!showCreateUser ? (
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
                <label htmlFor="userId" className="block text-sm font-medium text-gray-700">{t('username')}</label>
                <select 
                    id="userId" 
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                >
                    <option value="">{loginTab === 'student' ? 'Select Roll Number' : t('login_selectUser')}</option>
                    {loginTab === 'student' ? (
                        studentList.map(student => (
                            <option key={student.id} value={student.rollNo}>
                                {student.rollNo} - {student.name}
                            </option>
                        ))
                    ) : (
                        activeUsers.map(user => (
                            <option key={user.id} value={user.UserID || user.id}>
                                {user.UserID || user.id}
                            </option>
                        ))
                    )}
                </select>
            </div>
            <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">{t('login_password')}</label>
                <div className="relative">
                    <input 
                        type={showPassword ? "text" : "password"} 
                        id="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5 text-gray-500 hover:text-gray-700"
                    >
                        {showPassword ? t('hide') || 'Hide' : t('show') || 'Show'}
                    </button>
                </div>
            </div>
            <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <input id="saveLogin" type="checkbox" checked={saveLogin} onChange={(e) => setSaveLogin(e.target.checked)} className="h-4 w-4 text-green-600 border-gray-300 rounded" />
                    <label htmlFor="saveLogin" className="ms-2 block text-sm text-gray-900">{t('login_saveLogin')}</label>
                </div>
            </div>
            <div>
                <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700">
                    <ArrowRightOnRectangleIcon className="h-5 w-5 me-2" />
                    {t('login_button')}
                </button>
            </div>
            <div className="text-center">
                <button type="button" onClick={() => setShowCreateUser(true)} className="font-medium text-sm text-green-600 hover:text-green-500">
                    {t('login_createUser')}
                </button>
            </div>
          </form>
        ) : (
             <form onSubmit={handleCreateUser} className="space-y-4">
                <div>
                    <label htmlFor="newUserId" className="block text-sm font-medium text-gray-700">{t('createUser_id')}</label>
                    <input type="text" id="newUserId" value={newUserId} onChange={(e) => setNewUserId(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" placeholder={t('createUser_idPlaceholder')} required />
                </div>
                <div>
                    <label htmlFor="newUserPassword">{t('createUser_password')}</label>
                    <input type="password" id="newUserPassword" value={newUserPassword} onChange={(e) => setNewUserPassword(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" placeholder={t('createUser_passwordPlaceholder')} required />
                </div>
                <div>
                    <label htmlFor="newUserRole" className="block text-sm font-medium text-gray-700">{t('role')}</label>
                    <select 
                        id="newUserRole" 
                        value={newUserRole}
                        onChange={(e) => setNewUserRole(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                    >
                         <option value="Admin">Admin</option>
                         <option value="Camps Admin">Camps Admin</option>
                         <option value="Camps Incharge">Camps Incharge</option>
                         <option value="User">User</option>
                         <option value="Camps Teacher">Camps Teacher</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="newUserCamp" className="block text-sm font-medium text-gray-700">{t('camp') || 'Camp'}</label>
                    <select 
                        id="newUserCamp" 
                        value={newUserCamp}
                        onChange={(e) => setNewUserCamp(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                    >
                        <option value="">{t('selectCamp') || 'Select Camp'}</option>
                        {locations.map(loc => (
                            <option key={loc.id} value={loc.name}>{loc.name}</option>
                        ))}
                        <option value="other">{t('other') || 'Other'}</option>
                    </select>
                </div>
                 <div>
                    <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700">
                        <UserCircleIcon className="h-5 w-5 me-2" />
                       {t('createUser_button')}
                    </button>
                </div>
                <div className="text-center">
                    <button type="button" onClick={() => setShowCreateUser(false)} className="font-medium text-sm text-gray-600 hover:text-gray-500">
                        {t('login_back')}
                    </button>
                </div>
             </form>
        )}
      </div>
    </div>
  );
};
