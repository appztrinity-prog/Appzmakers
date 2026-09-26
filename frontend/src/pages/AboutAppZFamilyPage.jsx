import { Link, useOutletContext, useParams } from 'react-router-dom';
import { AboutLeadership } from '../components/about';
import { resolveMediaUrl } from '../utils/mediaUrl';

function PersonCard({ name, position, photo, badge }) {
  const img = resolveMediaUrl(photo);
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg shadow-primary-900/5">
      <div className="relative bg-slate-100">
        {img ? (
          <img src={img} alt={name} className="h-64 w-full object-cover object-top" />
        ) : (
          <div className="flex h-64 items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-5xl font-bold text-slate-400">
            {(name || '?').charAt(0).toUpperCase()}
          </div>
        )}
        {badge ? (
          <span className="absolute left-3 top-3 rounded-full bg-[#0F4ED8] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow">
            {badge}
          </span>
        ) : null}
      </div>
      <div className="p-5">
        <h3 className="font-bold text-[#0A1F44]">{name}</h3>
        {position ? <p className="mt-1 text-sm font-semibold text-[#0F4ED8]">{position}</p> : null}
      </div>
    </article>
  );
}

export function AboutAppZFamilyPage() {
  const { appzFamilyTeams } = useOutletContext();
  return (
    <AboutLeadership
      teams={appzFamilyTeams}
      sectionId="appz-family"
      badge="AppZ Family"
      title="The teams behind AppZ Makers"
      emptyMessage="AppZ Family teams will appear here once published."
      searchPlaceholder="Search teams by name…"
      teamCards
    />
  );
}

export function AboutAppZFamilyTeamPage() {
  const { slug } = useParams();
  const { appzFamilyTeams } = useOutletContext();
  const team = (appzFamilyTeams || []).find(
    (item) => String(item.slug) === String(slug) || String(item.id) === String(slug)
  );

  if (!team) {
    return (
      <section className="section-padding bg-[#F8FAFC]">
        <div className="container-custom text-center">
          <p className="text-slate-500">This team is not available.</p>
          <Link to="/about/appz-family" className="mt-4 inline-block font-semibold text-[#0F4ED8]">
            Back to AppZ Family
          </Link>
        </div>
      </section>
    );
  }

  const logo = resolveMediaUrl(team.logo);
  const members = team.members || [];

  return (
    <section className="section-padding bg-[#F8FAFC]">
      <div className="container-custom">
        <Link to="/about/appz-family" className="inline-flex text-sm font-semibold text-[#0F4ED8] hover:underline">
          ← AppZ Family
        </Link>

        <div className="mt-6 flex items-center gap-4">
          {logo ? (
            <img src={logo} alt="" className="h-16 w-16 rounded-2xl border border-slate-100 object-cover shadow-sm" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-200 text-2xl font-bold text-slate-500">
              {(team.name || '?').charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#34D399]">AppZ Family</p>
            <h1 className="text-3xl font-bold text-[#0A1F44]">{team.name}</h1>
          </div>
        </div>

        {team.description ? (
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600">{team.description}</p>
        ) : null}

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.lead_name ? (
            <PersonCard
              name={team.lead_name}
              position={team.lead_position || 'Team Lead'}
              photo={team.lead_image}
              badge="Lead"
            />
          ) : null}
          {members.map((member, index) => (
            <PersonCard
              key={member.id || `${team.id}-m-${index}`}
              name={member.name}
              position={member.position}
              photo={member.image}
            />
          ))}
        </div>

        {!team.lead_name && members.length === 0 ? (
          <p className="mt-8 text-slate-500">Member details will appear here once they are added.</p>
        ) : null}
      </div>
    </section>
  );
}
