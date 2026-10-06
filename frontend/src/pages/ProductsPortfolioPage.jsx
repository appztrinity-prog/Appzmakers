import { useMemo, useState } from 'react';
import ProductRequestFormModal from '../components/products/ProductRequestFormModal';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FaArrowRight, FaExternalLinkAlt } from 'react-icons/fa';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import { mapProductToPublic } from '../utils/productMappers';
import { mapServiceToExplorer } from '../utils/serviceMappers';
import { motion } from 'framer-motion';
import heroImg from '../assets/products-hero.jpg';
import FormattedText from '../components/ui/FormattedText';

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
      <section className="relative w-full bg-slate-900 overflow-hidden lg:h-[450px] flex items-center">
        {/* Decorative Chevron Pattern Background */}
        <div 
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='20' viewBox='0 0 40 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10L10 0l10 10 10-10 10 10M0 20l10-10 10 10 10-10 10 10' stroke='%23FFFFFF' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
            backgroundSize: '40px 20px'
          }}
        />
        
        {/* Glow Effects */}
        <div className="absolute top-1/2 left-[25%] -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#48D0B3] opacity-[0.05] blur-[80px] rounded-full pointer-events-none" />
        
        <div className="container-custom w-full relative z-10 grid lg:grid-cols-2 h-full items-center py-16 lg:py-0">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full lg:pr-10"
          >
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-sm font-medium mb-6">
              <Link to="/" className="text-[#48D0B3] hover:text-[#5CE2C6] transition-colors">Home</Link>
              <span className="text-white/50">{'>'}</span>
              <span className="text-white">Products</span>
            </nav>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.1] tracking-tight">
              Our <span className="text-[#48D0B3]">Products</span>
            </h1>
            <p className="mt-6 text-lg text-slate-300 leading-relaxed max-w-lg">
              Software products built and delivered for real client needs. We deliver innovative solutions that help businesses grow.
            </p>
          </motion.div>
        </div>

        {/* Right Side - Image and angled shapes */}
        <div className="hidden lg:block absolute top-0 right-0 w-[55%] h-full z-0 overflow-visible">
          {/* Angled background elements to create the teal/blue ribbon effect */}
          <div className="absolute inset-0 bg-[#48D0B3] z-10" style={{ clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 0 100%)' }} />
          <div className="absolute inset-0 bg-slate-800 z-10" style={{ clipPath: 'polygon(20% 0, 100% 0, 100% 100%, 5% 100%)' }} />
          
          {/* Main Image Container */}
          <div 
            className="absolute inset-0 z-20 bg-slate-100"
            style={{ clipPath: 'polygon(25% 0, 100% 0, 100% 100%, 10% 100%)' }}
          >
            <img 
              src={heroImg} 
              alt="Our Products" 
              className="w-full h-full object-cover"
            />
            {/* Subtle overlay on image to make it look premium */}
            <div className="absolute inset-0 bg-slate-900/10 mix-blend-multiply" />
          </div>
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
                    <FormattedText
                      as="p"
                      variant="short"
                      className="line-clamp-2 text-sm text-gray-600"
                      text={p.shortDescription || p.description}
                    />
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
  const [requestModal, setRequestModal] = useState(null);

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
      <section className="relative w-full bg-slate-900 overflow-hidden py-16 md:py-24">
        <div 
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='20' viewBox='0 0 40 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10L10 0l10 10 10-10 10 10M0 20l10-10 10 10 10-10 10 10' stroke='%23FFFFFF' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
            backgroundSize: '40px 20px'
          }}
        />
        <div className="absolute top-0 right-0 w-1/2 h-full bg-[#48D0B3] opacity-[0.05] blur-[100px] pointer-events-none" />
        
        <div className="container-custom relative z-10 flex flex-col gap-6 md:flex-row md:items-center">
          {product.logo ? (
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white/10 p-3 backdrop-blur-sm border border-white/20 shadow-xl"
            >
              <img src={product.logo} alt="" className="max-h-full max-w-full object-contain" />
            </motion.div>
          ) : null}
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="min-w-0 flex-1"
          >
            <nav className="flex items-center gap-2 text-sm font-medium mb-3">
              <Link to="/products" className="text-[#48D0B3] hover:text-[#5CE2C6] transition-colors">Products</Link>
              <span className="text-white/50">{'>'}</span>
              <span className="text-white truncate">{product.name}</span>
            </nav>
            <h1 className="text-3xl font-extrabold text-white md:text-5xl tracking-tight">{product.name}</h1>
            {product.shortDescription ? (
              <FormattedText
                as="p"
                variant="short"
                className="mt-4 max-w-3xl text-lg text-slate-300"
                text={product.shortDescription}
              />
            ) : null}
            {product.clients.length > 0 ? (
              <p className="mt-4 text-sm font-medium text-[#48D0B3]">
                Trusted by: <span className="text-white">{product.clients.join(' · ')}</span>
              </p>
            ) : null}
          </motion.div>
          {product.demoLink ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <a
                href={product.demoLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#48D0B3] px-6 py-4 text-sm font-bold text-[#061545] shadow-lg shadow-[#48D0B3]/20 transition-all hover:-translate-y-0.5 hover:bg-[#5CE2C6]"
              >
                View Live Demo <FaExternalLinkAlt className="text-xs" />
              </a>
            </motion.div>
          ) : null}
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 className="text-xl font-extrabold text-primary-900">About the product</h2>
            <FormattedText
              className="mt-4 text-gray-600"
              text={product.description}
            />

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

            <div className="rounded-2xl border border-[#E8EEF8] bg-white p-5 shadow-sm">
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-400">
                Get started
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Request a guided demo or place an order — no payment on this site.
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setRequestModal('book_demo')}
                  className="btn-primary w-full"
                >
                  Book Demo
                </button>
                <button
                  type="button"
                  onClick={() => setRequestModal('order_product')}
                  className="inline-flex w-full items-center justify-center rounded-xl border border-primary-200 bg-white px-4 py-3 text-sm font-bold text-primary-800 transition hover:bg-primary-50"
                >
                  Order Product
                </button>
              </div>
            </div>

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

      {product?.id && requestModal ? (
        <ProductRequestFormModal
          open={!!requestModal}
          requestType={requestModal}
          product={{ id: product.id, name: product.name }}
          onClose={() => setRequestModal(null)}
        />
      ) : null}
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
      <section className="relative w-full bg-slate-900 overflow-hidden lg:h-[400px] flex items-center">
        {/* Decorative Chevron Pattern Background */}
        <div 
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='20' viewBox='0 0 40 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10L10 0l10 10 10-10 10 10M0 20l10-10 10 10 10-10 10 10' stroke='%23FFFFFF' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
            backgroundSize: '40px 20px'
          }}
        />
        
        {/* Glow Effects */}
        <div className="absolute top-1/2 left-[25%] -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#48D0B3] opacity-[0.05] blur-[80px] rounded-full pointer-events-none" />
        
        <div className="container-custom w-full relative z-10 grid lg:grid-cols-2 h-full items-center py-12 lg:py-0">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full lg:pr-10"
          >
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-sm font-medium mb-4">
              <Link to="/" className="text-[#48D0B3] hover:text-[#5CE2C6] transition-colors">Home</Link>
              <span className="text-white/50">{'>'}</span>
              <span className="text-white">Portfolio</span>
            </nav>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.1] tracking-tight">
              Our <span className="text-[#48D0B3]">Portfolio</span>
            </h1>
            <p className="mt-4 text-lg text-slate-300 leading-relaxed max-w-lg">
              Explore our successful projects and case studies showcasing digital excellence.
            </p>
          </motion.div>
        </div>

        {/* Right Side - Image and angled shapes */}
        <div className="hidden lg:block absolute top-0 right-0 w-[55%] h-full z-0 overflow-visible">
          {/* Angled background elements to create the teal/blue ribbon effect */}
          <div className="absolute inset-0 bg-[#48D0B3] z-10" style={{ clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 0 100%)' }} />
          <div className="absolute inset-0 bg-slate-800 z-10" style={{ clipPath: 'polygon(20% 0, 100% 0, 100% 100%, 5% 100%)' }} />
          
          {/* Main Image Container */}
          <div 
            className="absolute inset-0 z-20 bg-slate-100"
            style={{ clipPath: 'polygon(25% 0, 100% 0, 100% 100%, 10% 100%)' }}
          >
            <img 
              src={heroImg} 
              alt="Our Portfolio" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-slate-900/10 mix-blend-multiply" />
          </div>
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
      <section className="relative w-full bg-slate-900 overflow-hidden py-16 md:py-24">
        {/* Decorative Chevron Pattern Background */}
        <div 
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='20' viewBox='0 0 40 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10L10 0l10 10 10-10 10 10M0 20l10-10 10 10 10-10 10 10' stroke='%23FFFFFF' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
            backgroundSize: '40px 20px'
          }}
        />
        
        {/* Glow Effects */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#48D0B3] opacity-[0.05] blur-[80px] rounded-full pointer-events-none" />
        
        <div className="container-custom relative z-10 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-4xl"
          >
            {/* Breadcrumb */}
            <nav className="flex items-center justify-center gap-2 text-sm font-medium mb-6">
              <Link to="/portfolio" className="text-[#48D0B3] hover:text-[#5CE2C6] transition-colors">Portfolio</Link>
              <span className="text-white/50">{'>'}</span>
              <span className="text-white truncate">{item.title}</span>
            </nav>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.1] tracking-tight">
              {item.title}
            </h1>
            <p className="mx-auto mt-6 text-xl text-[#48D0B3] font-medium leading-relaxed max-w-2xl">
              {item.technology}
            </p>
          </motion.div>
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
