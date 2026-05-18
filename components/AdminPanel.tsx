import React, { useState } from 'react';
import type { User } from '../types';
import { useTranslation } from '../hooks/useTranslation';
import { useData } from '../context/DataContext';
import { PencilIcon, TrashIcon, CheckIcon, BuildingStorefrontIcon, AcademicIcon } from './Icons';
import { UserForm } from './UserForm';
import { UserDeleteConfirmationModal } from './UserDeleteConfirmationModal';
import { FeeStructureManager } from './FeeStructureManager';

interface AdminPanelProps {
  users: User[];
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ users }) => {
  const { t } = useTranslation();
  const { updateData, deleteData } = useData();
  const [activeTab, setActiveTab] = useState<'users' | 'fees'>('users');
  const [userToEdit, setUserToEdit] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [showAddUser, setShowAddUser] = useState(false);

  const handleCreateUser = async (newUser: User) => {
    try {
        await updateData('Users', { ...newUser, status: 'active' });
        alert(t('alert_userCreated'));
        setShowAddUser(false);
    } catch (error) {
        console.error("Failed to create user:", error);
        alert('Failed to create user in Google Sheet.');
    }
  };

  const handleApprove = async (user: User) => {
    try {
        await updateData('Users', { ...user, status: 'active' });
        alert(t('alert_userApproved', { userId: user.id }));
    } catch (error) {
        console.error("Failed to approve user:", error);
        alert('Failed to approve user in Google Sheet.');
    }
  };
  
  const handleUpdateUser = async (updatedUser: User) => {
    try {
        await updateData('Users', updatedUser);
        alert(t('alert_userUpdated', { userId: updatedUser.id }));
        setUserToEdit(null);
    } catch (error) {
        console.error("Failed to update user:", error);
        alert('Failed to update user in Google Sheet.');
    }
  };
  
  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    try {
        await deleteData('Users', userToDelete.id);
        alert(t('alert_userDeleted', { userId: userToDelete.id }));
        setUserToDelete(null);
    } catch (error) {
        console.error("Failed to delete user:", error);
        alert('Failed to delete user in Google Sheet.');
    }
  };

  const pendingUsers = users.filter(u => u.status === 'pending');
  const activeUsers = users.filter(u => u.status === 'active');

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h1 className="text-3xl md:text-5xl font-black text-gray-900 tracking-tight">{t('adminPanel')}</h1>
        
        <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-100 shrink-0">
            <button 
                onClick={() => setActiveTab('users')}
                className={`flex items-center px-6 py-2 rounded-lg text-sm font-black transition-all ${activeTab === 'users' ? 'bg-green-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
            >
                <AcademicIcon className="h-4 w-4 me-2" />
                User Management
            </button>
            <button 
                onClick={() => setActiveTab('fees')}
                className={`flex items-center px-6 py-2 rounded-lg text-sm font-black transition-all ${activeTab === 'fees' ? 'bg-green-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
            >
                <BuildingStorefrontIcon className="h-4 w-4 me-2" />
                Fee Structure
            </button>
        </div>
      </div>

      {activeTab === 'users' ? (
        <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-black text-gray-800 uppercase tracking-widest border-s-4 border-green-600 ps-3">Personnel Access</h2>
                <button 
                    onClick={() => setShowAddUser(true)}
                    className="bg-green-600 text-white px-5 py-2 rounded-xl hover:bg-green-700 transition-all flex items-center shadow-lg active:scale-95 font-bold"
                >
                    <span className="text-xl me-2">+</span>
                    {t('admin_addUser') || 'Add User'}
                </button>
            </div>

            <div className="mb-12">
                <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center">
                    <span className="w-2 h-2 rounded-full bg-yellow-500 me-2 animate-pulse"></span>
                    {t('admin_pendingUsers')}
                </h3>
                <div className="bg-white rounded-2xl shadow-xl overflow-x-auto border border-gray-100">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-start text-xs font-black text-gray-500 uppercase tracking-widest">{t('username')}</th>
                            <th className="px-6 py-3 text-start text-xs font-black text-gray-500 uppercase tracking-widest">{t('role')}</th>
                            <th className="px-6 py-3 text-start text-xs font-black text-gray-500 uppercase tracking-widest">{t('camp') || 'Camp'}</th>
                            <th className="px-6 py-3 text-start text-xs font-black text-gray-500 uppercase tracking-widest">{t('actions')}</th>
                        </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                        {pendingUsers.length > 0 ? (
                            pendingUsers.map(user => (
                            <tr key={user.id} className="hover:bg-yellow-50/30 transition-colors">
                                <td className="px-6 py-4 font-bold text-gray-900">{user.UserID || user.id}</td>
                                <td className="px-6 py-4 text-sm font-black text-yellow-700 uppercase tracking-tighter">{user.role}</td>
                                <td className="px-6 py-4 text-sm font-medium text-gray-600">{user.Camps || '-'}</td>
                                <td className="px-6 py-4">
                                <button onClick={() => handleApprove(user)} className="flex items-center text-xs font-bold bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 shadow-md transform active:scale-95 transition-all">
                                    <CheckIcon className="h-4 w-4 me-2" />
                                    {t('approve')}
                                </button>
                                </td>
                            </tr>
                            ))
                        ) : (
                            <tr><td colSpan={4} className="text-center py-12 text-gray-400 italic font-medium">{t('admin_noPendingUsers')}</td></tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-bold text-gray-700 mb-4">{t('admin_manageUsers')}</h3>
                <div className="bg-white rounded-2xl shadow-xl overflow-x-auto border border-gray-100">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-start text-xs font-black text-gray-500 uppercase tracking-widest">{t('username')}</th>
                            <th className="px-6 py-3 text-start text-xs font-black text-gray-500 uppercase tracking-widest">{t('password')}</th>
                            <th className="px-6 py-3 text-start text-xs font-black text-gray-500 uppercase tracking-widest">{t('role')}</th>
                            <th className="px-6 py-3 text-start text-xs font-black text-gray-500 uppercase tracking-widest">{t('camp') || 'Camp'}</th>
                            <th className="px-6 py-3 text-start text-xs font-black text-gray-500 uppercase tracking-widest">{t('actions')}</th>
                        </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                        {activeUsers.map(user => (
                            <tr key={user.id} className="hover:bg-green-50/30 transition-colors">
                            <td className="px-6 py-4">
                                <span className="font-black text-gray-900 block">{user.UserID || '-'}</span>
                                <span className="text-[10px] text-gray-400 font-mono tracking-tighter uppercase">{user.id}</span>
                            </td>
                            <td className="px-6 py-4 font-mono text-gray-600 text-sm font-bold bg-gray-50/50">{user.password}</td>
                            <td className="px-6 py-4">
                                <span className={`px-2 py-0.5 inline-flex text-[10px] leading-5 font-black uppercase tracking-widest rounded-md border ${user.role?.toLowerCase() === 'admin' ? 'bg-green-100 text-green-900 border-green-200' : 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                                    {user.role}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-sm font-black text-gray-700">{user.Camps || '-'}</td>
                            <td className="px-6 py-4">
                                <div className="flex items-center space-x-2">
                                <button onClick={() => setUserToEdit(user)} className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-100 rounded-lg transition-all" title={t('edit')}>
                                    <PencilIcon className="h-5 w-5"/>
                                </button>
                                {user.role?.toLowerCase() !== 'admin' && (
                                    <button onClick={() => setUserToDelete(user)} className="p-2 text-red-600 hover:text-red-900 hover:bg-red-100 rounded-lg transition-all" title={t('delete')}>
                                        <TrashIcon className="h-5 w-5"/>
                                    </button>
                                )}
                                </div>
                            </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
      ) : (
          <div className="animate-fade-in">
              <h2 className="text-xl font-black text-gray-800 uppercase tracking-widest border-s-4 border-green-600 ps-3 mb-6">Financial Structure</h2>
              <FeeStructureManager />
          </div>
      )}

      {userToEdit && (
        <UserForm 
            user={userToEdit}
            onSave={handleUpdateUser}
            onClose={() => setUserToEdit(null)}
            title={t('admin_editUser')}
        />
      )}
      {showAddUser && (
        <UserForm 
            user={{ id: '', UserID: '', password: '', role: 'User', status: 'active' }}
            onSave={handleCreateUser}
            onClose={() => setShowAddUser(false)}
            isNew={true}
            title={t('admin_addUser') || 'Add User'}
        />
      )}
      {userToDelete && (
          <UserDeleteConfirmationModal
            user={userToDelete}
            onConfirm={handleDeleteUser}
            onCancel={() => setUserToDelete(null)}
          />
      )}
    </div>
  );
};
