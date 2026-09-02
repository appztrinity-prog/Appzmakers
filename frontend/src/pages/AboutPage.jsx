import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { Outlet } from 'react-router-dom';
import { homeApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import { AboutHero, AboutStickyNav } from '../components/about';

/**
 * Enterprise About Us page.
 * Dynamic sections resolve from CMS mock collections via homeApi.getAbout().
 * Footer is provided by Layout.
 */
export default function AboutPage() {
  const { data, isLoading } = useQuery({ queryKey: ['about'], queryFn: homeApi.getAbout });

  if (isLoading) return <PageLoader />;

  const {
    sections,
    timeline,
    achievements,
    managementTeam,
    awards,
    gallery,
    boardOfDirectors,
    branches,
  } = data?.data || {};

  return (
    <>
      <Helmet>
        <title>About AppZ Makers | Enterprise Software Company</title>
        <meta
          name="description"
          content="Learn about AppZ Makers — our mission, leadership, AppZ Family teams, journey, and the technology behind enterprise digital products."
        />
      </Helmet>

      <AboutHero />
      <AboutStickyNav />
      <Outlet context={data?.data || {}} />
    </>
  );
}
