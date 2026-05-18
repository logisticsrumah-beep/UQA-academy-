import React from 'react';
import { HomeIcon, ClockIcon, BuildingStorefrontIcon, CheckBadgeIcon, HistoryIcon, ArrowRightOnRectangleIcon, ShieldCheckIcon, KeyIcon, XMarkIcon, MapPinIcon, AcademicIcon } from './Icons';
import { useLanguage } from '../context/LanguageContext';
import { useTranslation } from '../hooks/useTranslation';
import { useAuth } from '../context/AuthContext';

type View = 'dashboard' | 'fleet' | 'admin' | 'locations' | 'payFee' | 'attendance' | 'history' | 'pending' | 'workshops' | 'feeRequests' | 'leaveRequests' | 'approvals';

interface SidebarProps {
  activeView: View;
  setActiveView: (view: View) => void;
  onChangePasswordClick: () => void;
  isOpen: boolean;
  onClose: () => void;
}

const NavItem: React.FC<{
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
    onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
        isActive
            ? 'bg-green-600 text-white'
            : 'text-gray-600 hover:bg-gray-200 hover:text-gray-800'
        }`}
    >
        {icon}
        <span className="ms-4">{label}</span>
    </button>
);

export const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, onChangePasswordClick, isOpen, onClose }) => {
  const { language, setLanguage } = useLanguage();
  const { currentUser, logout } = useAuth();
  const { t } = useTranslation();
  
  const isStudent = currentUser?.role === 'Student';
  
  return (
    <>
        {/* Mobile Overlay */}
        {isOpen && (
            <div 
                className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
                onClick={onClose}
            />
        )}

        <aside className={`
            fixed inset-y-0 start-0 z-40 w-64 bg-white shadow-lg flex flex-col transition-transform duration-300 transform
            ${isOpen ? 'translate-x-0' : (language === 'ur' ? 'translate-x-full' : '-translate-x-full')}
            lg:translate-x-0 lg:static lg:inset-0
        `} dir={language === 'ur' ? 'rtl' : 'ltr'}>
            <div className="flex items-center justify-between h-20 border-b px-4">
                <div className="flex flex-col">
                    <div className="flex items-center">
                        <div className="bg-green-600 text-white rounded-lg px-2 py-1 font-black text-sm shadow-sm ring-1 ring-green-700/50">UQA</div>
                        <h1 className="text-lg font-bold text-gray-800 ms-3 leading-tight">
                            {t('repairSystem')}
                        </h1>
                    </div>
                    {currentUser && (
                        <div className="ms-12 -mt-1 flex flex-col">
                            <p className="text-[10px] text-gray-400 font-mono uppercase tracking-widest leading-none">
                                {currentUser.role}
                            </p>
                            <p className="text-[8px] text-green-600 font-black italic mt-0.5 leading-none">
                                Login as ({currentUser.UserID || currentUser.id})
                            </p>
                        </div>
                    )}
                </div>
                <button onClick={onClose} className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-md">
                    <XMarkIcon className="h-6 w-6" />
                </button>
            </div>
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        <NavItem
            icon={<HomeIcon className="h-6 w-6" />}
            label={t('dashboard')}
            isActive={activeView === 'dashboard'}
            onClick={() => setActiveView('dashboard')}
        />
        
        {isStudent && (
          <NavItem
              icon={<CheckBadgeIcon className="h-6 w-6" />}
              label="Fee Pay Request"
              isActive={activeView === 'feeRequests'}
              onClick={() => setActiveView('feeRequests')}
          />
        )}

        {!isStudent && (
          <>
            <NavItem
                icon={<AcademicIcon className="h-6 w-6" />}
                label={t('studentsList')}
                isActive={activeView === 'fleet'}
                onClick={() => setActiveView('fleet')}
            />

            <NavItem
                icon={<ClockIcon className="h-6 w-6" />}
                label={t('pendingReports')}
                isActive={activeView === 'pending'}
                onClick={() => setActiveView('pending')}
            />
            <NavItem
                icon={<BuildingStorefrontIcon className="h-6 w-6" />}
                label={t('coursesList')}
                isActive={activeView === 'workshops'}
                onClick={() => setActiveView('workshops')}
            />
            <NavItem
                icon={<MapPinIcon className="h-6 w-6" />}
                label={t('locationsList')}
                isActive={activeView === 'locations'}
                onClick={() => setActiveView('locations')}
            />
            <NavItem
                icon={<CheckBadgeIcon className="h-6 w-6" />}
                label={t('payFee')}
                isActive={activeView === 'payFee'}
                onClick={() => setActiveView('payFee')}
            />
          </>
        )}

        <NavItem
            icon={<HistoryIcon className="h-6 w-6" />}
            label={t('attendance') || 'Attendance'}
            isActive={activeView === 'attendance'}
            onClick={() => setActiveView('attendance')}
        />

        {isStudent && (
             <NavItem
                icon={<ArrowRightOnRectangleIcon className="h-6 w-6Rotate-90" />}
                label="Leave Request"
                isActive={activeView === 'leaveRequests'}
                onClick={() => setActiveView('leaveRequests')}
            />
        )}

        <NavItem
            icon={<HistoryIcon className="h-6 w-6" />}
            label={t('history')}
            isActive={activeView === 'history'}
            onClick={() => setActiveView('history')}
        />
        
        {!isStudent && (
             <>
                <NavItem
                    icon={<ShieldCheckIcon className="h-6 w-6" />}
                    label="Approvals"
                    isActive={activeView === 'approvals'}
                    onClick={() => setActiveView('approvals')}
                />
                {currentUser?.role === 'admin' && (
                    <NavItem
                        icon={<ShieldCheckIcon className="h-6 w-6" />}
                        label={t('adminPanel')}
                        isActive={activeView === 'admin'}
                        onClick={() => setActiveView('admin')}
                    />
                )}
             </>
        )}
      </nav>
      <div className="p-4 mt-auto border-t">
        <div className="flex justify-center mb-4">
            <div className="inline-flex rounded-md shadow-sm" role="group">
                <button type="button" onClick={() => setLanguage('en')} className={`px-4 py-2 text-sm font-medium border rounded-s-lg ${language === 'en' ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-900 border-gray-200 hover:bg-gray-100'}`}>
                English
                </button>
                <button type="button" onClick={() => setLanguage('ur')} className={`px-4 py-2 text-sm font-medium border rounded-e-lg ${language === 'ur' ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-900 border-gray-200 hover:bg-gray-100'}`}>
                اردو
                </button>
            </div>
        </div>
        <button
            onClick={onChangePasswordClick}
            className="flex items-center justify-center w-full px-4 py-3 text-sm font-medium rounded-lg text-gray-600 hover:bg-gray-200 hover:text-gray-800 transition-colors duration-200 mb-2"
        >
            <KeyIcon className="h-6 w-6" />
            <span className="ms-3 font-bold">{t('changePassword')}</span>
        </button>
        <button
            onClick={logout}
            className="flex items-center justify-center w-full px-4 py-3 text-sm font-medium rounded-lg text-red-600 hover:bg-red-100 hover:text-red-800 transition-colors duration-200"
        >
            <ArrowRightOnRectangleIcon className="h-6 w-6" />
            <span className="ms-3 font-bold">{t('logout')}</span>
        </button>
      </div>
    </aside>
    </>
  );
};
