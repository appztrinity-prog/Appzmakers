import { useOutletContext } from 'react-router-dom';
import {
  AboutOverview,
  AboutStatistics,
  AboutJourney,
  AboutMissionVision,
  AboutLeadership,
  AboutBoardOfDirectors,
  AboutPartners,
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
  const { leadershipTeams, managementTeam } = useOutletContext();
  return (
    <>
      <AboutLeadership teams={leadershipTeams} team={managementTeam} />
    </>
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

export function AboutPartnersPage() {
  const { partners } = useOutletContext();
  return <AboutPartners partners={partners} />;
}
