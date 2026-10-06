import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../api/services';
import toast from 'react-hot-toast';
import { DataTable } from './components/DataTable';
import { SETTINGS_UI_MAP, settingsFromApi } from '../api/mappers';
import { resolveMediaUrl } from '../utils/mediaUrl';
import {
  isValidSriLankaMobile,
  sanitizeSriLankaMobileInput,
  SRI_LANKA_MOBILE_HELP,
} from '../utils/sriLankaPhone';
import { getApiErrorMessage, mapApiFieldErrors, isValidEmail, EMAIL_HELP } from '../utils/apiError';
import { countWords } from '../utils/textFormat';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaStar, FaRegStar, FaSync, FaEye } from 'react-icons/fa';
import CurrencySelect from '../components/ui/CurrencySelect';
import ConfirmDialog from './components/ConfirmDialog';
import Modal from './components/Modal';
import ServiceFormModal from './components/ServiceFormModal';
import AdminServiceCategories from './AdminServiceCategories';
import ProductFormModal from './components/ProductFormModal';
import CaseStudyFormModal from './components/CaseStudyFormModal';
import TeamFormModal from './components/TeamFormModal';
import ConsultationDetailPanel, {
  formatLabel as formatConsultationLabel,
  STATUS_STYLES as CONSULTATION_STATUS_STYLES,
  CALENDAR_STYLES as CONSULTATION_CALENDAR_STYLES,
} from './components/ConsultationDetailPanel';
import EnquiryDetailPanel, {
  STATUS_STYLES as ENQUIRY_STATUS_STYLES,
  formatLabel as formatEnquiryLabel,
} from './components/EnquiryDetailPanel';

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const serviceStatusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'draft', label: 'Draft' },
];

