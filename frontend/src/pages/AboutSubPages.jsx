import { useOutletContext } from 'react-router-dom';
import {
  AboutOverview,
  AboutStatistics,
  AboutJourney,
  AboutMissionVision,
  AboutLeadership,
  AboutBoardOfDirectors,
  AboutAwards,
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

export function AboutLeadershipTeamPage() {
  const { leadershipTeams } = useOutletContext();
  return (
    <AboutLeadership
      teams={leadershipTeams}
      emptyMessage="Leadership mentors will appear here once published."
      searchPlaceholder="Search mentors by name or role…"
    />
  );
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
