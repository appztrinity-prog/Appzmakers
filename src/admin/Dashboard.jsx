import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../api/services';
import { FaUsers, FaEnvelope, FaFileInvoice, FaClipboardList, FaNewspaper } from 'react-icons/fa';

export default function Dashboard() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: adminApi.getDashboard });
  const stats = data?.data?.stats || {};

  const cards = [
    { label: 'Services', value: stats.services, color: 'bg-blue-500' },
    { label: 'Products', value: stats.products, color: 'bg-green-500' },
    { label: 'Portfolio', value: stats.portfolio, color: 'bg-purple-500' },
    { label: 'Blogs', value: stats.blogs, color: 'bg-orange-500' },
    { label: 'Consultations', value: stats.consultations, color: 'bg-teal-500', icon: FaEnvelope },
    { label: 'Enquiries', value: stats.enquiries, color: 'bg-red-500', icon: FaUsers },
    { label: 'Quotations', value: stats.quotations, color: 'bg-indigo-500', icon: FaFileInvoice },
    { label: 'Applications', value: stats.applications, color: 'bg-pink-500', icon: FaClipboardList },
    { label: 'Subscribers', value: stats.subscribers, color: 'bg-yellow-500', icon: FaNewspaper },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="card p-5">
            <div className={`w-10 h-10 ${card.color} rounded-xl flex items-center justify-center mb-3`}>
              {card.icon ? <card.icon className="text-white" /> : <span className="text-white font-bold">{card.value}</span>}
            </div>
            <div className="text-2xl font-bold text-gray-900">{isLoading ? '...' : card.value}</div>
            <div className="text-sm text-gray-500">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-bold mb-4">Recent Consultations</h3>
          {data?.data?.recentConsultations?.map((c) => (
            <div key={c.id} className="flex justify-between py-2 border-b border-gray-100 text-sm">
              <span>{c.name} - {c.email}</span>
              <span className="text-gray-400">{new Date(c.created_at).toLocaleDateString()}</span>
            </div>
          )) || <p className="text-gray-400 text-sm">No recent consultations</p>}
        </div>
        <div className="card p-6">
          <h3 className="font-bold mb-4">Recent Enquiries</h3>
          {data?.data?.recentEnquiries?.map((e) => (
            <div key={e.id} className="flex justify-between py-2 border-b border-gray-100 text-sm">
              <span>{e.business_name}</span>
              <span className={`px-2 py-0.5 rounded text-xs ${e.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>{e.status}</span>
            </div>
          )) || <p className="text-gray-400 text-sm">No recent enquiries</p>}
        </div>
        <div className="card p-6">
          <h3 className="font-bold mb-4">Recent Applications</h3>
          {data?.data?.recentApplications?.map((a) => (
            <div key={a.id} className="flex justify-between py-2 border-b border-gray-100 text-sm">
              <span>{a.name} - {a.job_title}</span>
              <span className="text-gray-400">{new Date(a.created_at).toLocaleDateString()}</span>
            </div>
          )) || <p className="text-gray-400 text-sm">No recent applications</p>}
        </div>
        <div className="card p-6">
          <h3 className="font-bold mb-4">Monthly Enquiries</h3>
          {data?.data?.monthlyEnquiries?.map((m) => (
            <div key={m.month} className="flex items-center gap-3 py-2 text-sm">
              <span className="w-20 text-gray-500">{m.month}</span>
              <div className="flex-1 bg-gray-100 rounded-full h-2">
                <div className="bg-primary-600 h-2 rounded-full" style={{ width: `${Math.min(100, m.count * 10)}%` }} />
              </div>
              <span className="font-semibold">{m.count}</span>
            </div>
          )) || <p className="text-gray-400 text-sm">No data yet</p>}
        </div>
      </div>
    </div>
  );
}
