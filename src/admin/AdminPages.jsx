import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../api/services';
import toast from 'react-hot-toast';
import { DataTable } from './components/DataTable';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaStar, FaRegStar, FaSync } from 'react-icons/fa';
import Modal from './components/Modal';
import ConfirmDialog from './components/ConfirmDialog';

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

export function AdminServices() {
  return (
    <DataTable
      endpoint="services"
      title="Services"
      filters={[{ name: 'status', label: 'All Status', options: statusOptions }]}
      columns={[
        { key: 'image', label: 'Image', type: 'image' },
        { key: 'title', label: 'Title' },
        { key: 'slug', label: 'Slug' },
        { key: 'status', label: 'Status', type: 'status' },
        { key: 'display_order', label: 'Order' },
      ]}
      formFields={[
        { name: 'title', label: 'Title' },
        { name: 'short_description', label: 'Short Description', type: 'textarea' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'icon', label: 'Icon (FaCode)' },
        { name: 'image', label: 'Image URL' },
        { name: 'is_featured', label: 'Featured', type: 'checkbox' },
        { name: 'status', label: 'Status', type: 'select', options: statusOptions },
        { name: 'display_order', label: 'Display Order', type: 'number' },
      ]}
    />
  );
}

export function AdminProducts() {
  return (
    <DataTable
      endpoint="products"
      title="Products"
      filters={[{ name: 'status', label: 'All Status', options: statusOptions }]}
      columns={[
        { key: 'logo', label: 'Logo', type: 'image' },
        { key: 'name', label: 'Name' },
        { key: 'slug', label: 'Slug' },
        { key: 'status', label: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'name', label: 'Name' },
        { name: 'short_description', label: 'Short Description', type: 'textarea' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'logo', label: 'Logo URL' },
        { name: 'demo_link', label: 'Demo Link' },
        { name: 'is_featured', label: 'Featured', type: 'checkbox' },
        { name: 'status', label: 'Status', type: 'select', options: statusOptions },
        { name: 'display_order', label: 'Order', type: 'number' },
      ]}
    />
  );
}

export function AdminPortfolio() {
  return (
    <DataTable
      endpoint="portfolio"
      title="Portfolio"
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'technology', label: 'Technology' },
        { key: 'status', label: 'Status' },
      ]}
      formFields={[
        { name: 'title', label: 'Title' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'thumbnail', label: 'Thumbnail URL' },
        { name: 'technology', label: 'Technology' },
        { name: 'client_name', label: 'Client' },
        { name: 'project_url', label: 'Project URL' },
        { name: 'category_id', label: 'Category ID', type: 'number' },
        { name: 'is_featured', label: 'Featured', type: 'checkbox' },
        { name: 'status', label: 'Status', type: 'select', options: statusOptions },
        { name: 'display_order', label: 'Order', type: 'number' },
      ]}
    />
  );
}

