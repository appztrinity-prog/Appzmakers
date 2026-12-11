import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import {
  FaArrowRight, FaCalendarDays, FaClock, FaLocationDot, FaUser,
} from 'react-icons/fa6';
import { publicApi, homeApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import { resolveMediaUrl } from '../utils/mediaUrl';
import { DEFAULT_HERO } from '../utils/defaultImages';
import RichHtml from '../components/ui/RichHtml';
import { normalizePublicSettings } from '../api/mappers';

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatTime(value) {
  if (!value) return '';
  if (/^\d{1,2}:\d{2}/.test(String(value)) && !String(value).includes('T')) return value;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function EventsPage() {
  const { data: rawSettings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });
  const settings = normalizePublicSettings(rawSettings);
  const heroImage = resolveMediaUrl(settings?.pageBanners?.events);

  const upcomingQuery = useQuery({
    queryKey: ['events-upcoming'],
    queryFn: () => publicApi.getUpcomingEvents({ limit: 50 }),
  });
  const pastQuery = useQuery({
    queryKey: ['events-past'],
    queryFn: () => publicApi.getPastEvents({ limit: 50 }),
  });

  if (upcomingQuery.isLoading && pastQuery.isLoading) return <PageLoader />;

  const upcoming = upcomingQuery.data?.data || [];
  const past = pastQuery.data?.data || [];

  return (
    <>
      <Helmet>
        <title>Events | AppZ Makers</title>
        <meta
          name="description"
          content="Join AppZ Makers workshops, webinars, and community events."
        />
      </Helmet>
      <section className="relative overflow-hidden bg-primary-900 py-20 md:py-28">
        {heroImage ? (
          <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-r from-primary-950/95 via-primary-900/85 to-primary-800/70" />
        <div className="container-custom relative z-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-300">Events</p>
          <h1 className="mt-3 text-4xl font-extrabold text-white md:text-5xl">Workshops & webinars</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/75">
            Learn with our team — published events from the AppZ Makers calendar.
          </p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom space-y-16">
          <div>
            <h2 className="text-2xl font-bold text-primary-900">Upcoming events</h2>
            {upcoming.length === 0 ? (
              <p className="mt-6 text-muted">No upcoming events right now. Check back soon.</p>
            ) : (
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                {upcoming.map((event) => <EventCard key={event.id} event={event} />)}
              </div>
            )}
          </div>

          {past.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-primary-900">Past events</h2>
              <div className="mt-6 grid gap-6 opacity-90 md:grid-cols-2">
                {past.map((event) => <EventCard key={event.id} event={event} past />)}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function EventCard({ event, past = false }) {
  const image = resolveMediaUrl(event.banner) || DEFAULT_HERO;
  return (
    <Link to={`/events/${event.slug}`} className="card group flex h-full flex-col overflow-hidden sm:flex-row">
      <div className="relative w-full shrink-0 bg-primary-50 sm:w-5/12 aspect-video sm:aspect-auto">
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover object-center" />
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="text-sm font-semibold text-primary-700">
          {formatDate(event.event_date)}
          {event.event_time ? ` · ${event.event_time}` : ''}
        </div>
        <h3 className="mt-1 text-lg font-bold text-primary-900 group-hover:text-primary-700">{event.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted">
          {event.shortDescription || event.short_description || event.description}
        </p>
        <p className="mt-auto pt-3 text-sm font-medium text-gray-500">
          {event.venue || (event.mode === 'online' ? 'Online' : '')}
          {past ? ' · Past' : ''}
        </p>
      </div>
    </Link>
  );
}

export function EventDetailPage() {
  const { slug } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ['event', slug],
    queryFn: () => publicApi.getEvent(slug),
  });
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  if (isLoading) return <PageLoader />;
  const event = data?.data;
  if (!event) {
    return (
      <div className="container-custom py-24 text-center">
        <h1 className="text-2xl font-bold">Event not found</h1>
        <Link to="/events" className="btn-primary mt-6 inline-flex">Back to events</Link>
      </div>
    );
  }

  const deadlinePassed = event.registrationDeadline
    ? new Date(event.registrationDeadline).getTime() < Date.now()
    : event.timeframe === 'past';
  const seatsLeft = event.availableSeats ?? event.available_seats;
  const soldOut = typeof seatsLeft === 'number' && seatsLeft <= 0;
  const canRegister = !deadlinePassed && !soldOut && event.status === 'published';
  const banner = resolveMediaUrl(event.banner) || DEFAULT_HERO;

  const handleRegister = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await publicApi.submitEventRegistration({ ...form, event_id: event.id });
      setSuccess(true);
      toast.success('Registration confirmed');
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
        err?.response?.data?.errors?.[0]?.msg ||
        'Could not complete registration'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{`${event.title} | Events`}</title>
      </Helmet>
      <section className="relative overflow-hidden bg-primary-900 py-16 md:py-24">
        <img src={banner} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary-950 via-primary-900/80 to-primary-900/50" />
        <div className="container-custom relative z-10 max-w-4xl">
          <Link to="/events" className="text-sm font-semibold text-white/70 hover:text-white">← All events</Link>
          <h1 className="mt-4 text-4xl font-extrabold text-white">{event.title}</h1>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-white/80">
            <span className="inline-flex items-center gap-2"><FaCalendarDays /> {formatDate(event.event_date)}</span>
            {event.event_time && <span className="inline-flex items-center gap-2"><FaClock /> {formatTime(event.event_time)}</span>}
            <span className="inline-flex items-center gap-2">
              <FaLocationDot /> {event.venue || (event.mode === 'online' ? 'Online' : 'Venue TBA')}
            </span>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div
              className="prose max-w-none text-gray-700"
              dangerouslySetInnerHTML={{
                __html: String(event.description || '').replace(/\n/g, '<br/>'),
              }}
            />

            {event.speakers?.length > 0 && (
              <div className="mt-10">
                <h2 className="text-xl font-bold text-primary-900">Speakers</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {event.speakers.map((s) => (
                    <div key={s.id || s.fullName} className="card flex items-center gap-3 p-4">
                      {s.photo ? (
                        <img src={resolveMediaUrl(s.photo)} alt="" className="h-12 w-12 rounded-full object-cover" />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-700">
                          <FaUser />
                        </div>
                      )}
                      <div>
                        <div className="font-semibold">{s.fullName || s.name}</div>
                        <div className="text-xs text-muted">{[s.designation, s.company].filter(Boolean).join(' · ')}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {event.schedules?.length > 0 && (
              <div className="mt-10">
                <h2 className="text-xl font-bold text-primary-900">Agenda</h2>
                <ul className="mt-4 space-y-3">
                  {event.schedules.map((item) => (
                    <li key={item.id || item.title} className="rounded-xl border border-slate-100 p-4">
                      <div className="text-xs font-semibold text-primary-700">
                        {formatTime(item.startTime || item.start_time)}
                        {item.endTime || item.end_time ? ` – ${formatTime(item.endTime || item.end_time)}` : ''}
                      </div>
                      <div className="font-semibold">{item.title}</div>
                      {item.description && <p className="mt-1 text-sm text-muted">{item.description}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="h-fit card p-6">
            <h3 className="font-bold text-primary-900">{event.register_button_text || 'Register'}</h3>
            <p className="mt-1 text-sm text-muted">
              {typeof seatsLeft === 'number' ? `${seatsLeft} seats left` : 'Reserve your seat'}
              {event.registrationDeadline ? ` · closes ${formatDate(event.registrationDeadline)}` : ''}
            </p>
            {!canRegister ? (
              <p className="mt-4 text-sm font-semibold text-amber-700">
                {soldOut ? 'This event is fully booked.' : 'Registration is closed.'}
              </p>
            ) : success ? (
              <p className="mt-4 font-semibold text-accent-600">You are registered. See you there!</p>
            ) : (
              <form onSubmit={handleRegister} className="mt-4 space-y-3">
                {['name', 'email', 'phone', 'company'].map((f) => (
                  <input
                    key={f}
                    type={f === 'email' ? 'email' : 'text'}
                    required={f === 'name' || f === 'email'}
                    placeholder={f.charAt(0).toUpperCase() + f.slice(1)}
                    className="input-field"
                    value={form[f]}
                    onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                  />
                ))}
                <button type="submit" disabled={submitting} className="btn-primary w-full">
                  {submitting ? 'Submitting…' : 'Register'}
                </button>
              </form>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}

export function BlogPage() {
  const [search, setSearch] = useState('');
  const { data: rawSettings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });
  const settings = normalizePublicSettings(rawSettings);
  const heroImage = resolveMediaUrl(settings?.pageBanners?.blogs);

  const { data, isLoading } = useQuery({
    queryKey: ['blogs', search],
    queryFn: () => publicApi.getBlogs({ search, limit: 50 }),
  });

  const blogs = data?.data || [];
  const categories = useMemo(
    () => ['All', ...new Set(blogs.map((b) => b.category).filter(Boolean))],
    [blogs]
  );
  const [category, setCategory] = useState('All');
  const filtered = blogs.filter((b) => category === 'All' || b.category === category);

  if (isLoading) return <PageLoader />;

  return (
    <>
      <Helmet>
        <title>Blog | AppZ Makers</title>
        <meta
          name="description"
          content="Insights on technology, design, cloud, and digital transformation from AppZ Makers."
        />
      </Helmet>
      <section className="relative overflow-hidden bg-primary-900 py-20 md:py-28">
        {heroImage ? (
          <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-r from-primary-950/95 via-primary-900/85 to-primary-800/70" />
        <div className="container-custom relative z-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-300">Blog</p>
          <h1 className="mt-3 text-4xl font-extrabold text-white md:text-5xl">Latest articles</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/75">
            Published insights from the AppZ Makers team.
          </p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center">
            <input
              type="text"
              placeholder="Search articles..."
              className="input-field max-w-md"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {categories.length > 2 && (
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${category === c
                      ? 'bg-primary-700 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>

          {filtered.length === 0 ? (
            <p className="text-muted">No published articles yet.</p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((blog) => (
                <Link key={blog.id} to={`/blog/${blog.slug}`} className="card group overflow-hidden">
                  <img
                    src={resolveMediaUrl(blog.thumbnail) || DEFAULT_HERO}
                    alt=""
                    className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary-700">
                      {blog.category && <span>{blog.category}</span>}
                      {blog.reading_time && <span className="text-gray-400">· {blog.reading_time}</span>}
                    </div>
                    <h3 className="mt-2 font-bold text-primary-900 line-clamp-2">{blog.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-muted">{blog.description}</p>
                    {blog.published_at && (
                      <p className="mt-3 text-xs text-gray-400">{formatDate(blog.published_at)}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function BlogDetailPage() {
  const { slug } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ['blog', slug],
    queryFn: () => publicApi.getBlog(slug),
  });

  if (isLoading) return <PageLoader />;
  const blog = data?.data;
  if (!blog) {
    return (
      <div className="container-custom py-24 text-center">
        <h1 className="text-2xl font-bold">Article not found</h1>
        <Link to="/blog" className="btn-primary mt-6 inline-flex">Back to blog</Link>
      </div>
    );
  }

  const banner =
    resolveMediaUrl(blog.bannerImage || blog.banner_image) ||
    resolveMediaUrl(blog.coverImage || blog.thumbnail) ||
    DEFAULT_HERO;

  return (
    <>
      <Helmet>
        <title>{`${blog.title} | Blog`}</title>
      </Helmet>
      <section className="relative overflow-hidden bg-primary-900 py-20">
        <img src={banner} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary-950/95 via-primary-900/85 to-primary-800/70" />
        <div className="container-custom relative z-10 max-w-4xl">
          <Link to="/blog" className="text-sm font-semibold text-white/70 hover:text-white">← All articles</Link>
          {blog.category && (
            <span className="mt-4 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
              {blog.category}
            </span>
          )}
          <h1 className="mt-4 text-4xl font-extrabold text-white">{blog.title}</h1>
          <p className="mt-4 text-lg text-white/75">{blog.description}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-white/70">
            {blog.published_at && <span>{formatDate(blog.published_at)}</span>}
            {blog.reading_time && <span>{blog.reading_time}</span>}
            {blog.author?.fullName && <span>{blog.author.fullName}</span>}
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom max-w-4xl">
          <RichHtml html={blog.content} />
          {blog.tags?.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {blog.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  {tag}
                </span>
              ))}
            </div>
          )}
          {blog.relatedPosts?.length > 0 && (
            <div className="mt-12">
              <h3 className="mb-6 text-2xl font-bold">Related posts</h3>
              <div className="grid gap-4 md:grid-cols-3">
                {blog.relatedPosts.map((p) => (
                  <Link key={p.id} to={`/blog/${p.slug}`} className="card overflow-hidden">
                    {(p.coverImage || p.thumbnail) && (
                      <img
                        src={resolveMediaUrl(p.coverImage || p.thumbnail)}
                        alt=""
                        className="h-28 w-full object-cover"
                      />
                    )}
                    <div className="p-4">
                      <h4 className="font-semibold line-clamp-2">{p.title}</h4>
                    </div>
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
