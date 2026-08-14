import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FaArrowRight, FaExternalLinkAlt } from 'react-icons/fa';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import { mapProductToPublic } from '../utils/productMappers';
import { mapServiceToExplorer } from '../utils/serviceMappers';

export function ProductsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => publicApi.getProducts({ limit: 50, status: 'published' }),
  });

  const products = useMemo(
    () => (data?.data || []).map(mapProductToPublic).filter(Boolean),
    [data]
  );

  if (isLoading) return <PageLoader />;

  return (
    <>
      <section className="bg-gradient-to-r from-primary-800 to-primary-900 py-20">
        <div className="container-custom text-center">
          <h1 className="text-4xl font-bold text-white">Our Products</h1>
          <p className="mx-auto mt-3 max-w-2xl text-white/80">
            Software products built and delivered for real client needs.
          </p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom">
          {products.length === 0 ? (
            <p className="py-16 text-center text-gray-500">No products published yet.</p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <Link
                  key={p.id}
                  to={`/products/${p.slug}`}
                  className="card group overflow-hidden transition hover:-translate-y-1"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                    {p.screenshot || p.logo ? (
                      <img
                        src={p.screenshot || p.logo}
                        alt={p.name}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-slate-400">
                        No screenshot
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="mb-3 flex items-center gap-3">
                      {p.logo ? (
                        <img src={p.logo} alt="" className="h-8 w-8 rounded object-contain" />
                      ) : null}
                      <h3 className="text-lg font-bold text-primary-900">{p.name}</h3>
                    </div>
                    <p className="line-clamp-2 text-sm text-gray-600">
                      {p.shortDescription || p.description}
                    </p>
                    {p.clients.length > 0 && (
                      <p className="mt-3 text-xs font-medium text-slate-500">
                        Clients: {p.clients.slice(0, 3).join(', ')}
                        {p.clients.length > 3 ? ` +${p.clients.length - 3}` : ''}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function ProductDetailPage() {
  const { slug } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => publicApi.getProduct(slug),
    enabled: !!slug,
  });

  const { data: servicesData } = useQuery({
    queryKey: ['services-explorer'],
    queryFn: () => publicApi.getServices({ limit: 50, status: 'active' }),
  });

  const product = useMemo(() => mapProductToPublic(data?.data), [data]);

  const relatedServices = useMemo(() => {
    const keys = product?.relatedServices || [];
    if (!keys.length) return [];
    return (servicesData?.data || [])
      .map((s) => mapServiceToExplorer(s))
      .filter(
        (s) =>
          keys.includes(s.id) ||
          keys.includes(s.slug) ||
          keys.some((k) => s.slug?.includes(String(k)))
      );
  }, [product, servicesData]);

  if (isLoading) return <PageLoader />;
  if (!product) {
    return (
      <div className="container-custom py-28 text-center">
        <h1 className="text-2xl font-bold text-primary-900">Product not found</h1>
        <Link to="/products" className="btn-primary mt-6 inline-flex">
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <>
      <section className="bg-gradient-to-r from-primary-800 to-primary-900 py-16 md:py-20">
        <div className="container-custom flex flex-col gap-6 md:flex-row md:items-center">
          {product.logo ? (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/10 p-3">
              <img src={product.logo} alt="" className="max-h-full max-w-full object-contain" />
            </div>
          ) : null}
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-bold text-white md:text-4xl">{product.name}</h1>
            {product.shortDescription ? (
              <p className="mt-2 max-w-3xl text-white/80">{product.shortDescription}</p>
            ) : null}
            {product.clients.length > 0 ? (
              <p className="mt-3 text-sm text-white/70">
                Used by: {product.clients.join(' · ')}
              </p>
            ) : null}
          </div>
          {product.demoLink ? (
            <a
              href={product.demoLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-primary-800"
            >
              View Demo <FaExternalLinkAlt className="text-xs" />
            </a>
          ) : null}
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 className="text-xl font-extrabold text-primary-900">About the product</h2>
            <p className="mt-4 whitespace-pre-line text-gray-600 leading-relaxed">
              {product.description}
            </p>

            {product.screenshots.length > 0 && (
              <div className="mt-10">
                <h3 className="mb-4 text-lg font-bold text-primary-900">Screenshots</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {product.screenshots.map((src) => (
                    <img
                      key={src}
                      src={src}
                      alt={`${product.name} screenshot`}
                      className="rounded-2xl border border-[#E8EEF8] shadow-sm"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-6">
            {product.clients.length > 0 && (
              <div className="rounded-2xl border border-[#E8EEF8] bg-white p-5 shadow-sm">
                <h3 className="text-sm font-bold uppercase tracking-wide text-slate-400">Clients</h3>
                <ul className="mt-3 space-y-2">
                  {product.clients.map((client) => (
                    <li key={client} className="rounded-lg bg-canvas px-3 py-2 text-sm font-semibold text-primary-900">
                      {client}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {relatedServices.length > 0 && (
              <div className="rounded-2xl border border-[#E8EEF8] bg-white p-5 shadow-sm">
                <h3 className="text-sm font-bold uppercase tracking-wide text-slate-400">
                  Related services
                </h3>
                <ul className="mt-3 space-y-2">
                  {relatedServices.map((s) => (
                    <li key={s.id}>
                      <Link
                        to={`/services/${s.slug}`}
                        className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-primary-800 hover:bg-primary-50"
                      >
                        {s.title}
                        <FaArrowRight className="text-[10px]" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {product.demoLink && (
              <a
                href={product.demoLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary inline-flex w-full items-center justify-center gap-2"
              >
                Open live demo <FaExternalLinkAlt className="text-xs" />
              </a>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}

export function PortfolioPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const { data: cats } = useQuery({ queryKey: ['portfolio-cats'], queryFn: publicApi.getPortfolioCategories });
  const { data, isLoading } = useQuery({
    queryKey: ['portfolio', search, category],
    queryFn: () => publicApi.getPortfolio({ search, category_id: category, limit: 50 }),
  });

  if (isLoading) return <PageLoader />;
  const items = data?.data || [];

  return (
    <>
      <section className="bg-gradient-to-r from-primary-800 to-primary-900 py-20">
        <div className="container-custom text-center">
          <h1 className="text-4xl font-bold text-white">Portfolio</h1>
        </div>
      </section>
      <section className="section-padding">
        <div className="container-custom">
          <div className="mb-8 flex flex-wrap gap-4">
            <input
              type="text"
              placeholder="Search..."
              className="input-field max-w-xs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="input-field max-w-xs"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {cats?.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Link key={item.id} to={`/portfolio/${item.slug}`} className="card group overflow-hidden">
                {item.thumbnail && (
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="h-48 w-full object-cover transition-transform group-hover:scale-105"
                  />
                )}
                <div className="p-5">
                  <h3 className="font-bold">{item.title}</h3>
                  <p className="text-sm text-accent-600">{item.technology}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function PortfolioDetailPage() {
  const { slug } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ['portfolio-item', slug],
    queryFn: () => publicApi.getPortfolioItem(slug),
  });
  if (isLoading) return <PageLoader />;
  const item = data?.data;
  if (!item) return <div className="py-20 text-center">Not found</div>;

  return (
    <>
      <section className="bg-gradient-to-r from-primary-800 to-primary-900 py-20">
        <div className="container-custom">
          <h1 className="text-4xl font-bold text-white">{item.title}</h1>
          <p className="mt-2 text-white/80">{item.technology}</p>
        </div>
      </section>
      <section className="section-padding">
        <div className="container-custom">
          <p className="mb-8 max-w-3xl text-gray-600">{item.description}</p>
          <div className="grid gap-4 md:grid-cols-2">
            {item.gallery?.map((g) => (
              <img key={g.id} src={g.image_url} alt={g.caption} className="rounded-xl shadow-lg" />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