export function AdminCaseStudies() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filterIndustry, setFilterIndustry] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [activeTab, setActiveTab] = useState('general');

  // Form state
  const [form, setForm] = useState({});

  // Dynamic business metrics state helper
  const [metrics, setMetrics] = useState([
    { value: '', label: '' },
    { value: '', label: '' },
    { value: '', label: '' }
  ]);

  const queryClient = useQueryClient();
  const api = adminApi.crud('case-studies');

  const { data, isLoading } = useQuery({
    queryKey: ['case-studies', page, search, filterIndustry, filterStatus],
    queryFn: () => api.getAll({ page, limit: 10, search, industry: filterIndustry, status: filterStatus }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['case-studies'] });
    queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
  };

  const createMutation = useMutation({
    mutationFn: (payload) => api.create(payload),
    onSuccess: () => { invalidate(); toast.success('Created successfully'); closeForm(); },
    onError: () => toast.error('Failed to create'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data: payload }) => api.update(id, payload),
    onSuccess: () => { invalidate(); toast.success('Updated successfully'); closeForm(); },
    onError: () => toast.error('Failed to update'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => { invalidate(); toast.success('Deleted successfully'); setDeleteId(null); },
    onError: () => toast.error('Failed to delete'),
  });

  const handleResetSeed = () => {
    if (window.confirm('Are you sure you want to reset the mock database? This will restore original seed data.')) {
      import('../services/mockClient').then((m) => {
        m.resetMockDb();
        invalidate();
        toast.success('Database reset successfully!');
      });
    }
  };

  const openCreate = () => {
    setEditItem(null);
    setForm({
      title: '', slug: '', project_name: '', status: 'draft', is_featured: 0,
      industry: '', service: '', country: '', duration: '', completion_date: '',
      team_size: '', challenge: '', solution: '', outcome: '', process: '',
      challenges_list: '', solutions_list: '', key_features: '', before_list: '', after_list: '',
      architecture: '', gallery_images: '', hero_image: '', thumbnail: '',
      client_logo: '', client_name: '', client_position: '', client_review: '',
      project_url: '', github_url: '', video_url: '', seo_title: '', meta_description: '', seo_keywords: '', og_image: '',
      display_order: 10
    });
    setMetrics([
      { value: '', label: '' },
      { value: '', label: '' },
      { value: '', label: '' }
    ]);
    setActiveTab('general');
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({ ...item });
    
    // Parse business metrics JSON if present
    let parsedMetrics = [
      { value: '', label: '' },
      { value: '', label: '' },
      { value: '', label: '' }
    ];
    if (item.business_metrics) {
      try {
        const mList = typeof item.business_metrics === 'string' ? JSON.parse(item.business_metrics) : item.business_metrics;
        mList.forEach((m, idx) => {
          if (idx < 3) parsedMetrics[idx] = { value: m.value || '', label: m.label || '' };
        });
      } catch (e) {
        console.error('Error parsing metrics JSON', e);
      }
    }
    setMetrics(parsedMetrics);
    setActiveTab('general');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditItem(null);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    
    // Serialize business metrics
    const filteredMetrics = metrics.filter(m => m.value || m.label);
    const serializedMetrics = JSON.stringify(filteredMetrics);
    
    const payload = {
      ...form,
      business_metrics: serializedMetrics,
      slug: form.slug || form.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    };

    if (editItem) {
      updateMutation.mutate({ id: editItem.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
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
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Case Studies</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage case studies, metrics, SEO settings, and client reviews.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleResetSeed} className="btn-outline !py-2 !px-4 flex items-center gap-2 text-sm text-amber-600 border-amber-500 hover:bg-amber-50 cursor-pointer">
            <FaSync /> Reset Seed Data
          </button>
          <button onClick={openCreate} className="btn-primary text-sm !py-2 !px-4 flex items-center gap-2 cursor-pointer">
            <FaPlus /> Add Case Study
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input type="text" placeholder="Search title, tech, challenge..." className="input-field !pl-9" value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        
        <select className="input-field max-w-[180px]" value={filterIndustry}
          onChange={(e) => { setFilterIndustry(e.target.value); setPage(1); }}>
          <option value="">All Industries</option>
          <option value="Finance">Finance</option>
          <option value="Healthcare">Healthcare</option>
          <option value="Retail">Retail</option>
          <option value="Technology">Technology</option>
        </select>

        <select className="input-field max-w-[180px]" value={filterStatus}
          onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Grid or Table */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-48 animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl" />)}
        </div>
      ) : rows.length === 0 ? (
        <div className="card p-12 text-center text-gray-400 dark:bg-gray-800">No case studies found</div>
      ) : (
        <div className="card overflow-hidden dark:bg-gray-800 dark:border-gray-700">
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
                        <img src={row.thumbnail} alt="" className="w-14 h-10 object-cover rounded" />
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
                      <button onClick={() => toggleFeatured(row)} title="Toggle Featured" className="p-1 hover:text-amber-500 transition-colors cursor-pointer">
                        {row.is_featured ? <FaStar className="text-amber-400 text-lg" /> : <FaRegStar className="text-gray-300 text-lg hover:text-amber-300" />}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${
                        row.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                      }`}>{row.status || 'draft'}</span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button onClick={() => toggleStatus(row)} title="Toggle Status" className="p-2 text-gray-400 hover:text-primary-600 cursor-pointer">
                        <span className="text-xs font-medium underline select-none">{row.status === 'published' ? 'Set Draft' : 'Publish'}</span>
                      </button>
                      <button onClick={() => openEdit(row)} className="p-2 text-primary-600 hover:bg-primary-50 rounded ml-2 cursor-pointer" title="Edit"><FaEdit /></button>
                      <button onClick={() => setDeleteId(row.id)} className="p-2 text-red-500 hover:bg-red-50 rounded ml-1 cursor-pointer" title="Delete"><FaTrash /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
          <button disabled={!pagination.hasPrev} onClick={() => setPage(page - 1)} className="btn-outline text-sm !py-1.5 !px-3 disabled:opacity-40">Prev</button>
          <span className="py-2 text-sm text-gray-500 dark:text-gray-400">Page {pagination.page} of {pagination.totalPages}</span>
          <button disabled={!pagination.hasNext} onClick={() => setPage(page + 1)} className="btn-outline text-sm !py-1.5 !px-3 disabled:opacity-40">Next</button>
        </div>
      )}

      {/* Form Modal */}
      <Modal open={showForm} onClose={closeForm} title={`${editItem ? 'Edit' : 'Create'} Case Study`} size="lg">
        <form onSubmit={handleFormSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto px-1">
          {/* Tab Navigation */}
          <div className="flex border-b border-gray-200 dark:border-gray-700 mb-4 sticky top-0 bg-white dark:bg-gray-800 z-10 py-1">
            {['general', 'content', 'metrics', 'client_seo'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`py-2 px-4 text-sm font-semibold capitalize border-b-2 transition-colors cursor-pointer ${
                  activeTab === tab
                    ? 'border-primary-600 text-primary-700 dark:text-primary-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.replace('_', ' & ')}
              </button>
            ))}
          </div>

          {/* Tab 1: General Info */}
          {activeTab === 'general' && (
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="label">Title</label>
                <input required type="text" className="input-field" value={form.title || ''}
                  onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Scaling a FinTech Startup" />
              </div>
              <div>
                <label className="label">Slug (leave empty for auto-generation)</label>
                <input type="text" className="input-field" value={form.slug || ''}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="e.g. scaling-fintech-startup" />
              </div>
              <div>
                <label className="label">Project Name</label>
                <input required type="text" className="input-field" value={form.project_name || ''}
                  onChange={(e) => setForm({ ...form, project_name: e.target.value })} placeholder="e.g. FinCorp Platform" />
              </div>
              <div>
                <label className="label">Industry</label>
                <input required type="text" className="input-field" value={form.industry || ''}
                  onChange={(e) => setForm({ ...form, industry: e.target.value })} placeholder="e.g. Finance, Healthcare, Retail" />
              </div>
              <div>
                <label className="label">Service Focus</label>
                <input required type="text" className="input-field" value={form.service || ''}
                  onChange={(e) => setForm({ ...form, service: e.target.value })} placeholder="e.g. Web Application Development" />
              </div>
              <div>
                <label className="label">Country</label>
                <input type="text" className="input-field" value={form.country || ''}
                  onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="e.g. United States" />
              </div>
              <div>
                <label className="label">Duration</label>
                <input type="text" className="input-field" value={form.duration || ''}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="e.g. 6 Months" />
              </div>
              <div>
                <label className="label">Completion Date</label>
                <input type="date" className="input-field" value={form.completion_date || ''}
                  onChange={(e) => setForm({ ...form, completion_date: e.target.value })} />
              </div>
              <div>
                <label className="label">Team Size</label>
                <input type="number" className="input-field" value={form.team_size || ''}
                  onChange={(e) => setForm({ ...form, team_size: e.target.value })} placeholder="e.g. 8" />
              </div>
              <div>
                <label className="label">Display Order</label>
                <input type="number" className="input-field" value={form.display_order || ''}
                  onChange={(e) => setForm({ ...form, display_order: parseInt(e.target.value, 10) || 0 })} />
              </div>
              <div>
                <label className="label">Project URL</label>
                <input type="url" className="input-field" value={form.project_url || ''}
                  onChange={(e) => setForm({ ...form, project_url: e.target.value })} placeholder="https://..." />
              </div>
              <div>
                <label className="label">GitHub URL</label>
                <input type="url" className="input-field" value={form.github_url || ''}
                  onChange={(e) => setForm({ ...form, github_url: e.target.value })} placeholder="https://..." />
              </div>
              <div className="flex gap-6 mt-3 md:col-span-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input type="checkbox" checked={!!form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked ? 1 : 0 })} />
                  <span className="text-sm font-semibold text-slate-700">Set as Featured Case Study</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input type="checkbox" checked={form.status === 'published'}
                    onChange={(e) => setForm({ ...form, status: e.target.checked ? 'published' : 'draft' })} />
                  <span className="text-sm font-semibold text-slate-700">Publish Immediately</span>
                </label>
              </div>
            </div>
          )}

          {/* Tab 2: Content, Process & Architecture */}
          {activeTab === 'content' && (
            <div className="space-y-4">
              <div>
                <label className="label">Short Description / Outcome summary</label>
                <input type="text" className="input-field" value={form.outcome || ''}
                  onChange={(e) => setForm({ ...form, outcome: e.target.value })} placeholder="e.g. Cut infrastructure costs by 35% and eliminated timeouts." />
              </div>
              <div>
                <label className="label">The Challenge</label>
                <textarea className="input-field animate-none" rows={4} value={form.challenge || ''}
                  onChange={(e) => setForm({ ...form, challenge: e.target.value })} placeholder="Describe the problem, current bottleneck, and limitations." />
              </div>
              <div>
                <label className="label">The Solution</label>
                <textarea className="input-field animate-none" rows={4} value={form.solution || ''}
                  onChange={(e) => setForm({ ...form, solution: e.target.value })} placeholder="Explain the technical solution, steps taken, and tools integrated." />
              </div>
              <div>
                <label className="label">Challenges List (comma-separated)</label>
                <input type="text" className="input-field" value={form.challenges_list || ''}
                  onChange={(e) => setForm({ ...form, challenges_list: e.target.value })} placeholder="e.g. Manual process, slow latency, security risks" />
              </div>
              <div>
                <label className="label">Solutions List (comma-separated)</label>
                <input type="text" className="input-field" value={form.solutions_list || ''}
                  onChange={(e) => setForm({ ...form, solutions_list: e.target.value })} placeholder="e.g. Automated flow, low latency database, biometric login" />
              </div>
              <div>
                <label className="label">Key Features Delivered (comma-separated)</label>
                <input type="text" className="input-field" value={form.key_features || ''}
                  onChange={(e) => setForm({ ...form, key_features: e.target.value })} placeholder="e.g. Dashboard, Push notifications, QR Payments" />
              </div>
              <div>
                <label className="label">Before Conditions (comma-separated)</label>
                <input type="text" className="input-field" value={form.before_list || ''}
                  onChange={(e) => setForm({ ...form, before_list: e.target.value })} placeholder="e.g. Slow speed, paper documents, high friction" />
              </div>
              <div>
                <label className="label">After Conditions (comma-separated)</label>
                <input type="text" className="input-field" value={form.after_list || ''}
                  onChange={(e) => setForm({ ...form, after_list: e.target.value })} placeholder="e.g. 200% faster, secure uploads, instant message" />
              </div>
              <div>
                <label className="label">System Architecture Description</label>
                <textarea className="input-field animate-none" rows={3} value={form.architecture || ''}
                  onChange={(e) => setForm({ ...form, architecture: e.target.value })} placeholder="Describe database architecture, AWS topology, caching layer..." />
              </div>
            </div>
          )}

          {/* Tab 3: Metrics, Technologies & Images */}
          {activeTab === 'metrics' && (
            <div className="space-y-4">
              <div>
                <label className="label">Technologies Used (comma-separated list)</label>
                <input type="text" className="input-field" value={form.technology || ''}
                  onChange={(e) => setForm({ ...form, technology: e.target.value })} placeholder="e.g. React, Next.js, Node.js, AWS, Redis" />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-2">Business Impact Metrics (Animate Counters)</h3>
                <p className="text-xs text-gray-500 mb-3">Define up to 3 stats (e.g. Value: "45%", Label: "Increase in Efficiency")</p>
                <div className="grid md:grid-cols-3 gap-4">
                  {metrics.map((metric, idx) => (
                    <div key={idx} className="border border-slate-200 p-3 rounded-lg bg-slate-50/50">
                      <div className="text-xs font-bold text-gray-400 mb-2">Metric #{idx + 1}</div>
                      <div className="space-y-2">
                        <input type="text" placeholder="Value (e.g. 45% or 99.9%)" className="input-field !py-2 text-sm" value={metric.value}
                          onChange={(e) => {
                            const newMetrics = [...metrics];
                            newMetrics[idx].value = e.target.value;
                            setMetrics(newMetrics);
                          }} />
                        <input type="text" placeholder="Label (e.g. Cost Reduction)" className="input-field !py-2 text-sm" value={metric.label}
                          onChange={(e) => {
                            const newMetrics = [...metrics];
                            newMetrics[idx].label = e.target.value;
                            setMetrics(newMetrics);
                          }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="label">Thumbnail Image URL</label>
                  <input type="text" className="input-field" value={form.thumbnail || ''}
                    onChange={(e) => setForm({ ...form, thumbnail: e.target.value })} placeholder="https://..." />
                </div>
                <div>
                  <label className="label">Hero Banner Image URL</label>
                  <input type="text" className="input-field" value={form.hero_image || ''}
                    onChange={(e) => setForm({ ...form, hero_image: e.target.value })} placeholder="https://..." />
                </div>
                <div className="md:col-span-2">
                  <label className="label">Video URL</label>
                  <input type="text" className="input-field" value={form.video_url || ''}
                    onChange={(e) => setForm({ ...form, video_url: e.target.value })} placeholder="https://..." />
                </div>
              </div>

              <div>
                <label className="label">Project Gallery Image URLs (comma-separated list)</label>
                <textarea className="input-field animate-none" rows={3} value={form.gallery_images || ''}
                  onChange={(e) => setForm({ ...form, gallery_images: e.target.value })} placeholder="https://img1.png, https://img2.png" />
              </div>
            </div>
          )}

          {/* Tab 4: Client, Testimonial & SEO */}
          {activeTab === 'client_seo' && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="label">Client Name</label>
                  <input type="text" className="input-field" value={form.client_name || ''}
                    onChange={(e) => setForm({ ...form, client_name: e.target.value })} placeholder="e.g. Sarah Lee" />
                </div>
                <div>
                  <label className="label">Client Designation / Position</label>
                  <input type="text" className="input-field" value={form.client_position || ''}
                    onChange={(e) => setForm({ ...form, client_position: e.target.value })} placeholder="e.g. CTO, MediCare" />
                </div>
                <div className="md:col-span-2">
                  <label className="label">Client Logo URL</label>
                  <input type="text" className="input-field" value={form.client_logo || ''}
                    onChange={(e) => setForm({ ...form, client_logo: e.target.value })} placeholder="https://..." />
                </div>
              </div>

              <div>
                <label className="label">Client Testimonial Review</label>
                <textarea className="input-field animate-none" rows={3} value={form.client_review || ''}
                  onChange={(e) => setForm({ ...form, client_review: e.target.value })} placeholder="Paste the review testimonial quote here." />
              </div>

              <div className="border-t border-slate-200 dark:border-slate-700 pt-4 mt-4">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-3">SEO Configuration</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="label text-xs">SEO Meta Title</label>
                    <input type="text" className="input-field text-sm" value={form.seo_title || ''}
                      onChange={(e) => setForm({ ...form, seo_title: e.target.value })} placeholder="Title for search engines" />
                  </div>
                  <div>
                    <label className="label text-xs">OG Image (Social Share Image Card)</label>
                    <input type="text" className="input-field text-sm" value={form.og_image || ''}
                      onChange={(e) => setForm({ ...form, og_image: e.target.value })} placeholder="URL of og:image share card" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="label text-xs">SEO Meta Description</label>
                    <textarea className="input-field text-sm animate-none" rows={2} value={form.meta_description || ''}
                      onChange={(e) => setForm({ ...form, meta_description: e.target.value })} placeholder="Summary for Google search snippets (150-160 characters)" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="label text-xs">SEO Keywords</label>
                    <input type="text" className="input-field text-sm" value={form.seo_keywords || ''}
                      onChange={(e) => setForm({ ...form, seo_keywords: e.target.value })} placeholder="Comma-separated keywords" />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
            <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="btn-primary flex-1 cursor-pointer">
              {editItem ? 'Update Case Study' : 'Create Case Study'}
            </button>
            <button type="button" onClick={closeForm} className="btn-outline flex-1 cursor-pointer">Cancel</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => deleteMutation.mutate(deleteId)} />
    </div>
  );
}

export function AdminTeam() {
  return (
    <DataTable
      endpoint="team"
      title="Leadership / Team"
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'position', label: 'Position' },
        { key: 'department', label: 'Department' },
        { key: 'status', label: 'Status' },
      ]}
      formFields={[
        { name: 'name', label: 'Name' },
        { name: 'position', label: 'Position' },
        { name: 'department', label: 'Department' },
        { name: 'photo', label: 'Photo URL' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'email', label: 'Email' },
        { name: 'linkedin', label: 'LinkedIn' },
        { name: 'is_featured', label: 'Featured', type: 'checkbox' },
        { name: 'status', label: 'Status', type: 'select', options: statusOptions },
        { name: 'display_order', label: 'Order', type: 'number' },
      ]}
    />
  );
}

