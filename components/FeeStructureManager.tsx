import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import type { Workshop } from '../types';
import { PencilIcon, CheckIcon, XMarkIcon } from './Icons';
import { generateId } from '../utils/idGenerator';

export const FeeStructureManager: React.FC = () => {
    const { workshops, updateData, createData } = useData();
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<Partial<Workshop>>({});
    const [isAdding, setIsAdding] = useState(false);
    const [addForm, setAddForm] = useState<Partial<Workshop>>({
        subName: '',
        Monthlyfee: '0',
        DIscountperstage: '0',
        DIscountamount: 0,
        netAmount: 0
    });

    const handleEdit = (workshop: Workshop) => {
        setEditingId(workshop.id);
        setEditForm({ ...workshop });
    };

    const handleCancel = () => {
        setEditingId(null);
        setEditForm({});
        setIsAdding(false);
    };

    const handleSave = async () => {
        if (!editingId) return;
        try {
            await updateData('courses', { ...editForm, id: editingId });
            setEditingId(null);
            setEditForm({});
            alert('Fee structure updated successfully!');
        } catch (e) {
            console.error(e);
            alert('Failed to update fee structure.');
        }
    };

    const handleCreate = async () => {
        if (!addForm.subName) {
            alert('Course name is required.');
            return;
        }
        try {
            await createData('courses', { 
                ...addForm, 
                id: generateId(),
                image: 'https://images.unsplash.com/photo-1577563908411-5077b6dc7624?q=80&w=200&auto=format&fit=crop'
            });
            setIsAdding(false);
            setAddForm({
                subName: '',
                Monthlyfee: '0',
                DIscountperstage: '0',
                DIscountamount: 0,
                netAmount: 0
            });
            alert('New course added successfully!');
        } catch (e) {
            console.error(e);
            alert('Failed to add course.');
        }
    };

    const handleChange = (field: keyof Workshop, value: any, formType: 'edit' | 'add') => {
        const currentForm = formType === 'edit' ? editForm : addForm;
        const updated = { ...currentForm, [field]: value };
        
        // Auto-calculate Discountamount and netAmount if needed
        if (field === 'Monthlyfee' || field === 'DIscountperstage') {
            const monthly = parseFloat(String(updated.Monthlyfee || 0));
            const discountPercent = parseFloat(String(updated.DIscountperstage || 0));
            const discountAmt = (monthly * discountPercent) / 100;
            const netAmt = monthly - discountAmt;
            
            updated.DIscountamount = discountAmt;
            updated.netAmount = netAmt;
        }
        
        if (formType === 'edit') setEditForm(updated);
        else setAddForm(updated);
    };

    return (
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h3 className="font-black text-gray-800 uppercase tracking-widest text-sm">Course Fee Management</h3>
                <button 
                    onClick={() => {
                        setIsAdding(true);
                        setEditingId(null);
                    }}
                    className="bg-green-600 text-white px-4 py-2 rounded-xl text-xs font-black shadow-md hover:bg-green-700 transition-all active:scale-95 flex items-center gap-2"
                >
                    <CheckIcon className="h-4 w-4" />
                    Add New Course
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50/50">
                        <tr>
                            <th className="px-6 py-4 text-start text-xs font-black text-gray-500 uppercase tracking-widest">Course Name</th>
                            <th className="px-6 py-4 text-start text-xs font-black text-gray-500 uppercase tracking-widest">Monthly Fee</th>
                            <th className="px-6 py-4 text-start text-xs font-black text-gray-500 uppercase tracking-widest">Discount %</th>
                            <th className="px-6 py-4 text-start text-xs font-black text-gray-500 uppercase tracking-widest">Discount Amount</th>
                            <th className="px-6 py-4 text-start text-xs font-black text-gray-500 uppercase tracking-widest">Net Amount</th>
                            <th className="px-6 py-4 text-start text-xs font-black text-gray-500 uppercase tracking-widest">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                        {isAdding && (
                            <tr className="bg-green-50/30 animate-pulse-subtle">
                                <td className="px-6 py-4">
                                    <input 
                                        type="text" 
                                        placeholder="Course Name..."
                                        value={addForm.subName || ''} 
                                        onChange={(e) => handleChange('subName', e.target.value, 'add')}
                                        className="w-full p-2 border border-green-200 rounded text-sm font-bold bg-white"
                                    />
                                </td>
                                <td className="px-6 py-4">
                                    <input 
                                        type="number" 
                                        value={addForm.Monthlyfee || ''} 
                                        onChange={(e) => handleChange('Monthlyfee', e.target.value, 'add')}
                                        className="w-24 p-2 border border-green-200 rounded text-sm font-bold bg-white"
                                    />
                                </td>
                                <td className="px-6 py-4">
                                    <input 
                                        type="number" 
                                        value={addForm.DIscountperstage || ''} 
                                        onChange={(e) => handleChange('DIscountperstage', e.target.value, 'add')}
                                        className="w-20 p-2 border border-green-200 rounded text-sm font-bold bg-white"
                                    />
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="font-bold text-orange-600">{addForm.DIscountamount} PKR</span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="font-black text-green-700">{addForm.netAmount} PKR</span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <div className="flex gap-2">
                                        <button onClick={handleCreate} className="p-2 bg-green-600 text-white rounded-lg shadow-md hover:bg-green-700">
                                            <CheckIcon className="h-4 w-4" />
                                        </button>
                                        <button onClick={handleCancel} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100">
                                            <XMarkIcon className="h-4 w-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )}
                        {workshops.map(workshop => {
                            const isEditing = editingId === workshop.id;
                            return (
                                <tr key={workshop.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {isEditing ? (
                                            <input 
                                                type="text" 
                                                value={editForm.subName || ''} 
                                                onChange={(e) => handleChange('subName', e.target.value, 'edit')}
                                                className="w-full p-1 border rounded text-sm font-bold"
                                            />
                                        ) : (
                                            <span className="font-bold text-gray-900">{workshop.subName}</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {isEditing ? (
                                            <input 
                                                type="number" 
                                                value={editForm.Monthlyfee || ''} 
                                                onChange={(e) => handleChange('Monthlyfee', e.target.value, 'edit')}
                                                className="w-24 p-1 border rounded text-sm font-bold"
                                            />
                                        ) : (
                                            <span className="font-bold text-gray-700">{workshop.Monthlyfee || 0} PKR</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {isEditing ? (
                                            <input 
                                                type="number" 
                                                value={editForm.DIscountperstage || ''} 
                                                onChange={(e) => handleChange('DIscountperstage', e.target.value, 'edit')}
                                                className="w-20 p-1 border rounded text-sm font-bold"
                                            />
                                        ) : (
                                            <span className="font-bold text-gray-500">{workshop.DIscountperstage || 0}%</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="font-bold text-orange-600">{isEditing ? editForm.DIscountamount : workshop.DIscountamount || 0} PKR</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="font-black text-green-700">{isEditing ? editForm.netAmount : workshop.netAmount || 0} PKR</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        {isEditing ? (
                                            <div className="flex gap-2">
                                                <button onClick={handleSave} className="p-2 bg-green-600 text-white rounded-lg shadow-sm hover:bg-green-700">
                                                    <CheckIcon className="h-4 w-4" />
                                                </button>
                                                <button onClick={handleCancel} className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200">
                                                    <XMarkIcon className="h-4 w-4" />
                                                </button>
                                            </div>
                                        ) : (
                                            <button onClick={() => handleEdit(workshop)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-all">
                                                <PencilIcon className="h-5 w-5" />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            {workshops.length === 0 && !isAdding && (
                <div className="p-12 text-center text-gray-400 italic">No courses found to manage fee structure.</div>
            )}
        </div>
    );
};
