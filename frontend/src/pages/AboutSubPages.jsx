import { Link, useOutletContext, useParams } from 'react-router-dom';
import {
  AboutOverview,
  AboutStatistics,
  AboutJourney,
  AboutMissionVision,
  AboutLeadership,
  AboutMentorProfile,
  AboutBoardOfDirectors,
  AboutAwards,
  AboutAwardProfile,
  findAwardByParam,
  AboutPartners,
  AboutPartnerProfile,
  findPartnerByParam,
  AboutTestimonials,
} from '../components/about';

export function AboutOverviewPage() {
  const { sections, achievements, testimonials } = useOutletContext();
  return (
    <>
      <AboutOverview sections={sections} />
      <AboutStatistics stats={achievements} />
      <AboutTestimonials testimonials={testimonials} />
    </>
  );
}

export function AboutCompanyInfoPage() {
  const { sections, timeline } = useOutletContext();
  return (
    <>
      <AboutJourney timeline={timeline} />
      <AboutMissionVision sections={sections} />
    </>
  );
}

export function AboutCompanyLeadershipPage() {
  const { executiveTeams } = useOutletContext();
  return (
    <AboutLeadership
      teams={executiveTeams}
      sectionId="company-leadership"
      layout="people"
      profileBasePath="/about/company-leadership"
      cardEyebrow="Leadership"
      badge="Leadership team"
      title="Leadership team"
      emptyMessage="Leadership team members will appear here once published."
      searchPlaceholder="Search leaders by name or role…"
    />
  );
}

export function AboutExecutiveDetailPage() {
  const { slug } = useParams();
  const { executiveTeams } = useOutletContext();
  const leader = (executiveTeams || []).find(
    (item) => String(item.slug) === String(slug) || String(item.id) === String(slug)
  );

  if (!leader) {
    return (
      <section className="section-padding bg-[#F8FAFC]">
        <div className="container-custom text-center">
          <p className="text-slate-500">This leadership profile is not available.</p>
          <Link to="/about/company-leadership" className="mt-4 inline-block font-semibold text-[#0c2e8a]">
            Back to Leadership team
          </Link>
        </div>
      </section>
    );
  }

  return (
    <AboutMentorProfile
      mentor={leader}
      listPath="/about/company-leadership"
      listLabel="Leadership team"
      eyebrow="Leadership team"
      showTopics={false}
    />
  );
}

export function AboutLeadershipTeamPage() {
  const { leadershipTeams } = useOutletContext();
  return (
    <AboutLeadership
      teams={leadershipTeams}
      badge="Our mentors"
      title="Our mentors"
      emptyMessage="Mentors will appear here once published."
      searchPlaceholder="Search mentors by name or role…"
    />
  );
}

export function AboutMentorDetailPage() {
  const { slug } = useParams();
  const { leadershipTeams } = useOutletContext();
  const mentor = (leadershipTeams || []).find(
    (item) => String(item.slug) === String(slug) || String(item.id) === String(slug)
  );

  if (!mentor) {
    return (
      <section className="section-padding bg-[#F8FAFC]">
        <div className="container-custom text-center">
          <p className="text-slate-500">This mentor profile is not available.</p>
          <Link to="/about/leadership-team" className="mt-4 inline-block font-semibold text-[#0c2e8a]">
            Back to Our mentors
          </Link>
        </div>
      </section>
    );
  }

  return <AboutMentorProfile mentor={mentor} />;
}

export function AboutBoardOfDirectorsPage() {
  const { boardOfDirectors, directors } = useOutletContext();
  const list = boardOfDirectors || directors || [];
  return <AboutBoardOfDirectors director={list[0] || null} board={list} />;
}

export function AboutAwardsPage() {
  const { awards } = useOutletContext();
  return <AboutAwards awards={awards} />;
}

export function AboutAwardDetailPage() {
  const { slug } = useParams();
  const { awards } = useOutletContext();
  const award = findAwardByParam(awards, slug);

  if (!award) {
    return (
      <section className="section-padding bg-[#F8FAFC]">
        <div className="container-custom text-center">
          <p className="text-slate-500">This award or participant profile is not available.</p>
          <Link to="/about/awards" className="mt-4 inline-block font-semibold text-[#0c2e8a]">
            Back to Awards and Participants
          </Link>
        </div>
      </section>
    );
  }

  return <AboutAwardProfile award={award} />;
}

export function AboutPartnersPage() {
  const { partners } = useOutletContext();
  return <AboutPartners partners={partners} />;
}

export function AboutPartnerDetailPage() {
  const { slug } = useParams();
  const { partners } = useOutletContext();
  const partner = findPartnerByParam(partners, slug);

  if (!partner) {
    return (
      <section className="section-padding bg-[#F8FAFC]">
        <div className="container-custom text-center">
          <p className="text-slate-500">This partner profile is not available.</p>
          <Link to="/about/partners" className="mt-4 inline-block font-semibold text-[#0c2e8a]">
            Back to Our Partners
          </Link>
        </div>
      </section>
    );
  }

  return <AboutPartnerProfile partner={partner} />;
}