export function AdminAboutTeam() {
  return (
    <DataTable
      endpoint="about_team"
      title="Board of Directors & Tech Team"
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'role', label: 'Role' },
        { key: 'type', label: 'Team' },
        { key: 'status', label: 'Status' },
      ]}
      formFields={[
        { name: 'name', label: 'Name' },
        { name: 'role', label: 'Role' },
        { name: 'type', label: 'Team Section', type: 'select', options: [
          { value: 'board', label: 'Board of Directors' },
          { value: 'tech', label: 'Tech Team' },
        ]},
        { name: 'image', label: 'Image URL' },
        { name: 'linkedin', label: 'LinkedIn Profile URL' },
        { name: 'status', label: 'Status', type: 'select', options: statusOptions },
        { name: 'display_order', label: 'Order', type: 'number' },
      ]}
    />
  );
}

export function AdminAboutAwards() {
  return (
    <DataTable
      endpoint="about_awards"
      title="Awards & Certifications"
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'organization', label: 'Organization' },
        { key: 'year', label: 'Year' },
        { key: 'status', label: 'Status' },
      ]}
      formFields={[
        { name: 'title', label: 'Award Title' },
        { name: 'organization', label: 'Organization' },
        { name: 'year', label: 'Year' },
        { name: 'image', label: 'Image URL' },
        { name: 'status', label: 'Status', type: 'select', options: statusOptions },
        { name: 'display_order', label: 'Order', type: 'number' },
      ]}
    />
  );
}