export function AdminServices() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [initialForm, setInitialForm] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [activeTab, setActiveTab] = useState('services'); // services | categories
  const queryClient = useQueryClient();
  const api = adminApi.crud('services');

  const { data, isLoading } = useQuery({
    queryKey: ['services', page, search, statusFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 10,
        search,
        ...(statusFilter ? { status: statusFilter } : {}),
      }),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['admin-service-categories'],
    queryFn: () => adminApi.getServiceCategories(),
  });

  const serviceCategories = categoriesData?.data || [];

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['services'] });
    queryClient.invalidateQueries({ queryKey: ['services-mega-menu'] });
    queryClient.invalidateQueries({ queryKey: ['services-mega-menu-list'] });
    queryClient.invalidateQueries({ queryKey: ['service-categories-catalog'] });
    queryClient.invalidateQueries({ queryKey: ['admin-service-categories'] });
    queryClient.invalidateQueries({ queryKey: ['services-explorer'] });
  };

  const createMutation = useMutation({
    mutationFn: (payload) => api.create(payload),
    onSuccess: () => {
      invalidate();
      toast.success('Service created');
      closeForm();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to create service'
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data: payload }) => api.update(id, payload),
    onSuccess: () => {
      invalidate();
      toast.success('Service updated');
      closeForm();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to update service'
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      invalidate();
      toast.success('Service deleted');
      setDeleteId(null);
    },
    onError: () => toast.error('Failed to delete service'),
  });

  const closeForm = () => {
    setShowForm(false);
    setEditItem(null);
    setInitialForm(null);
  };

  const openCreate = () => {
    setEditItem(null);
    setInitialForm({
      title: '',
      heading: '',
      short_description: '',
      description: '',
      icon: 'FaCode',
      image: '',
      banner_image: '',
      key_benefits: '',
      features: '',
      technologies: '',
      ideal_for: '',
      starting_price: '',
      main_category_mode: 'existing',
      category_id: '',
      new_main_category_name: '',
      new_main_category_description: '',
      is_featured: false,
      status: 'active',
      display_order: 0,
    });
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setInitialForm({
      title: item.title || '',
      heading: item.heading || '',
      short_description: item.short_description || item.shortDescription || '',
      description: item.description || '',
      icon: item.icon || 'FaCode',
      image: item.image || item.featuredImage || item.featured_image || '',
      banner_image: item.banner_image || item.bannerImage || '',
      key_benefits: item.key_benefits || '',
      features: item.features || '',
      technologies: item.technologies || '',
      ideal_for: item.ideal_for || '',
      starting_price: item.starting_price ?? item.startingPrice ?? '',
      main_category_mode: 'existing',
      category_id: String(item.category_id ?? item.categoryId ?? item.category?.id ?? ''),
      new_main_category_name: '',
      new_main_category_description: '',
      is_featured: !!(item.is_featured ?? item.isFeatured),
      status: item.status || 'active',
      display_order: item.display_order ?? item.displayOrder ?? 0,
    });
    setShowForm(true);
  };

  const handleSubmit = (form) => {
    if (editItem) updateMutation.mutate({ id: editItem.id, data: form });
    else createMutation.mutate(form);
  };

  const toggleStatus = (row) => {
    const next = row.status === 'active' ? 'inactive' : 'active';
    api
      .patchStatus(row.id, next)
      .then(() => {
        invalidate();
        toast.success('Status updated');
      })
      .catch(() => toast.error('Failed to update status'));
  };

  const rows = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">Services</h1>
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
            Manage offerings and main categories shown on the site, mega menu, and homepage.
          </p>
        </div>
        {activeTab === 'services' && (
          <button
            type="button"
            onClick={openCreate}
            className="btn-primary flex items-center justify-center gap-2 !px-4 !py-2 text-sm"
          >
            <FaPlus /> Add Service
          </button>
        )}
      </div>

      <div className="mb-5 inline-flex rounded-xl bg-slate-100 p-1 dark:bg-gray-900/60">
        <button
          type="button"
          onClick={() => setActiveTab('services')}
          className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
            activeTab === 'services'
              ? 'bg-white text-blue-700 shadow-sm dark:bg-gray-800 dark:text-blue-300'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Services
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('categories')}
          className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
            activeTab === 'categories'
              ? 'bg-white text-blue-700 shadow-sm dark:bg-gray-800 dark:text-blue-300'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Service categories
        </button>
      </div>

      {activeTab === 'categories' ? (
        <AdminServiceCategories embedded />
      ) : (
        <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search services…"
            className="input-field !pl-9"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          className="input-field w-full sm:w-auto sm:max-w-[180px]"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Status</option>
          {serviceStatusOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-14 text-center dark:bg-gray-800">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/40">
            <FaPlus />
          </div>
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">No services yet</h2>
          <p className="mt-1 max-w-sm text-sm text-gray-500">
            Add your first service to populate the public Services page and navigation mega menu.
          </p>
          <button type="button" onClick={openCreate} className="btn-primary mt-5 !px-4 !py-2 text-sm">
            Add Service
          </button>
        </div>
      ) : (
        <>
          <div className="card hidden overflow-hidden dark:border-gray-700 dark:bg-gray-800 md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Service</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Slug</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Category</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Status</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Order</th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {rows.map((row) => {
                    const img = row.image || row.featuredImage || row.featured_image;
                    const active = row.status === 'active';
                    return (
                      <tr key={row.id} className="hover:bg-slate-50/80 dark:hover:bg-gray-900/30">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-700">
                              {img ? (
                                <img src={resolveMediaUrl(img)} alt="" className="h-full w-full object-cover" />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-[10px] text-gray-400">
                                  —
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-gray-900 dark:text-white">{row.title}</p>
                              <p className="truncate text-xs text-gray-500">
                                {row.short_description || row.shortDescription || 'No summary'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-500">{row.slug}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                          {row.category_name || '—'}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => toggleStatus(row)}
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              active
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                            }`}
                          >
                            {row.status}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                          {row.display_order ?? row.displayOrder ?? 0}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEdit(row)}
                              className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30"
                              aria-label="Edit"
                            >
                              <FaEdit />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteId(row.id)}
                              className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                              aria-label="Delete"
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3 md:hidden">
            {rows.map((row) => {
              const img = row.image || row.featuredImage || row.featured_image;
              return (
                <div key={row.id} className="card p-4 dark:border-gray-700 dark:bg-gray-800">
                  <div className="flex gap-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-700">
                      {img ? (
                        <img src={resolveMediaUrl(img)} alt="" className="h-full w-full object-cover" />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-gray-900 dark:text-white">{row.title}</p>
                      <p className="text-xs text-gray-500">{row.slug}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            row.status === 'active'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {row.status}
                        </span>
                        <span className="text-[11px] text-gray-400">Order {row.display_order ?? 0}</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => openEdit(row)} className="btn-outline flex-1 !py-1.5 text-sm">
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(row.id)}
                      className="btn-outline flex-1 !py-1.5 text-sm !text-rose-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={!pagination.hasPrev}
            onClick={() => setPage(page - 1)}
            className="btn-outline text-sm !px-3 !py-1.5 disabled:opacity-40"
          >
            Prev
          </button>
          <span className="py-2 text-sm text-gray-500">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={!pagination.hasNext}
            onClick={() => setPage(page + 1)}
            className="btn-outline text-sm !px-3 !py-1.5 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      <ServiceFormModal
        open={showForm}
        onClose={closeForm}
        editItem={editItem}
        initialForm={initialForm}
        serviceCategories={serviceCategories}
        onSubmit={handleSubmit}
        isPending={createMutation.isPending || updateMutation.isPending}
      />

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
      />
        </>
      )}
    </div>
  );
}

export function AdminProducts() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [initialForm, setInitialForm] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const queryClient = useQueryClient();
  const api = adminApi.crud('products');

  const productStatusOptions = [
    { value: 'published', label: 'Published' },
    { value: 'draft', label: 'Draft' },
    { value: 'archived', label: 'Archived' },
  ];

  const { data, isLoading } = useQuery({
    queryKey: ['products', page, search, statusFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 10,
        search,
        ...(statusFilter ? { status: statusFilter } : {}),
      }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['products'] });
  };

  const createMutation = useMutation({
    mutationFn: (payload) => api.create(payload),
    onSuccess: () => {
      invalidate();
      toast.success('Product created');
      closeForm();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to create product'
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data: payload }) => api.update(id, payload),
    onSuccess: () => {
      invalidate();
      toast.success('Product updated');
      closeForm();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to update product'
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      invalidate();
      toast.success('Product deleted');
      setDeleteId(null);
    },
    onError: () => toast.error('Failed to delete product'),
  });

  const closeForm = () => {
    setShowForm(false);
    setEditItem(null);
    setInitialForm(null);
  };

  const openCreate = () => {
    setEditItem(null);
    setInitialForm({
      title: '',
      slug: '',
      short_description: '',
      description: '',
      logo: '',
      screenshot: '',
      gallery_images: '',
      demo_link: '',
      clients: '',
      related_services: '',
      is_featured: false,
      status: 'published',
      display_order: 0,
    });
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setInitialForm({
      title: item.title || item.name || '',
      slug: item.slug || '',
      short_description: item.short_description || item.shortDescription || '',
      description: item.description || '',
      logo: item.logo || '',
      screenshot: item.screenshot || item.thumbnail || '',
      gallery_images: item.gallery_images || '',
      demo_link: item.demo_link || item.liveDemoUrl || '',
      clients: item.clients || '',
      related_services: item.related_services || '',
      is_featured: !!(item.is_featured ?? item.isFeatured),
      status: item.status || 'published',
      display_order: item.display_order ?? item.displayOrder ?? 0,
    });
    setShowForm(true);
  };

  const handleSubmit = (form) => {
    if (editItem) updateMutation.mutate({ id: editItem.id, data: form });
    else createMutation.mutate(form);
  };

  const rows = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">Products</h1>
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
            Manage product name, media, clients, demo link, and related services.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="btn-primary flex items-center justify-center gap-2 !px-4 !py-2 text-sm"
        >
          <FaPlus /> Add Product
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search products…"
            className="input-field !pl-9"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          className="input-field w-full sm:w-auto sm:max-w-[180px]"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Status</option>
          {productStatusOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-14 text-center dark:bg-gray-800">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">No products yet</h2>
          <p className="mt-1 max-w-sm text-sm text-gray-500">
            Add your first product with logo, screenshot, clients, and related services.
          </p>
          <button type="button" onClick={openCreate} className="btn-primary mt-5 !px-4 !py-2 text-sm">
            Add Product
          </button>
        </div>
      ) : (
        <>
          <div className="card hidden overflow-hidden dark:border-gray-700 dark:bg-gray-800 md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Product</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Clients</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Status</th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {rows.map((row) => {
                    const logo = row.logo;
                    const name = row.title || row.name;
                    const clients = Array.isArray(row.clients)
                      ? row.clients.join(', ')
                      : String(row.clients || '').replace(/,/g, ', ');
                    return (
                      <tr key={row.id} className="hover:bg-slate-50/80 dark:hover:bg-gray-900/30">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-700">
                              {logo ? (
                                <img src={resolveMediaUrl(logo)} alt="" className="h-full w-full object-contain p-1" />
                              ) : (
                                <span className="text-[10px] text-gray-400">—</span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-gray-900 dark:text-white">{name}</p>
                              <p className="truncate text-xs text-gray-500">{row.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-500">{clients || '—'}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              row.status === 'published'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEdit(row)}
                              className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30"
                              aria-label="Edit"
                            >
                              <FaEdit />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteId(row.id)}
                              className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                              aria-label="Delete"
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3 md:hidden">
            {rows.map((row) => (
              <div key={row.id} className="card p-4 dark:border-gray-700 dark:bg-gray-800">
                <p className="font-semibold text-gray-900 dark:text-white">{row.title || row.name}</p>
                <p className="text-xs text-gray-500">{row.slug}</p>
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => openEdit(row)} className="btn-outline flex-1 !py-1.5 text-sm">
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(row.id)}
                    className="btn-outline flex-1 !py-1.5 text-sm !text-rose-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={!pagination.hasPrev}
            onClick={() => setPage(page - 1)}
            className="btn-outline text-sm !px-3 !py-1.5 disabled:opacity-40"
          >
            Prev
          </button>
          <span className="py-2 text-sm text-gray-500">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={!pagination.hasNext}
            onClick={() => setPage(page + 1)}
            className="btn-outline text-sm !px-3 !py-1.5 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      <ProductFormModal
        open={showForm}
        onClose={closeForm}
        editItem={editItem}
        initialForm={initialForm}
        onSubmit={handleSubmit}
        isPending={createMutation.isPending || updateMutation.isPending}
      />

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
      />
    </div>
  );
}

export function AdminCaseStudies() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filterIndustry, setFilterIndustry] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [initialForm, setInitialForm] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const queryClient = useQueryClient();
  const api = adminApi.crud('case-studies');

  const { data, isLoading } = useQuery({
    queryKey: ['case-studies', page, search, filterIndustry, filterStatus],
    queryFn: () =>
      api.getAll({
        page,
        limit: 10,
        ...(search ? { search } : {}),
        ...(filterIndustry ? { industry: filterIndustry } : {}),
        ...(filterStatus ? { status: filterStatus } : {}),
      }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['case-studies'] });
    queryClient.invalidateQueries({ queryKey: ['case-studies-filtered'] });
    queryClient.invalidateQueries({ queryKey: ['case-study-featured'] });
    queryClient.invalidateQueries({ queryKey: ['case-study-details'] });
    queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
  };

  const createMutation = useMutation({
    mutationFn: (payload) => api.create(payload),
    onSuccess: () => {
      invalidate();
      toast.success('Case study created');
      closeForm();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to create case study'
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data: payload }) => api.update(id, payload),
    onSuccess: () => {
      invalidate();
      toast.success('Case study updated');
      closeForm();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to update case study'
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      invalidate();
      toast.success('Deleted successfully');
      setDeleteId(null);
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to delete case study'
      );
    },
  });

  const closeForm = () => {
    setShowForm(false);
    setEditItem(null);
    setInitialForm(null);
  };

  const openCreate = () => {
    setEditItem(null);
    setInitialForm({
      title: '',
      slug: '',
      project_name: '',
      industry: '',
      service: '',
      country: '',
      duration: '',
      completion_date: '',
      team_size: '',
      short_description: '',
      challenge: '',
      solution: '',
      outcome: '',
      process: '',
      challenges_list: '',
      solutions_list: '',
      key_features: '',
      before_list: '',
      after_list: '',
      architecture: '',
      gallery_images: '',
      hero_image: '',
      thumbnail: '',
      client_logo: '',
      client_name: '',
      client_position: '',
      client_review: '',
      project_url: '',
      github_url: '',
      technology: '',
      business_metrics: '',
      is_featured: false,
      status: 'published',
      display_order: 0,
    });
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setInitialForm({
      title: item.title || '',
      slug: item.slug || '',
      project_name: item.project_name || '',
      industry: item.industry || '',
      service: item.service || '',
      country: item.country || '',
      duration: item.duration || '',
      completion_date: item.completion_date || '',
      team_size: item.team_size || '',
      short_description: item.short_description || '',
      challenge: item.challenge || '',
      solution: item.solution || '',
      outcome: item.outcome || '',
      process: item.process || item.implementation || '',
      challenges_list: item.challenges_list || '',
      solutions_list: item.solutions_list || '',
      key_features: item.key_features || '',
      before_list: item.before_list || '',
      after_list: item.after_list || '',
      architecture: item.architecture || '',
      gallery_images: item.gallery_images || '',
      hero_image: item.hero_image || item.bannerImage || '',
      thumbnail: item.thumbnail || item.coverImage || '',
      client_logo: item.client_logo || '',
      client_name: item.client_name || '',
      client_position: item.client_position || '',
      client_review: item.client_review || '',
      project_url: item.project_url || '',
      github_url: item.github_url || '',
      technology: item.technology || '',
      business_metrics: item.business_metrics || '',
      is_featured: !!(item.is_featured ?? item.isFeatured),
      status: item.status || 'draft',
      display_order: item.display_order ?? item.displayOrder ?? 0,
    });
    setShowForm(true);
  };

  const handleSubmit = (form) => {
    if (editItem) updateMutation.mutate({ id: editItem.id, data: form });
    else createMutation.mutate(form);
  };

  const toggleFeatured = (row) => {
    const next = row.is_featured ? 0 : 1;
    updateMutation.mutate({ id: row.id, data: { is_featured: next } });
  };

  const toggleStatus = (row) => {
    const next = row.status === 'published' ? 'draft' : 'published';
    updateMutation.mutate({ id: row.id, data: { status: next } });
  };

  const rows = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:justify-between sm:items-center gap-3 mb-4 sm:mb-6">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Case Studies</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Manage case studies, project details, and client reviews.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <button onClick={openCreate} className="btn-primary text-sm !py-2 !px-4 flex items-center justify-center gap-2 cursor-pointer">
            <FaPlus /> Add Case Study
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-0 sm:min-w-[200px] sm:max-w-xs">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input type="text" placeholder="Search title, tech, challenge..." className="input-field !pl-9" value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>

        <select className="input-field w-full sm:w-auto sm:max-w-[180px]" value={filterIndustry}
          onChange={(e) => { setFilterIndustry(e.target.value); setPage(1); }}>
          <option value="">All Industries</option>
          <option value="Finance">Finance</option>
          <option value="Healthcare">Healthcare</option>
          <option value="Retail">Retail</option>
          <option value="Technology">Technology</option>
        </select>

        <select className="input-field w-full sm:w-auto sm:max-w-[180px]" value={filterStatus}
          onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-48 animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl" />)}
        </div>
      ) : rows.length === 0 ? (
        <div className="card p-12 text-center text-gray-400 dark:bg-gray-800">No case studies found</div>
      ) : (
        <>
          <div className="hidden md:block card overflow-hidden dark:bg-gray-800 dark:border-gray-700">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Thumbnail</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Title</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Industry & Service</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Featured</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Status</th>
                    <th className="px-4 py-3 text-right text-gray-600 dark:text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="px-4 py-3">
                        {row.thumbnail ? (
                          <img src={resolveMediaUrl(row.thumbnail)} alt="" className="w-14 h-10 object-cover rounded" />
                        ) : (
                          <div className="w-14 h-10 bg-slate-100 flex items-center justify-center text-xs text-gray-400 rounded">No Image</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-gray-900 dark:text-white">{row.title}</div>
                        <div className="text-xs text-gray-400 truncate max-w-[200px]">{row.project_name} • {row.slug}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-gray-700 dark:text-gray-200">{row.industry}</div>
                        <div className="text-xs text-gray-400">{row.service || '—'}</div>
                      </td>
                      <td className="px-4 py-3">
                        <button type="button" onClick={() => toggleFeatured(row)} title="Toggle Featured" className="p-1 hover:text-amber-500 transition-colors cursor-pointer">
                          {row.is_featured ? <FaStar className="text-amber-400 text-lg" /> : <FaRegStar className="text-gray-300 text-lg hover:text-amber-300" />}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${
                          row.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                        }`}>{row.status || 'draft'}</span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button type="button" onClick={() => toggleStatus(row)} title="Toggle Status" className="p-2 text-gray-400 hover:text-primary-600 cursor-pointer">
                          <span className="text-xs font-medium underline select-none">{row.status === 'published' ? 'Set Draft' : 'Publish'}</span>
                        </button>
                        <button type="button" onClick={() => openEdit(row)} className="p-2 text-primary-600 hover:bg-primary-50 rounded ml-2 cursor-pointer" title="Edit"><FaEdit /></button>
                        <button type="button" onClick={() => setDeleteId(row.id)} className="p-2 text-red-500 hover:bg-red-50 rounded ml-1 cursor-pointer" title="Delete"><FaTrash /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="md:hidden space-y-3">
            {rows.map((row) => (
              <div key={row.id} className="card p-4 dark:bg-gray-800 dark:border-gray-700">
                {row.thumbnail ? (
                  <img src={resolveMediaUrl(row.thumbnail)} alt="" className="w-full h-36 object-cover rounded-lg mb-3" />
                ) : (
                  <div className="w-full h-24 bg-slate-100 dark:bg-gray-700 rounded-lg mb-3 flex items-center justify-center text-xs text-gray-400">No Image</div>
                )}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-gray-900 dark:text-white truncate">{row.title}</div>
                    <div className="text-xs text-gray-400 truncate">{row.project_name}</div>
                  </div>
                  <button type="button" onClick={() => toggleFeatured(row)} className="p-1 shrink-0">
                    {row.is_featured ? <FaStar className="text-amber-400 text-lg" /> : <FaRegStar className="text-gray-300 text-lg" />}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 text-xs mb-3">
                  <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded">{row.industry}</span>
                  <span className={`px-2 py-0.5 rounded-full font-semibold uppercase ${row.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{row.status || 'draft'}</span>
                </div>
                <div className="flex gap-2 pt-3 border-t border-gray-100 dark:border-gray-700">
                  <button type="button" onClick={() => toggleStatus(row)} className="text-xs text-primary-600 underline py-2">{row.status === 'published' ? 'Set Draft' : 'Publish'}</button>
                  <button type="button" onClick={() => openEdit(row)} className="p-2 text-primary-600 hover:bg-primary-50 rounded ml-auto"><FaEdit /></button>
                  <button type="button" onClick={() => setDeleteId(row.id)} className="p-2 text-red-500 hover:bg-red-50 rounded"><FaTrash /></button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
          <button disabled={!pagination.hasPrev} onClick={() => setPage(page - 1)} className="btn-outline text-sm !py-1.5 !px-3 disabled:opacity-40">Prev</button>
          <span className="py-2 text-sm text-gray-500 dark:text-gray-400">Page {pagination.page} of {pagination.totalPages}</span>
          <button disabled={!pagination.hasNext} onClick={() => setPage(page + 1)} className="btn-outline text-sm !py-1.5 !px-3 disabled:opacity-40">Next</button>
        </div>
      )}

      <CaseStudyFormModal
        open={showForm}
        onClose={closeForm}
        editItem={editItem}
        initialForm={initialForm}
        onSubmit={handleSubmit}
        isPending={createMutation.isPending || updateMutation.isPending}
      />

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}

export function AdminTeam() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sectionFilter, setSectionFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [initialForm, setInitialForm] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const queryClient = useQueryClient();
  const api = adminApi.crud('teams');

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-teams', page, search, statusFilter, sectionFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 10,
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(sectionFilter ? { section: sectionFilter } : {}),
      }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-teams'] });
    queryClient.invalidateQueries({ queryKey: ['teams'] });
    queryClient.invalidateQueries({ queryKey: ['about'] });
  };

  const createMutation = useMutation({
    mutationFn: (payload) => api.create(payload),
    onSuccess: () => {
      invalidate();
      toast.success('Team created');
      closeForm();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to create team'
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data: payload }) => api.update(id, payload),
    onSuccess: () => {
      invalidate();
      toast.success('Team updated');
      closeForm();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to update team'
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      invalidate();
      toast.success('Team deleted');
      setDeleteId(null);
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to delete team'
      );
    },
  });

  const closeForm = () => {
    setShowForm(false);
    setEditItem(null);
    setInitialForm(null);
  };

  const openCreate = () => {
    setEditItem(null);
    setInitialForm({
      name: '',
      slug: '',
      logo: '',
      lead_name: '',
      lead_position: '',
      lead_image: '',
      description: '',
      mentorship_topics: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      linkedin: '',
      twitter: '',
      facebook: '',
      instagram: '',
      youtube: '',
      education: [{ degree: '', institution: '', year: '', description: '' }],
      achievements: [{ title: '', year: '', description: '' }],
      leadership_role: '',
      section: '',
      members: [{ name: '', position: '', image: '' }],
      case_study_ids: [],
      service_ids: [],
      status: 'active',
      display_order: 0,
    });
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setInitialForm({
      name: item.name || '',
      slug: item.slug || '',
      logo: item.logo || '',
      lead_name: item.lead_name || '',
      lead_position: item.lead_position || '',
      lead_image: item.lead_image || '',
      description: item.description || '',
      mentorship_topics: item.mentorship_topics || '',
      email: item.email || '',
      phone: item.phone || '',
      location: item.location || '',
      website: item.website || '',
      linkedin: item.linkedin || '',
      twitter: item.twitter || '',
      facebook: item.facebook || '',
      instagram: item.instagram || '',
      youtube: item.youtube || '',
      education: Array.isArray(item.education) && item.education.length
        ? item.education
        : [{ degree: '', institution: '', year: '', description: '' }],
      achievements: Array.isArray(item.achievements) && item.achievements.length
        ? item.achievements
        : [{ title: '', year: '', description: '' }],
      leadership_role: item.leadership_role || '',
      section: item.section || 'family',
      members:
        Array.isArray(item.members) && item.members.length
          ? item.members.map((m) => ({
              id: m.id || null,
              name: m.name || '',
              position: m.position || '',
              image: m.image || '',
            }))
          : [{ name: '', position: '', image: '' }],
      case_study_ids: item.case_study_ids || [],
      service_ids: item.service_ids || [],
      status: item.status || 'active',
      display_order: item.display_order ?? 0,
    });
    setShowForm(true);
  };

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => api.patchStatus(id, status),
    onSuccess: () => {
      invalidate();
      toast.success('Status updated');
    },
    onError: () => toast.error('Failed to update status'),
  });

  const handleSubmit = (form) => {
    if (editItem) updateMutation.mutate({ id: editItem.id, data: form });
    else createMutation.mutate(form);
  };

  const toggleStatus = (row) => {
    const next = row.status === 'active' ? 'inactive' : 'active';
    statusMutation.mutate({ id: row.id, status: next });
  };

  const rows = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:justify-between sm:items-center gap-3 mb-4 sm:mb-6">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Teams</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Manage the Leadership team, Our mentors, and AppZ Family teams.
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary text-sm !py-2 !px-4 flex items-center justify-center gap-2 cursor-pointer">
          <FaPlus /> Add Team
        </button>
      </div>

      <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-0 sm:min-w-[200px] sm:max-w-xs">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search team, lead, or member…"
            className="input-field !pl-9"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
            }}
          />
        </div>
        <select
          className="input-field w-full sm:w-auto sm:max-w-[180px]"
          value={sectionFilter}
          onChange={(e) => {
            setSectionFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Sections</option>
          <option value="executive">Leadership team</option>
          <option value="leadership">Our mentors</option>
          <option value="family">AppZ Family</option>
        </select>
        <select
          className="input-field w-full sm:w-auto sm:max-w-[180px]"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="card p-12 text-center text-gray-400 dark:bg-gray-800">No teams found</div>
      ) : (
        <>
          <div className="hidden md:block card overflow-hidden dark:bg-gray-800 dark:border-gray-700">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Logo</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Team</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Section</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Lead</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Members</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Status</th>
                    <th className="px-4 py-3 text-right text-gray-600 dark:text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="px-4 py-3">
                        {row.logo ? (
                          <img src={resolveMediaUrl(row.logo)} alt="" className="h-10 w-10 rounded object-cover" />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded bg-slate-100 text-xs text-gray-400">—</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-gray-900 dark:text-white">{row.name}</div>
                        <div className="max-w-[200px] truncate text-xs text-gray-400">{row.slug}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                            row.section === 'leadership'
                              ? 'bg-indigo-100 text-indigo-700'
                              : 'bg-sky-100 text-sky-700'
                          }`}
                        >
                          {row.section === 'executive'
                            ? 'Leadership team'
                            : row.section === 'leadership'
                              ? 'Our mentors'
                              : 'AppZ Family'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-gray-700 dark:text-gray-200">{row.lead_name || '—'}</div>
                        <div className="text-xs text-gray-400">{row.lead_position || ''}</div>
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-200">
                        {row.member_count ?? row.members?.length ?? 0}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${
                            row.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {row.status || 'active'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleStatus(row)}
                          className="cursor-pointer p-2 text-gray-400 hover:text-primary-600"
                        >
                          <span className="text-xs font-medium underline select-none">
                            {row.status === 'active' ? 'Deactivate' : 'Activate'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(row)}
                          className="ml-2 cursor-pointer rounded p-2 text-primary-600 hover:bg-primary-50"
                          title="Edit"
                        >
                          <FaEdit />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(row.id)}
                          className="ml-1 cursor-pointer rounded p-2 text-red-500 hover:bg-red-50"
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3 md:hidden">
            {rows.map((row) => (
              <div key={row.id} className="card p-4 dark:border-gray-700 dark:bg-gray-800">
                <div className="mb-3 flex items-start gap-3">
                  {row.logo ? (
                    <img src={resolveMediaUrl(row.logo)} alt="" className="h-12 w-12 rounded object-cover" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded bg-slate-100 text-xs text-gray-400">—</div>
                  )}
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-gray-900 dark:text-white">{row.name}</div>
                    <div className="text-xs text-gray-400">
                      {row.lead_name || 'No lead'} {row.lead_position ? `· ${row.lead_position}` : ''}
                    </div>
                  </div>
                </div>
                <div className="mb-3 flex flex-wrap gap-2 text-xs">
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold ${
                      row.section === 'leadership'
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-sky-100 text-sky-700'
                    }`}
                  >
                    {row.section === 'executive'
                      ? 'Leadership team'
                      : row.section === 'leadership'
                        ? 'Our mentors'
                        : 'AppZ Family'}
                  </span>
                  <span className="rounded bg-gray-100 px-2 py-0.5 dark:bg-gray-700">
                    {(row.member_count ?? row.members?.length ?? 0)} members
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold uppercase ${
                      row.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {row.status || 'active'}
                  </span>
                </div>
                <div className="flex gap-2 border-t border-gray-100 pt-3 dark:border-gray-700">
                  <button type="button" onClick={() => toggleStatus(row)} className="py-2 text-xs text-primary-600 underline">
                    {row.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                  <button type="button" onClick={() => openEdit(row)} className="ml-auto rounded p-2 text-primary-600 hover:bg-primary-50">
                    <FaEdit />
                  </button>
                  <button type="button" onClick={() => setDeleteId(row.id)} className="rounded p-2 text-red-500 hover:bg-red-50">
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button
            disabled={!pagination.hasPrev}
            onClick={() => setPage(page - 1)}
            className="btn-outline text-sm !py-1.5 !px-3 disabled:opacity-40"
          >
            Prev
          </button>
          <span className="py-2 text-sm text-gray-500 dark:text-gray-400">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            disabled={!pagination.hasNext}
            onClick={() => setPage(page + 1)}
            className="btn-outline text-sm !py-1.5 !px-3 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      <TeamFormModal
        open={showForm}
        onClose={closeForm}
        editItem={editItem}
        initialForm={initialForm}
        onSubmit={handleSubmit}
        isPending={createMutation.isPending || updateMutation.isPending}
      />

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        loading={deleteMutation.isPending}
        message="Delete this team and its members? This cannot be undone."
      />
    </div>
  );
}

export { default as AdminEvents } from './AdminEvents';
export { default as AdminBlogs } from './AdminBlogs';

export { default as AdminTestimonials } from './AdminTestimonials';

export function AdminJobs() {
  const defaultDeadline = () => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  };

  return (
    <DataTable
      endpoint="jobs"
      title="Career / Jobs"
      searchable
      modalSize="lg"
      filters={[{ name: 'status', label: 'All Status', options: [
        { value: 'draft', label: 'Draft' },
        { value: 'published', label: 'Published' },
        { value: 'closed', label: 'Closed' },
        { value: 'archived', label: 'Archived' },
      ]}]}
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'department', label: 'Department' },
        { key: 'location', label: 'Location' },
        { key: 'employment_type', label: 'Type' },
        {
          key: 'applicationDeadline',
          label: 'Deadline',
          render: (row) =>
            row.applicationDeadline || row.application_deadline
              ? String(row.applicationDeadline || row.application_deadline).slice(0, 10)
              : '—',
        },
        { key: 'status', label: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'title', label: 'Job Title' },
        { name: 'department', label: 'Department', defaultValue: 'Engineering' },
        { name: 'location', label: 'Location', defaultValue: 'Remote' },
        { name: 'experience', label: 'Experience Required', defaultValue: '2+ years' },
        { name: 'employment_type', label: 'Employment Type', type: 'select', options: [
          { value: 'full_time', label: 'Full Time' },
          { value: 'part_time', label: 'Part Time' },
          { value: 'contract', label: 'Contract' },
          { value: 'internship', label: 'Internship' },
          { value: 'freelance', label: 'Freelance' },
        ], defaultValue: 'full_time' },
        { name: 'work_mode', label: 'Work Mode', type: 'select', options: [
          { value: 'remote', label: 'Remote' },
          { value: 'hybrid', label: 'Hybrid' },
          { value: 'on_site', label: 'On Site' },
        ], defaultValue: 'remote' },
        { name: 'currency', label: 'Currency', type: 'custom', render: (form, setForm) => (
          <CurrencySelect
            value={form.currency || ''}
            onChange={(val) => setForm({ ...form, currency: val })}
            placeholder="Select currency..."
          />
        ) },
        { name: 'salary', label: 'Salary Amount (e.g. 55000 or 1000 - 2000)', type: 'custom', render: (form, setForm) => (
          <input
            type="text"
            className="input-field"
            value={form.salary ?? ''}
            onChange={(e) => setForm({ ...form, salary: e.target.value })}
            placeholder="e.g. 55000 or 1000 - 2000 or Negotiable"
          />
        ) },
        { name: 'applicationDeadline', label: 'Application Deadline', type: 'date', defaultValue: defaultDeadline() },
        { name: 'short_description', label: 'Short Description', type: 'textarea' },
        { name: 'description', label: 'Job Description', type: 'textarea' },
        { name: 'requirements', label: 'Requirements (one per line)', type: 'textarea' },
        { name: 'responsibilities', label: 'Responsibilities (one per line)', type: 'textarea' },
        { name: 'skills', label: 'Skills (comma or line separated)', type: 'textarea' },
        { name: 'status', label: 'Status', type: 'select', options: [
          { value: 'draft', label: 'Draft (hidden on website)' },
          { value: 'published', label: 'Published (visible on website)' },
          { value: 'closed', label: 'Closed' },
        ], defaultValue: 'draft' },
      ]}
    />
  );
}

const APPLICATION_STATUS_OPTIONS = [
  'applied',
  'under_review',
  'shortlisted',
  'interview_scheduled',
  'interview_completed',
  'technical_round',
  'hr_round',
  'selected',
  'offer_sent',
  'hired',
  'rejected',
  'withdrawn',
];

const formatAppStatus = (value) =>
  String(value || '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

export function AdminJobApplications() {
  const queryClient = useQueryClient();
  const location = useLocation();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedId, setSelectedId] = useState(location.state?.selectedId || null);
  const [deleteId, setDeleteId] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const api = adminApi.crud('job-applications');

  const { data, isLoading } = useQuery({
    queryKey: ['job-applications', page, search, statusFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 10,
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      }),
  });

  const { data: detailRes, isLoading: detailLoading } = useQuery({
    queryKey: ['job-application-detail', selectedId],
    queryFn: () => adminApi.getJobApplication(selectedId),
    enabled: !!selectedId,
  });

  const detail = detailRes?.data || null;
  const rows = data?.data || [];
  const pagination = data?.pagination;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['job-applications'] });
    if (selectedId) {
      queryClient.invalidateQueries({ queryKey: ['job-application-detail', selectedId] });
    }
  };

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      toast.success('Application deleted');
      if (selectedId === deleteId) setSelectedId(null);
      setDeleteId(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to delete application'
      );
    },
  });

  const updateStatus = async (status) => {
    if (!selectedId) return;
    try {
      setStatusUpdating(true);
      await adminApi.updateJobApplicationStatus(selectedId, status);
      toast.success('Status updated');
      invalidate();
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to update status'
      );
    } finally {
      setStatusUpdating(false);
    }
  };

  return (
    <div>
      <div className="mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
          Job Applications
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Review candidates who applied to published career openings.
        </p>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="relative flex-1 min-w-0 sm:min-w-[220px] sm:max-w-sm">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search name, email, role…"
            className="input-field !pl-9"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          className="input-field w-full sm:w-auto sm:max-w-[220px]"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {APPLICATION_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {formatAppStatus(s)}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="card p-12 text-center text-gray-400 dark:bg-gray-800">
          No job applications found
        </div>
      ) : (
        <>
          <div className="hidden md:block card overflow-hidden dark:bg-gray-800 dark:border-gray-700">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Applicant</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Role</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Applied</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Status</th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/40">
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900 dark:text-white">{row.name}</div>
                        <div className="text-xs text-gray-500">{row.email}</div>
                        {row.phone && <div className="text-xs text-gray-400">{row.phone}</div>}
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-200">
                        {row.job_title || '—'}
                        {row.application_number && (
                          <div className="font-mono text-xs text-gray-400">{row.application_number}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        {row.created_at ? new Date(row.created_at).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          {formatAppStatus(row.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedId(row.id)}
                          className="mr-1 inline-flex items-center gap-1 rounded border border-primary-200 px-2 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-50"
                        >
                          <FaEye /> View
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(row.id)}
                          className="inline-flex items-center gap-1 rounded border border-red-200 px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <FaTrash /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="md:hidden space-y-3">
            {rows.map((row) => (
              <div key={row.id} className="card p-4 dark:bg-gray-800 dark:border-gray-700">
                <div className="font-semibold text-gray-900 dark:text-white">{row.name}</div>
                <div className="text-xs text-gray-500">{row.email}</div>
                <div className="mt-2 text-sm text-gray-700 dark:text-gray-200">{row.job_title || '—'}</div>
                <div className="mt-2 text-xs text-gray-400">{formatAppStatus(row.status)}</div>
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => setSelectedId(row.id)} className="btn-primary flex-1 !py-2 text-sm">
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(row.id)}
                    className="rounded-lg border border-red-200 px-3 text-red-600 hover:bg-red-50"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button type="button" disabled={!pagination.hasPrev} onClick={() => setPage(page - 1)} className="btn-outline text-sm !py-1.5 !px-3 disabled:opacity-40">
            Prev
          </button>
          <span className="py-2 text-sm text-gray-500">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button type="button" disabled={!pagination.hasNext} onClick={() => setPage(page + 1)} className="btn-outline text-sm !py-1.5 !px-3 disabled:opacity-40">
            Next
          </button>
        </div>
      )}

      <Modal
        open={!!selectedId}
        onClose={() => { setSelectedId(null); window.history.replaceState({}, '', window.location.pathname); }}
        title="Application details"
        subtitle={detail?.application_number || (selectedId ? `Application #${selectedId}` : '')}
        size="lg"
      >
        {detailLoading && !detail ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-700" />
            ))}
          </div>
        ) : detail ? (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">{detail.name}</h3>
                <p className="text-sm text-gray-500">{detail.job_title || 'Role not linked'}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  className="input-field !w-auto !py-1.5 text-sm"
                  value={detail.status || 'applied'}
                  disabled={statusUpdating}
                  onChange={(e) => updateStatus(e.target.value)}
                >
                  {APPLICATION_STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {formatAppStatus(s)}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setDeleteId(selectedId)}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  <FaTrash /> Delete
                </button>
              </div>
            </div>

            <div className="grid gap-4 rounded-xl border border-gray-100 bg-gray-50/70 p-4 sm:grid-cols-2 dark:border-gray-700 dark:bg-gray-900/40">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Email</div>
                <a href={`mailto:${detail.email}`} className="mt-1 block text-sm text-primary-700 hover:underline">{detail.email}</a>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Phone</div>
                <div className="mt-1 text-sm text-gray-800 dark:text-gray-100">{detail.phone || '—'}</div>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">LinkedIn</div>
                {detail.linkedin_url ? (
                  <a href={detail.linkedin_url} target="_blank" rel="noreferrer" className="mt-1 block break-all text-sm text-primary-700 hover:underline">
                    {detail.linkedin_url}
                  </a>
                ) : (
                  <div className="mt-1 text-sm text-gray-400">—</div>
                )}
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Portfolio</div>
                {detail.portfolio_url ? (
                  <a href={detail.portfolio_url} target="_blank" rel="noreferrer" className="mt-1 block break-all text-sm text-primary-700 hover:underline">
                    {detail.portfolio_url}
                  </a>
                ) : (
                  <div className="mt-1 text-sm text-gray-400">—</div>
                )}
              </div>
              <div className="sm:col-span-2">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Resume</div>
                {detail.resume_url ? (
                  <a
                    href={resolveMediaUrl(detail.resume_url)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex text-sm font-semibold text-primary-700 hover:underline"
                  >
                    Open resume
                  </a>
                ) : (
                  <div className="mt-1 text-sm text-gray-400">No resume on file</div>
                )}
              </div>
            </div>

            {detail.cover_letter && (
              <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-4 dark:border-gray-700 dark:bg-gray-900/40">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Cover letter</div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-gray-800 dark:text-gray-100">
                  {detail.cover_letter}
                </p>
              </div>
            )}
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-gray-400">Application details unavailable.</p>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        loading={deleteMutation.isPending}
        title="Delete application"
        message="Delete this job application permanently? This cannot be undone."
      />
    </div>
  );
}

const ENQUIRY_STATUS_OPTIONS = [
  'new',
  'open',
  'in_progress',
  'waiting_for_customer',
  'resolved',
  'closed',
  'archived',
];

const QUOTATION_STATUS_OPTIONS = [
  'submitted',
  'under_review',
  'need_more_information',
  'quotation_prepared',
  'quotation_sent',
  'negotiation',
  'approved',
  'rejected',
  'closed',
];

const formatLeadStatus = (value) =>
  String(value || '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

export function AdminEnquiries() {
  const queryClient = useQueryClient();
  const location = useLocation();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedId, setSelectedId] = useState(location.state?.selectedId || null);
  const [deleteId, setDeleteId] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const api = adminApi.crud('enquiries');

  const { data, isLoading } = useQuery({
    queryKey: ['enquiries', page, search, statusFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 10,
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      }),
  });

  const { data: detailRes, isLoading: detailLoading } = useQuery({
    queryKey: ['enquiry-detail', selectedId],
    queryFn: () => adminApi.getEnquiry(selectedId),
    enabled: !!selectedId,
  });

  const detail = detailRes?.data || null;
  const rows = data?.data || [];
  const pagination = data?.pagination;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['enquiries'] });
    if (selectedId) queryClient.invalidateQueries({ queryKey: ['enquiry-detail', selectedId] });
  };

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      toast.success('Enquiry deleted');
      if (selectedId === deleteId) setSelectedId(null);
      setDeleteId(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to delete enquiry');
    },
  });

  const updateStatus = async (status) => {
    if (!selectedId) return;
    try {
      setStatusUpdating(true);
      await adminApi.updateEnquiryStatus(selectedId, status);
      toast.success('Status updated');
      invalidate();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update status');
    } finally {
      setStatusUpdating(false);
    }
  };

  return (
    <div>
      <div className="mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Enquiries</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Messages submitted from the Contact Us form.
        </p>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="relative flex-1 min-w-0 sm:min-w-[220px] sm:max-w-sm">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search name, company, email, subject…"
            className="input-field !pl-9"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="input-field w-full sm:w-auto sm:max-w-[220px]"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">All statuses</option>
          {ENQUIRY_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{formatLeadStatus(s)}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="card p-12 text-center text-gray-400 dark:bg-gray-800">No enquiries found</div>
      ) : (
        <div className="card overflow-hidden dark:bg-gray-800 dark:border-gray-700">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Full name</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Company name</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Email / Phone</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Subject</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Received</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Status</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const company =
                    row.company_name || row.companyName || row.business_name || '';
                  const status = row.status || 'new';
                  return (
                    <tr
                      key={row.id}
                      className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/40"
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {row.name || '—'}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-200">
                        {company || <span className="text-gray-400">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-gray-700 dark:text-gray-200">{row.email || '—'}</div>
                        {row.phone ? (
                          <div className="text-xs text-gray-500">{row.phone}</div>
                        ) : null}
                      </td>
                      <td className="max-w-[220px] px-4 py-3 text-gray-700 dark:text-gray-200">
                        <span className="line-clamp-2">{row.subject || '—'}</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                        {row.created_at
                          ? new Date(row.created_at).toLocaleDateString(undefined, {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })
                          : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            ENQUIRY_STATUS_STYLES[status] || ENQUIRY_STATUS_STYLES.new
                          }`}
                        >
                          {formatEnquiryLabel(status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedId(row.id)}
                          className="mr-1 inline-flex items-center gap-1 rounded border border-primary-200 px-2 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-50"
                        >
                          <FaEye /> View
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(row.id)}
                          className="inline-flex items-center gap-1 rounded border border-red-200 px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <FaTrash /> Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button type="button" disabled={!pagination.hasPrev} onClick={() => setPage(page - 1)} className="btn-outline text-sm !py-1.5 !px-3 disabled:opacity-40">Prev</button>
          <span className="py-2 text-sm text-gray-500">Page {pagination.page} of {pagination.totalPages}</span>
          <button type="button" disabled={!pagination.hasNext} onClick={() => setPage(page + 1)} className="btn-outline text-sm !py-1.5 !px-3 disabled:opacity-40">Next</button>
        </div>
      )}

      <Modal
        open={!!selectedId}
        onClose={() => { setSelectedId(null); window.history.replaceState({}, '', window.location.pathname); }}
        title="Enquiry details"
        subtitle={detail?.name || (selectedId ? `Enquiry #${selectedId}` : '')}
        size="lg"
      >
        <EnquiryDetailPanel
          enquiry={detail}
          loading={detailLoading && !detail}
          statusUpdating={statusUpdating}
          statusOptions={ENQUIRY_STATUS_OPTIONS}
          onStatusChange={updateStatus}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        loading={deleteMutation.isPending}
        title="Delete enquiry"
        message="Delete this enquiry permanently? This cannot be undone."
      />
    </div>
  );
}

export function AdminQuotations() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const api = adminApi.crud('quotation-requests');

  const { data, isLoading } = useQuery({
    queryKey: ['quotation-requests', page, search, statusFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 10,
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      }),
  });

  const { data: detailRes, isLoading: detailLoading } = useQuery({
    queryKey: ['quotation-detail', selectedId],
    queryFn: () => adminApi.getQuotation(selectedId),
    enabled: !!selectedId,
  });

  const detail = detailRes?.data || null;
  const rows = data?.data || [];
  const pagination = data?.pagination;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['quotation-requests'] });
    if (selectedId) queryClient.invalidateQueries({ queryKey: ['quotation-detail', selectedId] });
  };

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      toast.success('Quotation request deleted');
      if (selectedId === deleteId) setSelectedId(null);
      setDeleteId(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to delete quotation request');
    },
  });

  const updateStatus = async (status) => {
    if (!selectedId) return;
    try {
      setStatusUpdating(true);
      await adminApi.updateQuotationStatus(selectedId, status);
      toast.success('Status updated');
      invalidate();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update status');
    } finally {
      setStatusUpdating(false);
    }
  };

  return (
    <div>
      <div className="mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Quotation Requests</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Requests submitted from the home page Request Quote form.
        </p>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="relative flex-1 min-w-0 sm:min-w-[220px] sm:max-w-sm">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search name, email, project…"
            className="input-field !pl-9"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="input-field w-full sm:w-auto sm:max-w-[220px]"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">All statuses</option>
          {QUOTATION_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{formatLeadStatus(s)}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="card p-12 text-center text-gray-400 dark:bg-gray-800">No quotation requests found</div>
      ) : (
        <div className="card overflow-hidden dark:bg-gray-800 dark:border-gray-700">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Client</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Project</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Received</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Status</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/40">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900 dark:text-white">{row.name}</div>
                      <div className="text-xs text-gray-500">{row.email}</div>
                      {row.company_name && <div className="text-xs text-gray-400">{row.company_name}</div>}
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{row.project_title || '—'}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {row.created_at ? new Date(row.created_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {formatLeadStatus(row.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button type="button" onClick={() => setSelectedId(row.id)} className="mr-1 inline-flex items-center gap-1 rounded border border-primary-200 px-2 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-50">
                        <FaEye /> View
                      </button>
                      <button type="button" onClick={() => setDeleteId(row.id)} className="inline-flex items-center gap-1 rounded border border-red-200 px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50">
                        <FaTrash /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button type="button" disabled={!pagination.hasPrev} onClick={() => setPage(page - 1)} className="btn-outline text-sm !py-1.5 !px-3 disabled:opacity-40">Prev</button>
          <span className="py-2 text-sm text-gray-500">Page {pagination.page} of {pagination.totalPages}</span>
          <button type="button" disabled={!pagination.hasNext} onClick={() => setPage(page + 1)} className="btn-outline text-sm !py-1.5 !px-3 disabled:opacity-40">Next</button>
        </div>
      )}

      <Modal
        open={!!selectedId}
        onClose={() => setSelectedId(null)}
        title="Quotation request details"
        subtitle={detail?.quotation_number || (selectedId ? `Quote #${selectedId}` : '')}
        size="lg"
      >
        {detailLoading && !detail ? (
          <div className="h-32 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-700" />
        ) : detail ? (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">{detail.name}</h3>
                <p className="text-sm text-gray-500">{detail.project_title || 'Quotation request'}</p>
              </div>
              <select
                className="input-field !w-auto !py-1.5 text-sm"
                value={detail.status || 'submitted'}
                disabled={statusUpdating}
                onChange={(e) => updateStatus(e.target.value)}
              >
                {QUOTATION_STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{formatLeadStatus(s)}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-4 rounded-xl border border-gray-100 bg-gray-50/70 p-4 sm:grid-cols-2 dark:border-gray-700 dark:bg-gray-900/40">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Email</div>
                <a href={`mailto:${detail.email}`} className="mt-1 block text-sm text-primary-700 hover:underline">{detail.email}</a>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Phone</div>
                <div className="mt-1 text-sm">{detail.phone || '—'}</div>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Company</div>
                <div className="mt-1 text-sm">{detail.company_name || '—'}</div>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Budget / Timeline</div>
                <div className="mt-1 text-sm">
                  {[detail.budget != null ? `${detail.budget} ${detail.currency || ''}`.trim() : null, detail.timeline]
                    .filter(Boolean)
                    .join(' · ') || '—'}
                </div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Requirements</div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-gray-800 dark:text-gray-100">
                  {detail.project_description || '—'}
                </p>
              </div>
              {detail.srs_document && (
                <div className="sm:col-span-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">SRS document</div>
                  <a href={resolveMediaUrl(detail.srs_document)} target="_blank" rel="noreferrer" className="mt-1 inline-flex text-sm font-semibold text-primary-700 hover:underline">
                    Open attachment
                  </a>
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-gray-400">Quotation details unavailable.</p>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        loading={deleteMutation.isPending}
        title="Delete quotation request"
        message="Delete this quotation request permanently? This cannot be undone."
      />
    </div>
  );
}

export function AdminConsultations() {
  const queryClient = useQueryClient();
  const location = useLocation();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [syncingId, setSyncingId] = useState(null);
  const [selectedId, setSelectedId] = useState(location.state?.selectedId || null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const api = adminApi.crud('consultations');

  const { data, isLoading } = useQuery({
    queryKey: ['consultations', page, search, statusFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 10,
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      }),
  });

  const {
    data: detailRes,
    isLoading: detailLoading,
  } = useQuery({
    queryKey: ['consultation-detail', selectedId],
    queryFn: () => adminApi.getConsultation(selectedId),
    enabled: !!selectedId,
  });

  const detail = detailRes?.data || null;
  const rows = data?.data || [];
  const pagination = data?.pagination;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['consultations'] });
    if (selectedId) {
      queryClient.invalidateQueries({ queryKey: ['consultation-detail', selectedId] });
    }
  };

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      toast.success('Consultation deleted');
      if (selectedId === deleteId) setSelectedId(null);
      setDeleteId(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to delete consultation'
      );
    },
  });

  const syncCalendar = async (id) => {
    try {
      setSyncingId(id);
      await adminApi.syncConsultationCalendar(id);
      toast.success('Synced to Google Calendar');
      invalidate();
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Calendar sync failed. Booking was kept.'
      );
      invalidate();
    } finally {
      setSyncingId(null);
    }
  };

  const updateStatus = async (status) => {
    if (!selectedId) return;
    try {
      setStatusUpdating(true);
      await adminApi.updateConsultationStatus(selectedId, status);
      toast.success('Status updated');
      invalidate();
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to update status'
      );
    } finally {
      setStatusUpdating(false);
    }
  };

  const statusBadge = (status) => (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        CONSULTATION_STATUS_STYLES[status] || CONSULTATION_STATUS_STYLES.pending
      }`}
    >
      {formatConsultationLabel(status || 'pending')}
    </span>
  );

  const calendarBadge = (row) => {
    const status =
      row.calendar_sync_status || (row.google_calendar_event_id ? 'synced' : 'pending');
    return (
      <span
        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
          CONSULTATION_CALENDAR_STYLES[status] || CONSULTATION_CALENDAR_STYLES.pending
        }`}
      >
        {formatConsultationLabel(status)}
      </span>
    );
  };

  return (
    <div>
      <div className="mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
          Consultation Management
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Review booking requests, assignment, schedule, and calendar sync status.
        </p>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="relative flex-1 min-w-0 sm:min-w-[220px] sm:max-w-sm">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search booking, name, email, country…"
            className="input-field !pl-9"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          className="input-field w-full sm:w-auto sm:max-w-[200px]"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {['pending', 'assigned', 'confirmed', 'rescheduled', 'completed', 'cancelled', 'no_show'].map(
            (s) => (
              <option key={s} value={s}>
                {formatConsultationLabel(s)}
              </option>
            )
          )}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="card p-12 text-center text-gray-400 dark:bg-gray-800">
          No consultation bookings found
        </div>
      ) : (
        <>
          <div className="hidden md:block card overflow-hidden dark:bg-gray-800 dark:border-gray-700">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Booking</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Client</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Country</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Schedule</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Status</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Calendar</th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/40"
                    >
                      <td className="px-4 py-3">
                        <div className="font-mono text-xs font-semibold text-primary-700">
                          {row.booking_number || `#${row.id}`}
                        </div>
                        <div className="mt-0.5 text-xs text-gray-400">
                          {row.created_at
                            ? new Date(row.created_at).toLocaleDateString()
                            : '—'}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900 dark:text-white">{row.name}</div>
                        <div className="text-xs text-gray-500">{row.email}</div>
                        {row.phone && <div className="text-xs text-gray-400">{row.phone}</div>}
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-200">
                        {row.country_name || '—'}
                        {row.manager_name && (
                          <div className="text-xs text-gray-400">{row.manager_name}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-200">
                        <div>{row.preferredDate || '—'}</div>
                        <div className="text-xs text-gray-400">
                          {row.preferredTime || ''}
                          {row.customerTimezone ? ` · ${row.customerTimezone}` : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3">{statusBadge(row.status)}</td>
                      <td className="px-4 py-3">{calendarBadge(row)}</td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedId(row.id)}
                          className="mr-1 inline-flex items-center gap-1 rounded border border-primary-200 px-2 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-50"
                        >
                          <FaEye /> View
                        </button>
                        {(row.calendar_sync_status || 'pending') !== 'synced' &&
                          !row.google_calendar_event_id && (
                            <button
                              type="button"
                              onClick={() => syncCalendar(row.id)}
                              disabled={syncingId === row.id}
                              className="mr-1 inline-flex items-center gap-1 rounded border border-amber-300 px-2 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-50 disabled:opacity-50"
                            >
                              <FaSync className={syncingId === row.id ? 'animate-spin' : ''} />
                              {syncingId === row.id ? 'Syncing…' : 'Sync'}
                            </button>
                          )}
                        <button
                          type="button"
                          onClick={() => setDeleteId(row.id)}
                          className="inline-flex items-center gap-1 rounded border border-red-200 px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                          title="Delete consultation"
                        >
                          <FaTrash /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="md:hidden space-y-3">
            {rows.map((row) => (
              <div key={row.id} className="card p-4 dark:bg-gray-800 dark:border-gray-700">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-mono text-xs font-semibold text-primary-700">
                      {row.booking_number || `#${row.id}`}
                    </div>
                    <div className="mt-1 font-semibold text-gray-900 dark:text-white">{row.name}</div>
                    <div className="text-xs text-gray-500">{row.email}</div>
                  </div>
                  {statusBadge(row.status)}
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-gray-600 dark:text-gray-300">
                  <div>
                    <span className="text-gray-400">Country</span>
                    <div>{row.country_name || '—'}</div>
                  </div>
                  <div>
                    <span className="text-gray-400">Schedule</span>
                    <div>
                      {row.preferredDate || '—'} {row.preferredTime || ''}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-400">Calendar</span>
                    <div className="mt-0.5">{calendarBadge(row)}</div>
                  </div>
                  <div>
                    <span className="text-gray-400">Consultant</span>
                    <div>{row.manager_name || '—'}</div>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedId(row.id)}
                    className="btn-primary flex-1 !py-2 text-sm"
                  >
                    View details
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(row.id)}
                    className="rounded-lg border border-red-200 px-3 text-red-600 hover:bg-red-50"
                    title="Delete"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={!pagination.hasPrev}
            onClick={() => setPage(page - 1)}
            className="btn-outline text-sm !py-1.5 !px-3 disabled:opacity-40"
          >
            Prev
          </button>
          <span className="py-2 text-sm text-gray-500 dark:text-gray-400">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={!pagination.hasNext}
            onClick={() => setPage(page + 1)}
            className="btn-outline text-sm !py-1.5 !px-3 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      <Modal
        open={!!selectedId}
        onClose={() => { setSelectedId(null); window.history.replaceState({}, '', window.location.pathname); }}
        title="Consultation details"
        subtitle={detail?.booking_number || (selectedId ? `Booking #${selectedId}` : '')}
        size="lg"
      >
        <ConsultationDetailPanel
          booking={detail}
          loading={detailLoading && !detail}
          syncing={syncingId === selectedId}
          statusUpdating={statusUpdating}
          onSyncCalendar={() => syncCalendar(selectedId)}
          onStatusChange={updateStatus}
          onDelete={() => setDeleteId(selectedId)}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        loading={deleteMutation.isPending}
        title="Delete consultation"
        message="Delete this consultation booking permanently? This cannot be undone."
      />
    </div>
  );
}

export function AdminConsultants() {
  return (
    <DataTable
      endpoint="consultants"
      title="Consultants"
      searchable
      statusField="status"
      columns={[
        { key: 'manager_name', label: 'Name' },
        { key: 'country_name', label: 'Country' },
        { key: 'email', label: 'Email' },
        { key: 'designation', label: 'Designation' },
        { key: 'status', label: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'countryName', label: 'Country' },
        { name: 'managerName', label: 'Consultant Name' },
        { name: 'designation', label: 'Designation' },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'phone', label: 'Phone' },
        { name: 'whatsappNumber', label: 'WhatsApp Number' },
        { name: 'googleCalendarEmail', label: 'Google Calendar Email', type: 'email' },
        {
          name: 'isActive',
          label: 'Status',
          type: 'select',
          defaultValue: 'true',
          options: [
            { value: 'true', label: 'Active' },
            { value: 'false', label: 'Inactive' },
          ],
        },
      ]}
    />
  );
}

export function AdminSettings() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['admin-settings'], queryFn: adminApi.getSettings });
  const [form, setForm] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [homeBannerFile, setHomeBannerFile] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [companyProfileFile, setCompanyProfileFile] = useState(null);

  useEffect(() => {
    if (!data?.data) return;
    const next = { ...data.data };
    if (next.phone) next.phone = sanitizeSriLankaMobileInput(next.phone);
    if (next.whatsapp) next.whatsapp = sanitizeSriLankaMobileInput(next.whatsapp);
    setForm(next);
    setFieldErrors({});
  }, [data]);

  const invalidateSettings = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
    queryClient.invalidateQueries({ queryKey: ['public-settings'] });
    queryClient.invalidateQueries({ queryKey: ['contact-settings'] });
  };

  const mutation = useMutation({
    mutationFn: adminApi.updateSettings,
    onSuccess: () => {
      toast.success('Settings saved — website updated');
      invalidateSettings();
    },
    onError: (err) => {
      const apiFieldMap = Object.fromEntries(
        SETTINGS_UI_MAP.map((f) => [f.apiKey, f.uiKey])
      );
      const mapped = mapApiFieldErrors(err, apiFieldMap);
      if (Object.keys(mapped).length) {
        setFieldErrors(mapped);
      }
      toast.error(getApiErrorMessage(err, 'Failed to save settings'));
    },
  });

  const logoMutation = useMutation({
    mutationFn: (fd) => adminApi.updateLogo(fd),
    onSuccess: (res) => {
      const raw = res?.data?.settings || res?.settings || res?.data || {};
      const mapped = settingsFromApi(raw);
      if (mapped.company_logo) {
        setForm((prev) => ({ ...(prev || {}), company_logo: mapped.company_logo }));
      }
      toast.success('Company logo updated');
      invalidateSettings();
      setLogoFile(null);
    },
    onError: () => toast.error('Failed to update logo'),
  });

  const homeBannerMutation = useMutation({
    mutationFn: (fd) => adminApi.updateHomeBanner(fd),
    onSuccess: (res) => {
      const raw = res?.data?.settings || res?.settings || res?.data || {};
      const mapped = settingsFromApi(raw);
      if (mapped.home_banner) {
        setForm((prev) => ({ ...(prev || {}), home_banner: mapped.home_banner }));
      }
      toast.success('Home page banner updated');
      invalidateSettings();
      setHomeBannerFile(null);
    },
    onError: () => toast.error('Failed to update banner'),
  });

  const companyProfileMutation = useMutation({
    mutationFn: (fd) => adminApi.updateCompanyProfile(fd),
    onSuccess: (res) => {
      const raw = res?.data?.settings || res?.settings || res?.data || {};
      const mapped = settingsFromApi(raw);
      if (mapped.company_profile) {
        setForm((prev) => ({ ...(prev || {}), company_profile: mapped.company_profile }));
      }
      toast.success('Company profile updated');
      invalidateSettings();
      setCompanyProfileFile(null);
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update company profile'));
    },
  });

  const setField = (key, value) => {
    setForm((prev) => ({ ...(prev || {}), [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validateSriLankaField = (key, value) => {
    if (value && !isValidSriLankaMobile(value)) {
      return SRI_LANKA_MOBILE_HELP;
    }
    return '';
  };

  const validateEmailField = (value) => {
    if (value && !isValidEmail(value)) {
      return EMAIL_HELP;
    }
    return '';
  };

  const validateForm = () => {
    const errors = {};
    const phoneError = validateSriLankaField('phone', form?.phone);
    const whatsappError = validateSriLankaField('whatsapp', form?.whatsapp);
    const emailError = validateEmailField(form?.email);
    const supportEmailError = validateEmailField(form?.support_email);
    if (phoneError) errors.phone = phoneError;
    if (whatsappError) errors.whatsapp = whatsappError;
    if (emailError) errors.email = emailError;
    if (supportEmailError) errors.support_email = supportEmailError;
    return errors;
  };

  const getInputValue = (field, value) => {
    if (field.validate === 'sriLankaMobile') {
      return sanitizeSriLankaMobileInput(value);
    }
    return value;
  };

  const handleBlur = (field) => {
    let error = '';
    if (field.validate === 'sriLankaMobile') {
      error = validateSriLankaField(field.uiKey, form?.[field.uiKey]);
    } else if (field.validate === 'email') {
      error = validateEmailField(form?.[field.uiKey]);
    } else {
      return;
    }
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (error) next[field.uiKey] = error;
      else delete next[field.uiKey];
      return next;
    });
  };

  const handleSave = () => {
    if (!form) return;
    const errors = validateForm();
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      toast.error(Object.values(errors)[0]);
      return;
    }
    setFieldErrors({});
    const {
      company_logo: _logo,
      home_banner: _banner,
      company_profile: _profile,
      ...payload
    } = form;
    mutation.mutate(payload);
  };

  if (isLoading || !form) {
    return <div className="card p-8 text-center text-gray-400">Loading settings…</div>;
  }

  const sections = [
    { id: 'company', title: 'Company' },
    { id: 'contact', title: 'Contact' },
    { id: 'location', title: 'Location' },
    { id: 'social', title: 'Social media' },
  ];

  const fieldsFor = (section) =>
    SETTINGS_UI_MAP.filter((f) => f.section === section);

  return (
    <div>
      <div className="mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold dark:text-white">Website Settings</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          These values power the public website — logo, home banner, footer, contact page, and hero copy.
          Manage Privacy Policy and Terms under Legal Pages.
        </p>
      </div>

      <div className="card p-4 sm:p-6 max-w-4xl space-y-8">
        {sections.map((section) => {
          const fields = fieldsFor(section.id);
          if (!fields.length) return null;
          return (
            <div key={section.id}>
              <h2 className="mb-3 border-b border-gray-100 pb-2 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:border-gray-700 dark:text-gray-400">
                {section.title}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {fields.map((f) => (
                  <div key={f.uiKey} className={f.wide ? 'sm:col-span-2' : ''}>
                    <label className="label dark:text-gray-300">{f.label}</label>
                    {f.multiline ? (
                      <textarea
                        className="input-field"
                        rows={3}
                        value={form[f.uiKey] || ''}
                        onChange={(e) => setField(f.uiKey, e.target.value)}
                      />
                    ) : (
                      <input
                        className={`input-field${fieldErrors[f.uiKey] ? ' border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`}
                        type={
                          f.validate === 'sriLankaMobile'
                            ? 'tel'
                            : f.validate === 'email'
                              ? 'email'
                              : 'text'
                        }
                        inputMode={f.validate === 'sriLankaMobile' ? 'tel' : undefined}
                        autoComplete={
                          f.validate === 'sriLankaMobile'
                            ? 'tel'
                            : f.validate === 'email'
                              ? 'email'
                              : undefined
                        }
                        maxLength={f.validate === 'sriLankaMobile' ? 12 : undefined}
                        value={form[f.uiKey] || ''}
                        placeholder={f.placeholder || ''}
                        onChange={(e) => setField(f.uiKey, getInputValue(f, e.target.value))}
                        onBlur={() => handleBlur(f)}
                      />
                    )}
                    {fieldErrors[f.uiKey] && (
                      <p className="mt-1 text-xs text-red-500">{fieldErrors[f.uiKey]}</p>
                    )}
                    {f.help && !fieldErrors[f.uiKey] && (
                      <p className="mt-1 text-xs text-gray-400">
                        {f.help}
                        {f.maxWords
                          ? ` (${countWords(form[f.uiKey] || '')}/${f.maxWords} words)`
                          : ''}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        <div>
          <h2 className="mb-3 border-b border-gray-100 pb-2 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:border-gray-700 dark:text-gray-400">
            Media
          </h2>
          <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-6">
              <div className="min-w-0 flex-1">
                <label className="label dark:text-gray-300">Company Logo</label>
                <input
                  type="file"
                  accept="image/*"
                  className="input-field w-full"
                  onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                />
                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (!logoFile) return;
                      const fd = new FormData();
                      fd.append('file', logoFile);
                      logoMutation.mutate(fd);
                    }}
                    disabled={!logoFile || logoMutation.isPending}
                    className="btn-primary flex-1 cursor-pointer disabled:opacity-50"
                  >
                    {logoMutation.isPending ? 'Uploading…' : 'Upload Logo'}
                  </button>
                </div>
              </div>
              <div className="w-full md:w-40">
                {form.company_logo ? (
                  <img
                    src={resolveMediaUrl(form.company_logo)}
                    alt="Company logo preview"
                    className="h-24 w-full rounded-xl border border-gray-100 bg-white object-contain p-2 dark:border-gray-700"
                  />
                ) : (
                  <div className="flex h-24 w-full items-center justify-center rounded-xl border border-dashed border-gray-200 text-xs text-gray-400 dark:border-gray-700">
                    No logo uploaded
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-4 border-t border-gray-100 pt-4 dark:border-gray-700 md:flex-row md:items-center md:gap-6">
              <div className="min-w-0 flex-1">
                <label className="label dark:text-gray-300">Home Page Banner</label>
                <input
                  type="file"
                  accept="image/*"
                  className="input-field w-full"
                  onChange={(e) => setHomeBannerFile(e.target.files?.[0] || null)}
                />
                <p className="mt-1 text-xs text-gray-500">Recommended: wide landscape banner (e.g. 1600×600).</p>
                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (!homeBannerFile) return;
                      const fd = new FormData();
                      fd.append('file', homeBannerFile);
                      homeBannerMutation.mutate(fd);
                    }}
                    disabled={!homeBannerFile || homeBannerMutation.isPending}
                    className="btn-primary flex-1 cursor-pointer disabled:opacity-50"
                  >
                    {homeBannerMutation.isPending ? 'Uploading…' : 'Upload Banner'}
                  </button>
                </div>
              </div>
              <div className="w-full md:w-64">
                {form.home_banner ? (
                  <img
                    src={resolveMediaUrl(form.home_banner)}
                    alt="Home page banner preview"
                    className="h-32 w-full rounded-xl border border-gray-100 object-cover dark:border-gray-700 md:h-40"
                  />
                ) : (
                  <div className="flex h-32 w-full items-center justify-center rounded-xl border border-dashed border-gray-200 text-xs text-gray-400 dark:border-gray-700 md:h-40">
                    No banner uploaded
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-4 border-t border-gray-100 pt-4 dark:border-gray-700 md:flex-row md:items-center md:gap-6">
              <div className="min-w-0 flex-1">
                <label className="label dark:text-gray-300">Company Profile (Contact Us)</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="input-field w-full"
                  onChange={(e) => setCompanyProfileFile(e.target.files?.[0] || null)}
                />
                <p className="mt-1 text-xs text-gray-500">
                  PDF or Word document shown on the Contact Us “Download Company Profile” button.
                </p>
                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (!companyProfileFile) return;
                      const fd = new FormData();
                      fd.append('file', companyProfileFile);
                      companyProfileMutation.mutate(fd);
                    }}
                    disabled={!companyProfileFile || companyProfileMutation.isPending}
                    className="btn-primary flex-1 cursor-pointer disabled:opacity-50"
                  >
                    {companyProfileMutation.isPending ? 'Uploading…' : 'Upload Company Profile'}
                  </button>
                </div>
              </div>
              <div className="w-full md:w-64">
                {form.company_profile ? (
                  <div className="flex h-32 flex-col items-center justify-center gap-2 rounded-xl border border-gray-100 bg-slate-50 px-3 text-center dark:border-gray-700 dark:bg-gray-900/40 md:h-40">
                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-200">Profile on file</p>
                    <a
                      href={resolveMediaUrl(form.company_profile)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-primary-700 hover:underline dark:text-blue-300"
                    >
                      View / download
                    </a>
                  </div>
                ) : (
                  <div className="flex h-32 w-full items-center justify-center rounded-xl border border-dashed border-gray-200 text-xs text-gray-400 dark:border-gray-700 md:h-40">
                    No profile uploaded
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={mutation.isPending}
            className="btn-primary w-full cursor-pointer sm:w-auto disabled:opacity-50"
          >
            {mutation.isPending ? 'Saving…' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
}

