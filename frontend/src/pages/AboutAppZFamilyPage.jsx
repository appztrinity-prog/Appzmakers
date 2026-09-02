import { useOutletContext } from 'react-router-dom';
import { AboutLeadership } from '../components/about';

export function AboutAppZFamilyPage() {
  const { appzFamilyTeams } = useOutletContext();
  return (
    <AboutLeadership
      teams={appzFamilyTeams}
      sectionId="appz-family"
      badge="AppZ Family"
      title="The teams behind AppZ Makers"
      emptyMessage="AppZ Family teams will appear here once published."
      searchPlaceholder="Search teams or members by name or role…"
    />
  );
}