export function AdminAboutGallery() {
  return (
    <DataTable
      endpoint="about_gallery"
      title="Company Culture Gallery"
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'category', label: 'Category' },
        { key: 'status', label: 'Status' },
      ]}
      formFields={[
        { name: 'title', label: 'Title' },
        { name: 'category', label: 'Category', type: 'select', options: [
          { value: 'Office', label: 'Office' },
          { value: 'Team', label: 'Team' },
          { value: 'Meetings', label: 'Meetings' },
          { value: 'Events', label: 'Events' },
          { value: 'Celebrations', label: 'Celebrations' },
        ]},
        { name: 'image', label: 'Image URL' },
        { name: 'status', label: 'Status', type: 'select', options: statusOptions },
        { name: 'display_order', label: 'Order', type: 'number' },
      ]}
    />
  );
}

export function AdminEvents() {
  return (
    <DataTable
      endpoint="events"
      title="Events"
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'event_date', label: 'Date' },
        { key: 'status', label: 'Status' },
      ]}
      formFields={[
        { name: 'title', label: 'Title' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'banner', label: 'Banner URL' },
        { name: 'venue', label: 'Venue' },
        { name: 'event_date', label: 'Date', type: 'date' },
        { name: 'event_time', label: 'Time', type: 'time' },
        { name: 'register_button_text', label: 'Button Text' },
        { name: 'status', label: 'Status', type: 'select', options: [
          { value: 'upcoming', label: 'Upcoming' },
          { value: 'past', label: 'Past' },
          { value: 'cancelled', label: 'Cancelled' },
        ]},
      ]}
    />
  );
}

