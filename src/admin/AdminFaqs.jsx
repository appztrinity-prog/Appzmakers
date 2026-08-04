import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../api/services';
import toast from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaGripVertical, FaCheck, FaTimes } from 'react-icons/fa';
import Modal from './components/Modal';
import { DataTable } from './components/DataTable';

export default function AdminFaqs() {
  const [activeTab, setActiveTab] = useState('faqs');

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('faqs')}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors cursor-pointer ${
              activeTab === 'faqs'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Manage FAQs
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors cursor-pointer ${
              activeTab === 'categories'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Manage Categories
          </button>
        </nav>
      </div>

      {activeTab === 'faqs' ? <FaqsManager /> : <CategoriesManager />}
    </div>
  );
}

function CategoriesManager() {
  return (
    <DataTable
      endpoint="faq-categories"
      title="FAQ Categories"
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'slug', label: 'Slug' },
        { key: 'status', label: 'Status' },
        { key: 'display_order', label: 'Order' },
      ]}
      formFields={[
        { name: 'name', label: 'Category Name', type: 'text' },
        { name: 'slug', label: 'Slug', type: 'text' },
        { name: 'status', label: 'Status', type: 'select', options: [{value:'active',label:'Active'},{value:'inactive',label:'Inactive'}] },
        { name: 'display_order', label: 'Order', type: 'number' },
      ]}
    />
  );
}

