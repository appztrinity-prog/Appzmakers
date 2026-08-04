import { useOutletContext } from 'react-router-dom';
import {
  AboutOverview,
  AboutStatistics,
  AboutJourney,
  AboutMissionVision,
  AboutLeadership,
  AboutBoardOfDirectors,
  AboutTeam,
  AboutAwards,
} from '../components/about';

export function AboutOverviewPage() {
  const { sections, achievements } = useOutletContext();
  return (
    <>
      <AboutOverview sections={sections} />
      <AboutStatistics stats={achievements} />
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
  const { managementTeam } = useOutletContext();
  return (
    <>
      <AboutLeadership team={managementTeam} />
    </>
  );
}

export function AboutBoardOfDirectorsPage() {
  const { boardOfDirectors } = useOutletContext();
  return <AboutBoardOfDirectors board={boardOfDirectors} />;
}

export function AboutAwardsPage() {
  const { awards } = useOutletContext();
  return <AboutAwards awards={awards} />;
}

export function AboutTeamPage() {
  const { team } = useOutletContext();
  return <AboutTeam team={team} />;
}