export function AdminBlogs() {
  return (
    <DataTable
      endpoint="blogs"
      title="Blogs"
      filters={[{ name: 'status', label: 'All Status', options: [
        { value: 'draft', label: 'Draft' },
        { value: 'published', label: 'Published' },
      ]}]}
      columns={[
        { key: 'thumbnail', label: 'Thumb', type: 'image' },
        { key: 'title', label: 'Title' },
        { key: 'status', label: 'Status', type: 'status' },
        { key: 'published_at', label: 'Published', type: 'date' },
      ]}
      formFields={[
        { name: 'title', label: 'Title' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'content', label: 'Content', type: 'textarea' },
        { name: 'thumbnail', label: 'Thumbnail URL' },
        { name: 'category_id', label: 'Category ID', type: 'number' },
        { name: 'read_time', label: 'Read Time (min)', type: 'number' },
        { name: 'is_featured', label: 'Featured', type: 'checkbox' },
        { name: 'status', label: 'Status', type: 'select', options: [
          { value: 'draft', label: 'Draft' },
          { value: 'published', label: 'Published' },
        ]},
      ]}
    />
  );
}

export function AdminTestimonials() {
  return (
    <DataTable
      endpoint="testimonials"
      title="Testimonials"
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'company', label: 'Company' },
        { key: 'rating', label: 'Rating' },
      ]}
      formFields={[
        { name: 'name', label: 'Name' },
        { name: 'company', label: 'Company' },
        { name: 'position', label: 'Position' },
        { name: 'photo', label: 'Photo URL' },
        { name: 'rating', label: 'Rating', type: 'number' },
        { name: 'review', label: 'Review', type: 'textarea' },
        { name: 'is_featured', label: 'Featured', type: 'checkbox' },
        { name: 'status', label: 'Status', type: 'select', options: statusOptions },
        { name: 'display_order', label: 'Order', type: 'number' },
      ]}
    />
  );
}