function FaqsManager() {
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  
  const queryClient = useQueryClient();
  const api = adminApi.crud('faqs');

  const { data: catData } = useQuery({
    queryKey: ['faq-categories'],
    queryFn: () => adminApi.crud('faq-categories').getAll({ limit: 100 }),
  });
  const categories = catData?.data || [];

  const { data: faqData, isLoading } = useQuery({
    queryKey: ['faqs'],
    queryFn: () => api.getAll({ limit: 100 }),
  });
  
  // Sort by display order
  const faqs = (faqData?.data || []).sort((a, b) => a.display_order - b.display_order);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['faqs'] });

  const createMutation = useMutation({
    mutationFn: (d) => api.create(d),
    onSuccess: () => { invalidate(); toast.success('FAQ created'); setShowForm(false); },
    onError: () => toast.error('Failed to create FAQ'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.update(id, data),
    onSuccess: () => { invalidate(); toast.success('FAQ updated'); setShowForm(false); },
    onError: () => toast.error('Failed to update FAQ'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => { invalidate(); toast.success('FAQ deleted'); },
    onError: () => toast.error('Failed to delete FAQ'),
  });
  
  // Drag and Drop reordering mutation
  const reorderMutation = useMutation({
    mutationFn: async (updatedFaqs) => {
      // In a real app, you might have a bulk update endpoint or send multiple requests
      // Here we will update them sequentially since it's a mock DB
      for (const f of updatedFaqs) {
        await api.update(f.id, { display_order: f.display_order });
      }
    },
    onSuccess: () => { invalidate(); toast.success('Order saved'); },
  });

  const validate = () => {
    const errs = {};
    if (!form.question?.trim()) errs.question = 'Question is required';
    if (!form.answer?.trim()) errs.answer = 'Answer is required';
    if (!form.category_id) errs.category_id = 'Category is required';
    
    // Duplicate check
    const isDuplicate = faqs.some(f => 
      f.question.toLowerCase() === form.question?.toLowerCase() && f.id !== editItem?.id
    );
    if (isDuplicate) errs.question = 'This question already exists';
    
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    if (editItem) {
      updateMutation.mutate({ id: editItem.id, data: form });
    } else {
      createMutation.mutate({
        ...form,
        display_order: faqs.length + 1,
        is_featured: form.is_featured ? 1 : 0,
        status: form.status || 'active'
      });
    }
  };

  const openEdit = (faq) => {
    setEditItem(faq);
    setForm({ ...faq, is_featured: !!faq.is_featured });
    setErrors({});
    setShowForm(true);
  };

  const openCreate = () => {
    setEditItem(null);
    setForm({ status: 'active', is_featured: false });
    setErrors({});
    setShowForm(true);
  };

  const toggleFeatured = (faq) => {
    updateMutation.mutate({
      id: faq.id,
      data: { is_featured: faq.is_featured ? 0 : 1 }
    });
  };

  const toggleStatus = (faq) => {
    updateMutation.mutate({
      id: faq.id,
      data: { status: faq.status === 'active' ? 'inactive' : 'active' }
    });
  };

  // HTML5 Drag and Drop Handlers
  const [draggedItemIndex, setDraggedItemIndex] = useState(null);
  const dragNode = useRef(null);

  const handleDragStart = (e, index) => {
    dragNode.current = e.target;
    dragNode.current.addEventListener('dragend', handleDragEnd);
    setDraggedItemIndex(index);
    // Slight delay to allow UI to update
    setTimeout(() => {
      if (dragNode.current) dragNode.current.classList.add('opacity-50');
    }, 0);
  };

  const handleDragEnter = (e, index) => {
    if (draggedItemIndex === null || draggedItemIndex === index) return;
    
    // Reorder local state temporarily
    const currentItem = faqs[draggedItemIndex];
    const newFaqs = [...faqs];
    newFaqs.splice(draggedItemIndex, 1);
    newFaqs.splice(index, 0, currentItem);
    
    // update order numbers
    const updated = newFaqs.map((f, i) => ({ ...f, display_order: i + 1 }));
    queryClient.setQueryData(['faqs'], (old) => {
      if (!old) return old;
      return { ...old, data: updated };
    });
    setDraggedItemIndex(index);
  };

  const handleDragEnd = () => {
    if (dragNode.current) {
      dragNode.current.classList.remove('opacity-50');
      dragNode.current.removeEventListener('dragend', handleDragEnd);
    }
    dragNode.current = null;
    setDraggedItemIndex(null);
    // Save to backend
    reorderMutation.mutate(faqs);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">FAQs List</h2>
        <button onClick={openCreate} className="btn-primary text-sm px-4 py-2 flex items-center gap-2 cursor-pointer">
          <FaPlus /> Add FAQ
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
          <thead className="bg-gray-50 dark:bg-gray-700/50 text-xs uppercase text-gray-700 dark:text-gray-300">
            <tr>
              <th className="px-4 py-3 w-10"></th>
              <th className="px-4 py-3">Question</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Featured</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan="6" className="text-center py-8">Loading...</td></tr>
            ) : faqs.length === 0 ? (
              <tr><td colSpan="6" className="text-center py-8 text-gray-500">No FAQs found.</td></tr>
            ) : (
              faqs.map((faq, index) => {
                const catName = categories.find(c => c.id === faq.category_id)?.name || '-';
                return (
                  <tr 
                    key={faq.id} 
                    className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
                    draggable
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragEnter={draggedItemIndex !== null ? (e) => handleDragEnter(e, index) : undefined}
                    onDragOver={(e) => e.preventDefault()}
                  >
                    <td className="px-4 py-4 text-gray-400 cursor-move">
                      <FaGripVertical />
                    </td>
                    <td className="px-4 py-4 font-medium text-gray-900 dark:text-white">
                      {faq.question}
                    </td>
                    <td className="px-4 py-4">{catName}</td>
                    <td className="px-4 py-4">
                      <button 
                        onClick={() => toggleFeatured(faq)}
                        className={`text-xl cursor-pointer ${faq.is_featured ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-400'}`}
                      >
                        ★
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <button 
                        onClick={() => toggleStatus(faq)}
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium cursor-pointer ${
                          faq.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {faq.status === 'active' ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openEdit(faq)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-full cursor-pointer transition-colors">
                          <FaEdit />
                        </button>
                        <button 
                          onClick={() => { if(window.confirm('Delete this FAQ?')) deleteMutation.mutate(faq.id); }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-full cursor-pointer transition-colors"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editItem ? 'Edit FAQ' : 'Add FAQ'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Question</label>
            <input
              type="text"
              value={form.question || ''}
              onChange={e => setForm({...form, question: e.target.value})}
              className={`w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600 outline-none focus:ring-2 focus:ring-primary-500 ${errors.question ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.question && <p className="text-red-500 text-xs mt-1">{errors.question}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Answer</label>
            <textarea
              rows="4"
              value={form.answer || ''}
              onChange={e => setForm({...form, answer: e.target.value})}
              className={`w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600 outline-none focus:ring-2 focus:ring-primary-500 ${errors.answer ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.answer && <p className="text-red-500 text-xs mt-1">{errors.answer}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
            <select
              value={form.category_id || ''}
              onChange={e => setForm({...form, category_id: Number(e.target.value)})}
              className={`w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600 outline-none focus:ring-2 focus:ring-primary-500 ${errors.category_id ? 'border-red-500' : 'border-gray-300'}`}
            >
              <option value="">Select Category</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {errors.category_id && <p className="text-red-500 text-xs mt-1">{errors.category_id}</p>}
          </div>

          <div className="flex items-center gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_featured || false}
                onChange={e => setForm({...form, is_featured: e.target.checked})}
                className="rounded text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Featured (Home Page)</span>
            </label>
            
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.status === 'active'}
                onChange={e => setForm({...form, status: e.target.checked ? 'active' : 'inactive'})}
                className="rounded text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
            </label>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer">
              Cancel
            </button>
            <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="btn-primary px-4 py-2 cursor-pointer">
              {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save FAQ'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
