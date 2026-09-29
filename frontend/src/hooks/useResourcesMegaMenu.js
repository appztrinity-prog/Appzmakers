import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { publicApi } from '../api/services';
import { resourcesCategories, resourcesQuickLinks } from '../data/resourcesMenuData';

const ITEM_LIMIT = 8;

function excerpt(text, max = 90) {
  const value = String(text || '').replace(/<[^>]+>/g, '').trim();
  if (!value) return '';
  if (value.length <= max) return value;
  return `${value.slice(0, max).trim()}…`;
}

function formatEventDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function mapBlogItem(blog) {
  const slug = blog.slug || String(blog.id);
  return {
    title: blog.title || 'Untitled article',
    desc: excerpt(blog.excerpt || blog.description || blog.category) || 'Read the latest from AppZ Makers.',
    path: `/blog/${slug}`,
  };
}

function mapEventItem(event) {
  const slug = event.slug || String(event.id);
  const date = formatEventDate(event.event_date || event.startDate);
  const venue = event.venue || event.location || '';
  const desc = [date, venue, excerpt(event.shortDescription || event.short_description || event.description, 70)]
    .filter(Boolean)
    .join(' · ');
  return {
    title: event.title || event.name || 'Untitled event',
    desc: desc || 'Join this AppZ Makers event.',
    path: `/events/${slug}`,
  };
}

function withStaticPaths(category) {
  return {
    ...category,
    items: (category.items || []).map((item, index) => ({
      ...item,
      path: item.path || `${category.ctaPath || '/blog'}#${category.id}-${index}`,
    })),
  };
}

const STATIC_CATEGORIES = resourcesCategories.map(withStaticPaths);
const STATIC_QUICK_LINKS = resourcesQuickLinks;

export function useResourcesMegaMenu() {
  const blogsQuery = useQuery({
    queryKey: ['resources-menu-blogs'],
    queryFn: () => publicApi.getBlogs({ limit: ITEM_LIMIT }),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const upcomingQuery = useQuery({
    queryKey: ['resources-menu-events-upcoming'],
    queryFn: () => publicApi.getUpcomingEvents({ limit: ITEM_LIMIT }),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const upcoming = upcomingQuery.data?.data || [];
  const pastQuery = useQuery({
    queryKey: ['resources-menu-events-past'],
    queryFn: () => publicApi.getPastEvents({ limit: ITEM_LIMIT }),
    staleTime: 5 * 60 * 1000,
    enabled: upcomingQuery.isSuccess && upcoming.length === 0,
    retry: 1,
  });

  return useMemo(() => {
    const blogs = (blogsQuery.data?.data || []).map(mapBlogItem);
    const events = (upcoming.length ? upcoming : pastQuery.data?.data || []).map(mapEventItem);

    const liveCategories = [];
    if (blogs.length) {
      liveCategories.push({
        id: 'blogs',
        label: 'Blogs',
        icon: 'FaBookOpen',
        heading: 'Latest articles',
        description: 'Published insights from the AppZ Makers team.',
        items: blogs,
        ctaLabel: 'View All Blogs',
        ctaPath: '/blog',
      });
    }
    if (events.length) {
      liveCategories.push({
        id: 'events',
        label: 'Events',
        icon: 'FaCalendarDays',
        heading: upcoming.length ? 'Upcoming events' : 'Events',
        description: upcoming.length
          ? 'Workshops, webinars, and community programs.'
          : 'Recent AppZ Makers events and recordings.',
        items: events,
        ctaLabel: 'View All Events',
        ctaPath: '/events',
      });
    }

    const isLoading = blogsQuery.isLoading || upcomingQuery.isLoading || pastQuery.isLoading;
    // Always keep Resources available. Prefer live CMS data; fall back to static menu
    // when the API is empty/unreachable (common on first Vercel deploy).
    const categories = liveCategories.length ? liveCategories : STATIC_CATEGORIES;
    const quickLinks = liveCategories.length
      ? [
          ...(blogs.length ? [{ label: 'Blogs', path: '/blog' }] : []),
          ...(events.length ? [{ label: 'Events', path: '/events' }] : []),
        ]
      : STATIC_QUICK_LINKS;

    return {
      categories,
      quickLinks,
      hasResources: true,
      defaultPath: blogs.length ? '/blog' : events.length ? '/events' : '/blog',
      isLoading,
    };
  }, [
    blogsQuery.data,
    blogsQuery.isLoading,
    upcomingQuery.data,
    upcomingQuery.isLoading,
    upcoming.length,
    pastQuery.data,
    pastQuery.isLoading,
  ]);
}