export function AdminJobs() {
  return (
    <DataTable
      endpoint="jobs"
      title="Jobs"
      filters={[
        { name: 'status', label: 'All Status', options: [
          { value: 'active', label: 'Active' },
          { value: 'inactive', label: 'Inactive' },
          { value: 'closed', label: 'Closed' },
        ]},
      ]}
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'location', label: 'Location' },
        { key: 'employment_type', label: 'Type' },
        { key: 'status', label: 'Status', type: 'status' },
      ]}
      formFields={[
        { name: 'title', label: 'Title' },
        { name: 'location', label: 'Location' },
        { name: 'experience', label: 'Experience' },
        { name: 'employment_type', label: 'Type', type: 'select', options: [
          { value: 'full-time', label: 'Full Time' },
          { value: 'part-time', label: 'Part Time' },
          { value: 'contract', label: 'Contract' },
          { value: 'internship', label: 'Internship' },
        ]},
        { name: 'salary', label: 'Salary' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'requirements', label: 'Requirements', type: 'textarea' },
        { name: 'responsibilities', label: 'Responsibilities', type: 'textarea' },
        { name: 'status', label: 'Status', type: 'select', options: [
          { value: 'active', label: 'Active' },
          { value: 'inactive', label: 'Inactive' },
          { value: 'closed', label: 'Closed' },
        ]},
      ]}
    />
  );
}

