import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { publicApi, homeApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import SectionTitle from '../components/ui/SectionTitle';
import { resolveMediaUrl } from '../utils/mediaUrl';

export function TeamPage() {
  const { data, isLoading } = useQuery({ queryKey: ['team'], queryFn: () => publicApi.getTeam({ limit: 50 }) });
  if (isLoading) return <PageLoader />;

  return (
    <>
      <section className="bg-gradient-to-r from-primary-800 to-primary-900 py-20">
        <div className="container-custom text-center"><h1 className="text-4xl font-bold text-white">Our Team</h1></div>
      </section>
      <section className="section-padding">
        <div className="container-custom grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {data?.data?.map((m) => (
            <Link key={m.id} to={`/team/${m.slug || m.id}`} className="card p-6 text-center hover:-translate-y-1">
              {m.photo ? (
                <img
                  src={resolveMediaUrl(m.photo)}
                  alt={m.name}
                  className="w-28 h-28 rounded-full mx-auto mb-4 object-cover"
                />
              ) : (
                <div className="w-28 h-28 rounded-full mx-auto mb-4 bg-primary-100 flex items-center justify-center text-3xl font-bold text-primary-700">{(m.name || '?')[0]}</div>
              )}
              <h3 className="font-bold">{m.name}</h3>
              <p className="text-sm text-accent-600">{m.position}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

export function TeamDetailPage() {
  const { slug } = useParams();
  const { data, isLoading } = useQuery({ queryKey: ['team-member', slug], queryFn: () => publicApi.getTeamMember(slug) });
  if (isLoading) return <PageLoader />;
  const m = data?.data;
  if (!m) return <div className="text-center py-20">Not found</div>;

  return (
    <section className="section-padding">
      <div className="container-custom max-w-3xl text-center">
        {m.photo && (
          <img
            src={resolveMediaUrl(m.photo)}
            alt={m.name}
            className="w-40 h-40 rounded-full mx-auto mb-6 object-cover"
          />
        )}
        <h1 className="text-3xl font-bold">{m.name}</h1>
        <p className="text-accent-600 font-semibold mb-6">{m.position}</p>
        <p className="text-gray-600 leading-relaxed">{m.description}</p>
      </div>
    </section>
  );
}

export function FounderPage() {
  const { data, isLoading } = useQuery({ queryKey: ['founder'], queryFn: homeApi.getFounder });
  if (isLoading) return <PageLoader />;
  const { founder, timeline } = data?.data || {};
  if (!founder) return <div className="text-center py-20">Founder info not available</div>;

  return (
    <>
      <section className="bg-gradient-to-r from-primary-800 to-primary-900 py-20">
        <div className="container-custom flex flex-col md:flex-row items-center gap-8">
          {founder.photo && (
            <img
              src={resolveMediaUrl(founder.photo)}
              alt={founder.name}
              className="w-48 h-48 rounded-full object-cover border-4 border-white/20"
            />
          )}
          <div className="text-center md:text-left">
            <h1 className="text-4xl font-bold text-white">{founder.name}</h1>
            <p className="text-accent-400 text-lg">{founder.title}</p>
          </div>
        </div>
      </section>
      <section className="section-padding">
        <div className="container-custom max-w-4xl space-y-12">
          <div><SectionTitle subtitle="Biography" title="About the Founder" align="left" /><p className="text-gray-600">{founder.biography}</p></div>
          <div><SectionTitle subtitle="Journey" title="The Journey" align="left" /><p className="text-gray-600">{founder.journey}</p></div>
          {timeline?.length > 0 && (
            <div>
              <SectionTitle subtitle="Timeline" title="Milestones" align="left" />
              <div className="border-l-2 border-primary-200 pl-8 space-y-6">
                {timeline.map((t) => (
                  <div key={t.id}>
                    <span className="text-primary-700 font-bold">{t.year}</span>
                    <h4 className="font-bold">{t.title}</h4>
                    <p className="text-sm text-gray-600">{t.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
