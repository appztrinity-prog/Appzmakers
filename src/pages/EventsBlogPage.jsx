import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';

export function EventsPage() {
  const { data, isLoading } = useQuery({ queryKey: ['events'], queryFn: () => publicApi.getEvents({ limit: 50 }) });
  if (isLoading) return <PageLoader />;
  const events = data?.data || [];
  const upcoming = events.filter((e) => e.status === 'upcoming');
  const past = events.filter((e) => e.status === 'past');

  return (
    <>
      <section className="bg-gradient-to-r from-primary-800 to-primary-900 py-20">
        <div className="container-custom text-center"><h1 className="text-4xl font-bold text-white">Events</h1></div>
      </section>
      <section className="section-padding">
        <div className="container-custom space-y-12">
          {upcoming.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Upcoming Events</h2>
              <div className="grid md:grid-cols-2 gap-6">
                {upcoming.map((e) => <EventCard key={e.id} event={e} />)}
              </div>
            </div>
          )}
          {past.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Past Events</h2>
              <div className="grid md:grid-cols-2 gap-6 opacity-75">
                {past.map((e) => <EventCard key={e.id} event={e} />)}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function EventCard({ event }) {
  return (
    <Link to={`/events/${event.slug}`} className="card overflow-hidden flex flex-col md:flex-row">
      {event.banner && <img src={event.banner} alt="" className="md:w-48 h-40 object-cover" />}
      <div className="p-5">
        <div className="text-sm text-primary-700 font-semibold">{new Date(event.event_date).toLocaleDateString()}</div>
        <h3 className="font-bold text-lg">{event.title}</h3>
        <p className="text-sm text-gray-500">{event.venue}</p>
      </div>
    </Link>
  );
}

export function EventDetailPage() {
  const { slug } = useParams();
  const { data, isLoading } = useQuery({ queryKey: ['event', slug], queryFn: () => publicApi.getEvent(slug) });
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', message: '' });
  const [success, setSuccess] = useState(false);

  if (isLoading) return <PageLoader />;
  const event = data?.data;
  if (!event) return <div className="text-center py-20">Not found</div>;

  const handleRegister = async (e) => {
    e.preventDefault();
    await publicApi.submitEventRegistration({ ...form, event_id: event.id });
    setSuccess(true);
  };

  return (
    <>
      {event.banner && <img src={event.banner} alt="" className="w-full h-64 object-cover" />}
      <section className="section-padding">
        <div className="container-custom grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2">
            <h1 className="text-3xl font-bold mb-4">{event.title}</h1>
            <div className="flex gap-6 text-sm text-gray-500 mb-6">
              <span>{new Date(event.event_date).toLocaleDateString()}</span>
              <span>{event.event_time}</span>
              <span>{event.venue}</span>
            </div>
            <p className="text-gray-600">{event.description}</p>
          </div>
          <form onSubmit={handleRegister} className="card p-6 h-fit">
            <h3 className="font-bold mb-4">{event.register_button_text || 'Register'}</h3>
            {success ? <p className="text-accent-600 font-semibold">Registration successful!</p> : (
              <div className="space-y-3">
                {['name', 'email', 'phone', 'company'].map((f) => (
                  <input key={f} type={f === 'email' ? 'email' : 'text'} required={f === 'name' || f === 'email'}
                    placeholder={f.charAt(0).toUpperCase() + f.slice(1)} className="input-field"
                    value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })} />
                ))}
                <textarea placeholder="Message" className="input-field" rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                <button type="submit" className="btn-primary w-full">Register</button>
              </div>
            )}
          </form>
        </div>
      </section>
    </>
  );
}

export function BlogPage() {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useQuery({ queryKey: ['blogs', search], queryFn: () => publicApi.getBlogs({ search, limit: 50 }) });
  if (isLoading) return <PageLoader />;

  return (
    <>
      <section className="bg-gradient-to-r from-primary-800 to-primary-900 py-20">
        <div className="container-custom text-center"><h1 className="text-4xl font-bold text-white">Blog</h1></div>
      </section>
      <section className="section-padding">
        <div className="container-custom">
          <input type="text" placeholder="Search articles..." className="input-field max-w-md mb-8" value={search} onChange={(e) => setSearch(e.target.value)} />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data?.data?.map((blog) => (
              <Link key={blog.id} to={`/blog/${blog.slug}`} className="card overflow-hidden group">
                {blog.thumbnail && <img src={blog.thumbnail} alt="" className="w-full h-48 object-cover" />}
                <div className="p-5">
                  <h3 className="font-bold line-clamp-2">{blog.title}</h3>
                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">{blog.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function BlogDetailPage() {
  const { slug } = useParams();
  const { data, isLoading } = useQuery({ queryKey: ['blog', slug], queryFn: () => publicApi.getBlog(slug) });
  if (isLoading) return <PageLoader />;
  const blog = data?.data;
  if (!blog) return <div className="text-center py-20">Not found</div>;

  return (
    <>
      <section className="bg-gradient-to-r from-primary-800 to-primary-900 py-20">
        <div className="container-custom max-w-4xl">
          <h1 className="text-4xl font-bold text-white">{blog.title}</h1>
          <p className="text-white/70 mt-4">{blog.description}</p>
        </div>
      </section>
      <section className="section-padding">
        <div className="container-custom max-w-4xl">
          {blog.thumbnail && <img src={blog.thumbnail} alt="" className="rounded-2xl mb-8 w-full" />}
          <div className="prose max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: blog.content?.replace(/\n/g, '<br/>') }} />
          {blog.relatedPosts?.length > 0 && (
            <div className="mt-12">
              <h3 className="text-2xl font-bold mb-6">Related Posts</h3>
              <div className="grid md:grid-cols-3 gap-4">
                {blog.relatedPosts.map((p) => (
                  <Link key={p.id} to={`/blog/${p.slug}`} className="card p-4">
                    <h4 className="font-semibold line-clamp-2">{p.title}</h4>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