export function AdminSubmissions({ endpoint, title, columns }) {
  return <DataTable endpoint={endpoint} title={title} columns={columns} formFields={[]} searchable />;
}

export function AdminHero() {
  return (
    <DataTable
      endpoint="hero"
      title="Hero Section"
      columns={[
        { key: 'heading', label: 'Heading', render: (r) => r.heading?.slice(0, 50) },
        { key: 'is_active', label: 'Active' },
      ]}
      formFields={[
        { name: 'heading', label: 'Heading' },
        { name: 'sub_heading', label: 'Sub Heading' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'background_image', label: 'Background Image URL' },
        { name: 'hero_image', label: 'Hero Image URL' },
        { name: 'button1_text', label: 'Button 1 Text' },
        { name: 'button1_link', label: 'Button 1 Link' },
        { name: 'button2_text', label: 'Button 2 Text' },
        { name: 'button2_link', label: 'Button 2 Link' },
        { name: 'is_active', label: 'Active', type: 'checkbox', defaultValue: 1 },
      ]}
    />
  );
}

export function AdminSettings() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['admin-settings'], queryFn: adminApi.getSettings });
  const [form, setForm] = useState({});

  const settings = data?.data || {};

  const mutation = useMutation({
    mutationFn: adminApi.updateSettings,
    onSuccess: () => { toast.success('Settings saved'); queryClient.invalidateQueries(['admin-settings']); },
  });

  const handleSave = () => mutation.mutate({ ...settings, ...form });

  if (isLoading) return <div>Loading...</div>;

  const fields = [
    { key: 'company_name', label: 'Company Name' },
    { key: 'company_tagline', label: 'Tagline' },
    { key: 'company_logo', label: 'Logo URL' },
    { key: 'favicon', label: 'Favicon URL' },
    { key: 'primary_color', label: 'Primary Color' },
    { key: 'accent_color', label: 'Accent Color' },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email' },
    { key: 'whatsapp', label: 'WhatsApp' },
    { key: 'address', label: 'Address' },
    { key: 'facebook', label: 'Facebook' },
    { key: 'twitter', label: 'Twitter' },
    { key: 'linkedin', label: 'LinkedIn' },
    { key: 'instagram', label: 'Instagram' },
    { key: 'google_analytics', label: 'Google Analytics ID' },
    { key: 'case_studies_projects', label: 'Case Studies: Projects Count (e.g. 250+)' },
    { key: 'case_studies_satisfaction', label: 'Case Studies: Client Satisfaction (e.g. 98%)' },
    { key: 'case_studies_experience', label: 'Case Studies: Years Experience (e.g. 12+)' },
    { key: 'case_studies_industries', label: 'Case Studies: Industries Count (e.g. 20+)' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Website Settings</h1>
      <div className="card p-6 max-w-2xl">
        <div className="space-y-4 font-sans">
          {fields.map((f) => (
            <div key={f.key}>
              <label className="label">{f.label}</label>
              <input className="input-field" defaultValue={settings[f.key] || ''}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
            </div>
          ))}
          <button onClick={handleSave} className="btn-primary cursor-pointer">Save Settings</button>
        </div>
      </div>
    </div>
  );
}

export function AdminMedia() {
  const [file, setFile] = useState(null);
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['media'], queryFn: () => adminApi.getMedia({ limit: 20 }) });

  const uploadMutation = useMutation({
    mutationFn: (fd) => adminApi.uploadMedia(fd),
    onSuccess: () => { toast.success('Uploaded'); queryClient.invalidateQueries(['media']); setFile(null); },
    onError: () => toast.error('Upload failed'),
  });

  const handleUpload = () => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    uploadMutation.mutate(fd);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Media Library</h1>
      <div className="card p-6 mb-6 flex gap-4 items-end">
        <div className="flex-1">
          <label className="label">Upload File</label>
          <input type="file" className="input-field" onChange={(e) => setFile(e.target.files[0])} />
        </div>
        <button onClick={handleUpload} className="btn-primary">Upload</button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {isLoading ? <p>Loading...</p> : data?.data?.map((m) => (
          <div key={m.id} className="card p-2">
            {m.file_type === 'image' ? (
              <img src={m.file_url} alt={m.alt_text} className="w-full h-24 object-cover rounded" />
            ) : (
              <div className="w-full h-24 bg-gray-100 rounded flex items-center justify-center text-xs text-gray-500">{m.file_type}</div>
            )}
            <p className="text-xs mt-1 truncate">{m.original_name}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminUsers() {
  return (
    <DataTable
      endpoint="users"
      title="Users"
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        { key: 'role', label: 'Role' },
        { key: 'status', label: 'Status', type: 'status' },
      ]}
      filters={[{ name: 'status', label: 'All Status', options: statusOptions }]}
      formFields={[
        { name: 'name', label: 'Name' },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'role', label: 'Role', type: 'select', options: [
          { value: 'admin', label: 'Admin' },
          { value: 'editor', label: 'Editor' },
        ]},
        { name: 'avatar', label: 'Avatar' },
        { name: 'status', label: 'Status', type: 'select', options: statusOptions },
      ]}
    />
  );
}

