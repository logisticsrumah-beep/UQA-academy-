import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { useData } from './DataContext'; // Import useData hook
import type { User } from '../types';

interface AuthContextType {
  currentUser: User | null;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  login: (userId: string, password: string, save: boolean) => boolean;
  logout: () => void;
  createUser: (user: Omit<User, 'status'>) => Promise<boolean>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const defaultAdmin: User = { id: 'Admin', UserID: 'Admin', password: '1274', role: 'admin', status: 'active' };

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const data = useData(); // Consume data from DataContext
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const sheetUsers = data?.users || [];
    const studentsAsUsers = (data?.students || [])
      .filter(s => {
        // More lenient filter for students: they just need a rollNo and password
        return s.password && s.rollNo;
      })
      .map(s => ({
        id: s.id,
        UserID: String(s.rollNo || '').trim(), // Ensure it's a string
        password: String(s.password || '').trim(), // Ensure it's a string
        role: 'Student',
        status: 'active',
        Camps: s.camps
      }));

    const allUsers = [...sheetUsers, ...studentsAsUsers];
    const adminExists = allUsers.some(u => u.id === 'Admin' || u.UserID?.toLowerCase() === 'admin');
    
    if (!adminExists) {
      setUsers([defaultAdmin, ...allUsers]);
    } else {
      setUsers(allUsers);
    }
  }, [data?.users, data?.students]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    // Check for saved user on initial load
    try {
        const savedUser = window.localStorage.getItem('currentUser');
        if (savedUser) {
            setCurrentUser(JSON.parse(savedUser));
        }
    } catch (e) {
        console.error("Failed to parse saved user", e);
        window.localStorage.removeItem('currentUser');
    }
  }, []);

  const login = (userId: string, password: string, save: boolean): boolean => {
    const loginId = String(userId || '').trim().toLowerCase();
    const loginPass = String(password || '').trim();

    const user = users.find(u => {
      const uId = String(u.id || '').trim().toLowerCase();
      const uUserId = String(u.UserID || '').trim().toLowerCase();
      const uPass = String(u.password || '').trim();
      
      // Password check usually should be case-sensitive, but let's see if trimming helps
      return (uId === loginId || uUserId === loginId) && uPass === loginPass;
    });
    if (user) {
      if (user.status === 'pending') {
        alert('Your account is pending approval from an administrator.');
        return false;
      }
      setCurrentUser(user);
      if (save) {
        localStorage.setItem('currentUser', JSON.stringify(user));
      } else {
        localStorage.removeItem('currentUser');
      }
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
  };
  
  const createUser = async (newUser: Omit<User, 'status'>): Promise<boolean> => {
    if (users.some(u => u.id === newUser.id)) {
        return false;
    }
    try {
        const userToCreate = { ...newUser, status: 'pending' };
        await data.createData('Users', userToCreate);
        // DataContext will refetch and AuthContext useEffect will update local users
        return true;
    } catch (error) {
        console.error("Failed to create user in sheet:", error);
        return false;
    }
  };
  
  const changePassword = async (oldPassword: string, newPassword: string): Promise<boolean> => {
    if (!currentUser) return false;

    if (currentUser.password !== oldPassword) {
        return false; // Let UI handle the alert
    }

    const updatedUser = { ...currentUser, password: newPassword };
    
    try {
        if (currentUser.role === 'Student') {
            // Find the student record to update
            const student = data.students.find(s => s.id === currentUser.id);
            if (student) {
                await data.updateData(data.studentSheetName, { ...student, password: newPassword });
            } else {
                throw new Error("Student record not found for password change.");
            }
        } else {
            await data.updateData('Users', updatedUser);
        }
        
        // Update the current user state
        setCurrentUser(updatedUser);

        // Update localStorage if the session was saved
        if (localStorage.getItem('currentUser')) {
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        }
        return true;
    } catch (error) {
        console.error("Failed to update password in sheet:", error);
        return false;
    }
  };


  return (
    <AuthContext.Provider value={{ currentUser, users, setUsers, login, logout, createUser, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};