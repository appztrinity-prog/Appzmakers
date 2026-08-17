import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';

const SLUG_ALIASES = {
  privacy: 'privacy-policy',
  'privacy-policy': 'privacy-policy',
  terms: 'terms',
  'terms-conditions': 'terms',
  'terms-and-conditions': 'terms',
};

function formatLegalHtml(content = '') {
  const text = String(content || '').trim();
  if (!text) return '';
  if (/<[a-z][\s\S]*>/i.test(text)) return text;
  return text
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      if (!lines.length) return '';
      const [heading, ...rest] = lines;
      if (rest.length === 0) {
        return `<p>${heading}</p>`;
      }
      return `<h2>${heading}</h2><p>${rest.join('<br/>')}</p>`;
    })
    .join('');
}

export default function LegalPage({ slug: slugProp }) {
  const { slug: slugParam } = useParams();
  const rawSlug = slugProp || slugParam || '';
  const slug = SLUG_ALIASES[rawSlug] || rawSlug;

  const { data, isLoading, isError } = useQuery({
    queryKey: ['legal-page', slug],
    queryFn: () => publicApi.getLegalPage(slug),
    enabled: Boolean(slug),
  });

  if (isLoading) return <PageLoader />;

  const page = data?.data;
  if (isError || !page) {
    return (
      <section className="section-padding">
        <div className="container-custom max-w-3xl text-center">
          <h1 className="text-3xl font-bold text-primary-900">Page not found</h1>
          <p className="mt-3 text-muted">This legal page is not available yet.</p>
          <Link to="/" className="btn-primary mt-6 inline-flex">
            Back to home
          </Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <Helmet>
        <title>{`${page.title} | AppZ Makers`}</title>
      </Helmet>
      <section className="bg-gradient-to-r from-primary-800 to-primary-900 py-16 md:py-20">
        <div className="container-custom max-w-4xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-300">Legal</p>
          <h1 className="mt-3 text-4xl font-extrabold text-white">{page.title}</h1>
        </div>
      </section>
      <section className="section-padding">
        <div className="container-custom max-w-4xl">
          <div
            className="prose max-w-none text-gray-700 prose-headings:text-primary-900 prose-p:leading-relaxed"
            dangerouslySetInnerHTML={{ __html: formatLegalHtml(page.content) }}
          />
        </div>
      </section>
    </>
  );
}