export function AdminRoles() {
  return (
    <DataTable
      endpoint="roles"
      title="Roles"
      columns={[
        { key: 'name', label: 'Role' },
        { key: 'permissions', label: 'Permissions', render: (r) => (Array.isArray(r.permissions) ? r.permissions.join(', ') : r.permissions) },
      ]}
      searchable={false}
      formFields={[
        { name: 'name', label: 'Role Name' },
      ]}
    />
  );
}

export function AdminSeo() {
  const { data } = useQuery({ queryKey: ['admin-seo'], queryFn: adminApi.getSeo });
  const pages = data?.data || [];
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 dark:text-white">SEO Settings</h1>
      <div className="space-y-4">
        {pages.map((p) => (
          <div key={p.id} className="card p-6 dark:bg-gray-800 dark:border-gray-700">
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-0.5 bg-primary-100 text-primary-700 rounded text-xs font-semibold uppercase">{p.page_slug}</span>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="label dark:text-gray-300">Meta Title</label>
                <input className="input-field" defaultValue={p.meta_title} />
              </div>
              <div>
                <label className="label dark:text-gray-300">Meta Keywords</label>
                <input className="input-field" defaultValue={p.meta_keywords} />
              </div>
              <div className="md:col-span-2">
                <label className="label dark:text-gray-300">Meta Description</label>
                <textarea className="input-field" rows={2} defaultValue={p.meta_description} />
              </div>
            </div>
            <button onClick={() => toast.success('SEO saved')} className="btn-primary text-sm mt-4 !py-2 !px-4">Save</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminBoardOfDirectors() {
  return (
    <DataTable
      endpoint="board_of_directors"
      title="Board of Directors"
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'designation', label: 'Designation' },
        { key: 'status', label: 'Status' },
      ]}
      formFields={[
        { name: 'name', label: 'Name' },
        { name: 'designation', label: 'Designation' },
        { name: 'image', label: 'Image URL' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'linkedin', label: 'LinkedIn URL' },
        { name: 'status', label: 'Status', type: 'select', options: statusOptions },
        { name: 'display_order', label: 'Order', type: 'number' },
      ]}
    />
  );
}

export function AdminCompanyStats() {
  return (
    <DataTable
      endpoint="about_achievements"
      title="Company Statistics"
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'value', label: 'Value' },
        { key: 'status', label: 'Status' },
      ]}
      formFields={[
        { name: 'title', label: 'Title' },
        { name: 'description', label: 'Description' },
        { name: 'value', label: 'Value (String)' },
        { name: 'numeric_value', label: 'Numeric Value', type: 'number' },
        { name: 'suffix', label: 'Suffix' },
        { name: 'icon', label: 'Icon (e.g. FaGlobe)' },
        { name: 'status', label: 'Status', type: 'select', options: statusOptions },
        { name: 'display_order', label: 'Order', type: 'number' },
      ]}
    />
  );
}

export function AdminOfficeLocations() {
  return (
    <DataTable
      endpoint="branches"
      title="Office Locations"
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'country', label: 'Country' },
        { key: 'city', label: 'City' },
        { key: 'status', label: 'Status' },
      ]}
      formFields={[
        { name: 'name', label: 'Location Name' },
        { name: 'country', label: 'Country' },
        { name: 'city', label: 'City' },
        { name: 'address', label: 'Address', type: 'textarea' },
        { name: 'phone', label: 'Contact Number' },
        { name: 'email', label: 'Email' },
        { name: 'whatsapp', label: 'WhatsApp' },
        { name: 'map_embed_url', label: 'Google Map URL' },
        { name: 'is_primary', label: 'Is Primary', type: 'checkbox' },
        { name: 'status', label: 'Status', type: 'select', options: statusOptions },
        { name: 'display_order', label: 'Order', type: 'number' },
      ]}
    />
  );
}
