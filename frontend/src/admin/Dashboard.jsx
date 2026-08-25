import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../api/services';
import { FaUsers, FaEnvelope, FaFileInvoice, FaClipboardList, FaNewspaper } from 'react-icons/fa';

export default function Dashboard() {
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: adminApi.getDashboard });
  const stats = data?.data?.stats || {};

  const cards = [
    { label: 'Services', value: stats.services, color: 'bg-blue-500', path: '/admin/services' },
    { label: 'Products', value: stats.products, color: 'bg-green-500', path: '/admin/products' },
    { label: 'Portfolio', value: stats.portfolio, color: 'bg-purple-500' },
    { label: 'Blogs', value: stats.blogs, color: 'bg-orange-500', path: '/admin/blogs' },
    { label: 'Consultations', value: stats.consultations, color: 'bg-teal-500', icon: FaEnvelope, path: '/admin/consultations' },
    { label: 'Enquiries', value: stats.enquiries, color: 'bg-red-500', icon: FaUsers, path: '/admin/enquiries' },
    { label: 'Quotations', value: stats.quotations, color: 'bg-indigo-500', icon: FaFileInvoice, path: '/admin/quotation-requests' },
    { label: 'Applications', value: stats.applications, color: 'bg-pink-500', icon: FaClipboardList, path: '/admin/job-applications' },
    { label: 'Subscribers', value: stats.subscribers, color: 'bg-yellow-500', icon: FaNewspaper, path: '/admin/newsletter' },
  ];

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-4 mb-6 sm:mb-8">
        {cards.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => card.path && navigate(card.path)}
            disabled={!card.path}
            className={`card p-4 sm:p-5 dark:bg-gray-800 dark:border-gray-700 text-left transition-all duration-200 ${
              card.path
                ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-lg hover:border-primary-300 dark:hover:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50'
                : 'cursor-default'
            }`}
          >
            <div className={`w-9 h-9 sm:w-10 sm:h-10 ${card.color} rounded-xl flex items-center justify-center mb-2 sm:mb-3`}>
              {card.icon ? <card.icon className="text-white text-sm sm:text-base" /> : <span className="text-white font-bold text-sm">{card.value ?? '—'}</span>}
            </div>
            <div className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{isLoading ? '…' : (card.value ?? 0)}</div>
            <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">{card.label}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="card p-4 sm:p-6 dark:bg-gray-800 dark:border-gray-700">
          <h3 className="font-bold mb-3 sm:mb-4 dark:text-white">Recent Consultations</h3>
          {data?.data?.recentConsultations?.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => navigate('/admin/consultations', { state: { selectedId: c.id } })}
              className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-2 py-2 border-b border-gray-100 dark:border-gray-700 text-sm w-full text-left cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/40 -mx-2 px-2 rounded focus:outline-none focus:ring-2 focus:ring-primary-500/50"
            >
              <span className="truncate dark:text-gray-200">{c.name} — {c.email}</span>
              <span className="text-gray-400 shrink-0 text-xs sm:text-sm">{new Date(c.created_at).toLocaleDateString()}</span>
            </button>
          )) || <p className="text-gray-400 text-sm">No recent consultations</p>}
        </div>
        <div className="card p-4 sm:p-6 dark:bg-gray-800 dark:border-gray-700">
          <h3 className="font-bold mb-3 sm:mb-4 dark:text-white">Recent Enquiries</h3>
          {data?.data?.recentEnquiries?.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => navigate('/admin/enquiries', { state: { selectedId: e.id } })}
              className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 py-2 border-b border-gray-100 dark:border-gray-700 text-sm w-full text-left cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/40 -mx-2 px-2 rounded focus:outline-none focus:ring-2 focus:ring-primary-500/50"
            >
              <span className="truncate dark:text-gray-200">{e.business_name}</span>
              <span className={`self-start sm:self-auto px-2 py-0.5 rounded text-xs ${e.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>{e.status}</span>
            </button>
          )) || <p className="text-gray-400 text-sm">No recent enquiries</p>}
        </div>
        <div className="card p-4 sm:p-6 dark:bg-gray-800 dark:border-gray-700">
          <h3 className="font-bold mb-3 sm:mb-4 dark:text-white">Recent Applications</h3>
          {data?.data?.recentApplications?.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => navigate('/admin/job-applications', { state: { selectedId: a.id } })}
              className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-2 py-2 border-b border-gray-100 dark:border-gray-700 text-sm w-full text-left cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/40 -mx-2 px-2 rounded focus:outline-none focus:ring-2 focus:ring-primary-500/50"
            >
              <span className="truncate dark:text-gray-200">{a.name} — {a.job_title}</span>
              <span className="text-gray-400 shrink-0 text-xs sm:text-sm">{new Date(a.created_at).toLocaleDateString()}</span>
            </button>
          )) || <p className="text-gray-400 text-sm">No recent applications</p>}
        </div>
        <div className="card p-4 sm:p-6 dark:bg-gray-800 dark:border-gray-700">
          <h3 className="font-bold mb-3 sm:mb-4 dark:text-white">Monthly Enquiries</h3>
          {data?.data?.monthlyEnquiries?.map((m) => (
            <div key={m.month} className="flex items-center gap-2 sm:gap-3 py-2 text-sm">
              <span className="w-16 sm:w-20 text-gray-500 shrink-0">{m.month}</span>
              <div className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-full h-2 min-w-0">
                <div className="bg-primary-600 h-2 rounded-full" style={{ width: `${Math.min(100, m.count * 10)}%` }} />
              </div>
              <span className="font-semibold dark:text-gray-200 shrink-0 w-6 text-right">{m.count}</span>
            </div>
          )) || <p className="text-gray-400 text-sm">No data yet</p>}
        </div>
      </div>
    </div>
  );
}
