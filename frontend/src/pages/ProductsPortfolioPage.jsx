import { useMemo, useState } from 'react';
import ProductRequestFormModal from '../components/products/ProductRequestFormModal';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  FaArrowRight,
  FaExternalLinkAlt,
  FaPlay,
  FaImages,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaShieldAlt,
  FaCheckCircle,
  FaStar,
  FaRocket,
  FaExpand,
  FaUsers,
  FaLaptopCode,
  FaSearch,
} from 'react-icons/fa';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import { mapProductToPublic } from '../utils/productMappers';
import { mapServiceToExplorer } from '../utils/serviceMappers';
import { motion, AnimatePresence } from 'framer-motion';
import FormattedText from '../components/ui/FormattedText';
import { homeApi } from '../api/services';
import { normalizePublicSettings } from '../api/mappers';
import { resolveMediaUrl } from '../utils/mediaUrl';
import YouTubeEmbed, { getYouTubeEmbedUrl } from '../components/ui/YouTubeEmbed';

export function ProductsPage() {
  const [search, setSearch] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  const [clientFilter, setClientFilter] = useState('');
  const [highlightFilter, setHighlightFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => publicApi.getProducts({ limit: 50, status: 'published' }),
  });

  const { data: servicesData } = useQuery({
    queryKey: ['services-explorer'],
    queryFn: () => publicApi.getServices({ limit: 50, status: 'active' }),
  });

  const { data: settingsRes } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });
  const settings = normalizePublicSettings(settingsRes);
  const heroBannerSrc = resolveMediaUrl(settings?.pageBanners?.products);

  const products = useMemo(
    () => (data?.data || []).map(mapProductToPublic).filter(Boolean),
    [data]
  );

  // Map service id/slug/title -> readable label
  const serviceLabelMap = useMemo(() => {
    const map = new Map();
    (servicesData?.data || []).forEach((s) => {
      const label = s.title || s.name;
      if (!label) return;
      if (s.id !== undefined) map.set(String(s.id), label);
      if (s.slug) map.set(String(s.slug), label);
      map.set(label.toLowerCase(), label);
    });
    return map;
  }, [servicesData]);

  const filterOptions = useMemo(() => {
    const servicesSet = new Set();
    const clientsSet = new Set();

    products.forEach((p) => {
      (p.relatedServices || []).forEach((svc) => {
        const key = String(svc || '').trim();
        if (!key) return;
        const label = serviceLabelMap.get(key) || serviceLabelMap.get(key.toLowerCase()) || key;
        servicesSet.add(label);
      });
      (p.clients || []).forEach((c) => {
        const name = String(c || '').trim();
        if (name) clientsSet.add(name);
      });
    });

    return {
      services: Array.from(servicesSet).sort((a, b) => a.localeCompare(b)),
      clients: Array.from(clientsSet).sort((a, b) => a.localeCompare(b)),
    };
  }, [products, serviceLabelMap]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (q) {
        const haystack = [
          p.name,
          p.shortDescription,
          p.description,
          ...(p.clients || []),
          ...(p.features || []).map((f) => `${f.title} ${f.description}`),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (serviceFilter) {
        const productServices = (p.relatedServices || []).map((svc) => {
          const key = String(svc || '').trim();
          return serviceLabelMap.get(key) || serviceLabelMap.get(key.toLowerCase()) || key;
        });
        if (!productServices.some((label) => label.toLowerCase() === serviceFilter.toLowerCase())) {
          return false;
        }
      }

      if (clientFilter) {
        if (
          !(p.clients || []).some(
            (c) => String(c || '').trim().toLowerCase() === clientFilter.toLowerCase()
          )
        ) {
          return false;
        }
      }

      if (highlightFilter === 'featured' && !p.isFeatured) return false;
      if (highlightFilter === 'video' && !(p.videoUrl || p.video_url)) return false;
      if (highlightFilter === 'demo' && !p.demoLink) return false;

      return true;
    });
  }, [products, search, serviceFilter, clientFilter, highlightFilter, serviceLabelMap]);

  const hasActiveFilters = Boolean(search.trim() || serviceFilter || clientFilter || highlightFilter);

  const resetFilters = () => {
    setSearch('');
    setServiceFilter('');
    setClientFilter('');
    setHighlightFilter('');
  };

  if (isLoading) return <PageLoader />;

  return (
    <>
      <section className="relative w-full bg-[#0c2e8a] overflow-hidden lg:h-[450px] flex items-center">
        {/* Decorative Chevron Pattern Background */}
        <div 
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='20' viewBox='0 0 40 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10L10 0l10 10 10-10 10 10M0 20l10-10 10 10 10-10 10 10' stroke='%23FFFFFF' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
            backgroundSize: '40px 20px'
          }}
        />
        
        {/* Glow Effects */}
        <div className="absolute top-1/2 left-[25%] -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#50d8af] opacity-[0.05] blur-[80px] rounded-full pointer-events-none" />
        
        <div className="container-custom w-full relative z-10 grid lg:grid-cols-2 h-full items-center py-16 lg:py-0">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full lg:pr-10"
          >
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-sm font-medium mb-6">
              <Link to="/" className="text-[#50d8af] hover:brightness-110 transition-colors">Home</Link>
              <span className="text-[#D8E5F2]/50">{'>'}</span>
              <span className="text-[#FFFFFF]">Products</span>
            </nav>

            {/* Label */}
            <div className="inline-block rounded-full border border-[#50d8af] px-4 py-1.5 mb-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#50d8af]">
                PRODUCTS
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.1] tracking-tight">
              Our <span className="text-[#50d8af]">Products</span>
            </h1>
            <p className="mt-6 text-lg text-slate-300 leading-relaxed max-w-lg">
              Software products built and delivered for real client needs. We deliver innovative solutions that help businesses grow.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/quotation"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#50d8af] px-6 py-3.5 text-sm font-bold text-[#0c2e8a] shadow-lg shadow-[#50d8af]/20 transition-all hover:-translate-y-0.5 hover:brightness-105"
              >
                Let&apos;s Work Together <FaArrowRight className="text-xs" />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Right Side - Image and angled shapes */}
        <div className="hidden lg:block absolute top-0 right-0 w-[55%] h-full z-0 overflow-visible">
          {/* Angled background elements to create the teal/blue ribbon effect */}
          <div className="absolute inset-0 bg-[#50d8af] z-10" style={{ clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 0 100%)' }} />
          <div className="absolute inset-0 bg-[#0c2e8a] z-10" style={{ clipPath: 'polygon(20% 0, 100% 0, 100% 100%, 5% 100%)' }} />
          
          {/* Main Image Container */}
          <div 
            className="absolute inset-0 z-20 bg-[#0c2e8a]"
            style={{ clipPath: 'polygon(25% 0, 100% 0, 100% 100%, 10% 100%)' }}
          >
            {heroBannerSrc ? (
              <img 
                src={heroBannerSrc} 
                alt="Our Products" 
                className="w-full h-full object-cover"
              />
            ) : null}
            {/* Subtle overlay on image to make it look premium */}
            <div className="absolute inset-0 bg-[#0c2e8a]/20 mix-blend-multiply" />
          </div>
        </div>
      </section>

      <section className="section-padding bg-canvas">
        <div className="container-custom">
          {products.length > 0 && (
            <div className="mb-8 space-y-3">
              <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
                <div className="relative min-w-0 flex-1 lg:max-w-sm">
                  <FaSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
                  <input
                    type="text"
                    className="input-field !pl-10 !pr-9"
                    placeholder="Search products, features, clients…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <FaTimes className="text-xs" />
                    </button>
                  )}
                </div>

                {filterOptions.services.length > 0 && (
                  <select
                    className="input-field w-full lg:w-52"
                    value={serviceFilter}
                    onChange={(e) => setServiceFilter(e.target.value)}
                    aria-label="Filter by service"
                  >
                    <option value="">All Services</option>
                    {filterOptions.services.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                )}

                {filterOptions.clients.length > 0 && (
                  <select
                    className="input-field w-full lg:w-48"
                    value={clientFilter}
                    onChange={(e) => setClientFilter(e.target.value)}
                    aria-label="Filter by client"
                  >
                    <option value="">All Clients</option>
                    {filterOptions.clients.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                )}

                <select
                  className="input-field w-full lg:w-48"
                  value={highlightFilter}
                  onChange={(e) => setHighlightFilter(e.target.value)}
                  aria-label="Filter by product type"
                >
                  <option value="">All Products</option>
                  <option value="featured">Featured Products</option>
                  <option value="video">With Video Demo</option>
                  <option value="demo">With Live Demo</option>
                </select>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-600 transition hover:border-primary-400 hover:text-primary-600 dark:border-slate-700 dark:bg-[#0e1a33] dark:text-slate-300"
                  >
                    <FaTimes className="text-[11px]" /> Reset
                  </button>
                )}
              </div>

              {hasActiveFilters && (
                <p className="text-xs font-medium text-slate-500">
                  Showing <strong className="text-primary-900">{filteredProducts.length}</strong> of{' '}
                  {products.length} products
                </p>
              )}
            </div>
          )}

          {products.length === 0 ? (
            <p className="py-16 text-center text-gray-500">No products published yet.</p>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center dark:border-slate-700 dark:bg-[#0e1a33]">
              <p className="text-base font-bold text-primary-900">No products match your search or filters</p>
              <p className="mt-1.5 text-sm text-slate-500">
                Try adjusting your keywords or clearing active filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0c2e8a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#09236b]"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((p) => (
                <Link
                  key={p.id}
                  to={`/products/${p.slug}`}
                  className="card group overflow-hidden transition hover:-translate-y-1"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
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
                    {(p.videoUrl || p.video_url) && (
                      <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 rounded-full bg-rose-600/90 px-2.5 py-1 text-[11px] font-bold text-white shadow backdrop-blur-sm">
                        <FaPlay className="text-[9px]" /> Video Demo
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
  const [activeMediaTab, setActiveMediaTab] = useState('all'); // 'all' | 'video' | 'screenshots'
  const [lightboxIndex, setLightboxIndex] = useState(null);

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

  const hasVideo = !!(product?.videoUrl || product?.video_url);
  const screenshots = product?.screenshots || [];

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
    <div className="bg-[#FAFBFD] dark:bg-slate-950 min-h-screen">
      {/* Modern High-Impact Hero Section */}
      <section className="relative overflow-hidden bg-[#0c2e8a] text-white pt-12 pb-20 lg:pt-16 lg:pb-28">
        {/* Subtle grid pattern background */}
        <div 
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='20' viewBox='0 0 40 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10L10 0l10 10 10-10 10 10M0 20l10-10 10 10 10-10 10 10' stroke='%23FFFFFF' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
            backgroundSize: '40px 20px'
          }}
        />
        {/* Modern glowing blobs */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 w-[500px] h-[500px] bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-[450px] h-[450px] bg-teal-500/10 blur-[130px] rounded-full pointer-events-none" />

        <div className="container-custom relative z-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-6">
            <Link to="/products" className="text-teal-400 hover:text-teal-300 transition-colors">
              Products
            </Link>
            <span>/</span>
            <span className="text-slate-200 truncate">{product.name}</span>
          </nav>

          <div className="grid lg:grid-cols-12 gap-8 items-center">
            {/* Left Col: Badges, Title, Description, CTAs */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                {product.logo ? (
                  <img
                    src={product.logo}
                    alt=""
                    className="h-10 w-10 rounded-xl bg-white p-1.5 shadow-md object-contain"
                  />
                ) : null}
                <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1 text-xs font-semibold text-teal-300">
                  <FaRocket className="text-[10px]" /> Enterprise Software
                </span>
                {hasVideo ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-300">
                    <FaPlay className="text-[9px]" /> Video Available
                  </span>
                ) : null}
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                {product.name}
              </h1>

              {product.shortDescription ? (
                <FormattedText
                  as="p"
                  variant="short"
                  className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl"
                  text={product.shortDescription}
                />
              ) : null}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRequestModal('book_demo')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-400 to-emerald-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-teal-500/25 transition-all hover:scale-[1.02] hover:shadow-teal-500/40 active:scale-[0.98]"
                >
                  Book Live Demo <FaArrowRight className="text-xs" />
                </button>
                {product.demoLink ? (
                  <a
                    href={product.demoLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-5 py-3.5 text-sm font-medium text-slate-200 transition-all hover:bg-slate-800 hover:text-white"
                  >
                    Live Preview <FaExternalLinkAlt className="text-xs text-teal-400" />
                  </a>
                ) : null}
              </div>

              {/* Trusted by Clients ticker/chips */}
              {product.clients.length > 0 ? (
                <div className="pt-4 border-t border-slate-800/80">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Adopted & Trusted By
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.clients.map((client) => (
                      <span
                        key={client}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-300"
                      >
                        <FaCheckCircle className="text-teal-400 text-[11px]" /> {client}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </motion.div>

            {/* Right Col: Interactive Feature Card Preview */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="lg:col-span-5"
            >
              <div className="relative rounded-3xl p-2 bg-gradient-to-b from-white/15 to-white/5 backdrop-blur-xl border border-white/15 shadow-2xl shadow-black/50">
                <div className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-slate-950 group">
                  {screenshots[0] ? (
                    <img
                      src={screenshots[0]}
                      alt={product.name}
                      className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : product.screenshot ? (
                    <img
                      src={product.screenshot}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-slate-400 p-6 text-center">
                      <FaLaptopCode className="text-4xl text-teal-400 mb-2" />
                      <p className="font-semibold text-sm">Enterprise Product Suite</p>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />

                  {/* Play Overlay if video exists */}
                  {hasVideo ? (
                    <a
                      href="#product-media"
                      onClick={() => setActiveMediaTab('video')}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-600 text-white shadow-xl shadow-rose-600/40 transition-transform duration-300 hover:scale-110 active:scale-95">
                        <FaPlay className="text-xl ml-1" />
                      </span>
                    </a>
                  ) : null}

                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white/90">
                    <span className="font-bold drop-shadow">{product.name}</span>
                    {screenshots.length > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-black/60 px-2 py-1 backdrop-blur text-[11px]">
                        <FaImages /> {screenshots.length} Screens
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Main Content Area: Overview First, then Media (Video & Screenshots) & Sidebar */}
      <section id="product-overview" className="py-12 lg:py-16">
        <div className="container-custom">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            {/* Left 8 cols: Overview, Capabilities, Video & Screenshots */}
            <div className="lg:col-span-8 space-y-10">
              {/* Section 1: Product Overview */}
              <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 lg:p-10 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                  Product Overview
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1 mb-6">
                  About {product.name}
                </h2>
                <div className="prose prose-slate dark:prose-invert max-w-none text-slate-600 dark:text-slate-300 leading-relaxed text-base sm:text-[17px]">
                  <FormattedText text={product.description} />
                </div>
              </div>

              {/* Section 2: Core Capabilities & Features (if available) */}
              {product.features && product.features.length > 0 ? (
                <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 lg:p-10 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                    Capabilities
                  </span>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1 mb-6">
                    Core Capabilities & Features
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {product.features.map((f, i) => (
                      <div
                        key={f.id ?? i}
                        className="rounded-2xl border border-slate-100 bg-slate-50/60 p-5 dark:border-slate-800 dark:bg-slate-800/40"
                      >
                        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-base">
                          <FaCheckCircle className="text-teal-500 shrink-0" />
                          <span>{f.title}</span>
                        </div>
                        {f.description ? (
                          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                            {f.description}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Section 3: Video & Screenshots Media Showcase */}
              {(hasVideo || screenshots.length > 0) && (
                <div id="product-media" className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 lg:p-10 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                        Visual Tour
                      </span>
                      <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                        Video Demo & Screenshots
                      </h2>
                    </div>

                    {/* Filter Tabs */}
                    {hasVideo && screenshots.length > 0 && (
                      <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1.5 dark:bg-slate-800 text-xs font-bold self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={() => setActiveMediaTab('all')}
                          className={`rounded-lg px-3 py-1.5 transition ${
                            activeMediaTab === 'all'
                              ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                          }`}
                        >
                          All
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveMediaTab('video')}
                          className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 transition ${
                            activeMediaTab === 'video'
                              ? 'bg-rose-600 text-white shadow-sm'
                              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                          }`}
                        >
                          <FaPlay className="text-[9px]" /> Video
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveMediaTab('screenshots')}
                          className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 transition ${
                            activeMediaTab === 'screenshots'
                              ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                          }`}
                        >
                          <FaImages className="text-[10px]" /> Screens ({screenshots.length})
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Video Showcase: Compact, restrained frame size */}
                  {hasVideo && (activeMediaTab === 'all' || activeMediaTab === 'video') && (
                    <div className="mt-8">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs">
                          <FaPlay className="text-[9px]" />
                        </span>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                          Video Walkthrough
                        </h3>
                      </div>
                      {/* Constrained max width so video is not overly massive */}
                      <div className="max-w-2xl mx-auto overflow-hidden rounded-2xl border border-slate-200/80 shadow-md dark:border-slate-800">
                        <YouTubeEmbed
                          url={product.videoUrl || product.video_url}
                          title={`${product.name} Video Demo`}
                          className="border-0 shadow-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* Screenshots Gallery */}
                  {screenshots.length > 0 && (activeMediaTab === 'all' || activeMediaTab === 'screenshots') && (
                    <div className={`${hasVideo && activeMediaTab === 'all' ? 'mt-10 pt-8 border-t border-slate-100 dark:border-slate-800' : 'mt-8'}`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 text-xs">
                            <FaImages className="text-[11px]" />
                          </span>
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            Interface Screenshots ({screenshots.length})
                          </h3>
                        </div>
                        <span className="text-xs text-slate-400">Click to enlarge</span>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        {screenshots.map((src, idx) => (
                          <div
                            key={src}
                            onClick={() => setLightboxIndex(idx)}
                            className="group relative cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-slate-700/60 dark:bg-slate-800"
                          >
                            <div className="aspect-[16/10] overflow-hidden">
                              <img
                                src={src}
                                alt={`${product.name} screen ${idx + 1}`}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                              />
                            </div>
                            <div className="absolute inset-0 bg-slate-950/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100 flex items-center justify-center">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-bold text-slate-900 shadow backdrop-blur">
                                <FaExpand className="text-[10px]" /> Zoom
                              </span>
                            </div>
                            <div className="p-2.5 bg-white dark:bg-slate-900/90 text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center justify-between">
                              <span>Screen #{idx + 1}</span>
                              <span className="text-[10px] text-teal-600 font-bold uppercase tracking-wider">Preview</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right 4 cols: Sticky Conversion Sidebar */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              {/* Demo Request Card */}
              <div className="rounded-3xl border border-teal-500/20 bg-gradient-to-b from-white to-teal-50/30 p-6 sm:p-8 shadow-lg shadow-teal-500/5 dark:border-slate-800 dark:from-slate-900 dark:to-slate-900">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/10 px-3 py-1 text-xs font-bold text-teal-700 dark:text-teal-400 mb-3">
                  <FaStar className="text-[10px] text-amber-500" /> Next Steps
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  Deploy for Your Business
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Experience a guided demonstration customized to your team's workflow and business needs.
                </p>

                <div className="mt-6 space-y-3">
                  <button
                    type="button"
                    onClick={() => setRequestModal('book_demo')}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 py-3.5 text-sm font-bold text-slate-950 shadow-md shadow-teal-500/25 transition-all hover:bg-teal-400 active:scale-[0.99]"
                  >
                    Schedule 1-on-1 Demo <FaArrowRight className="text-xs" />
                  </button>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-slate-800 space-y-2 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <FaShieldAlt className="text-teal-500" /> Enterprise SLA & Support
                  </div>
                  <div className="flex items-center gap-2">
                    <FaCheckCircle className="text-teal-500" /> Dedicated deployment & onboarding
                  </div>
                </div>
              </div>

              {/* Related Services */}
              {relatedServices.length > 0 && (
                <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
                    Complementary Services
                  </h3>
                  <ul className="space-y-2.5">
                    {relatedServices.map((s) => (
                      <li key={s.id}>
                        <Link
                          to={`/services/${s.slug}`}
                          className="group flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 p-3 text-sm font-bold text-slate-800 transition hover:border-teal-200 hover:bg-teal-50/40 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <span className="truncate">{s.title}</span>
                          <FaArrowRight className="text-xs text-slate-400 transition group-hover:translate-x-1 group-hover:text-teal-600" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>

      {/* Lightbox Modal for Screenshots */}
      <AnimatePresence>
        {lightboxIndex !== null && screenshots[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 sm:p-8"
          >
            <button
              type="button"
              className="absolute right-6 top-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
              onClick={() => setLightboxIndex(null)}
            >
              <FaTimes className="text-lg" />
            </button>
            <button
              type="button"
              className="absolute left-4 top-1/2 -translate-y-1/2 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
              onClick={() =>
                setLightboxIndex((i) => (i === 0 ? screenshots.length - 1 : i - 1))
              }
            >
              <FaChevronLeft className="text-lg" />
            </button>
            <div className="max-h-[85vh] max-w-5xl overflow-hidden rounded-2xl shadow-2xl">
              <img
                src={screenshots[lightboxIndex]}
                alt=""
                className="max-h-[85vh] max-w-full object-contain"
              />
            </div>
            <button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
              onClick={() =>
                setLightboxIndex((i) => (i === screenshots.length - 1 ? 0 : i + 1))
              }
            >
              <FaChevronRight className="text-lg" />
            </button>
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur">
              {lightboxIndex + 1} / {screenshots.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Booking / Request Modal */}
      {product?.id && requestModal ? (
        <ProductRequestFormModal
          open={!!requestModal}
          requestType={requestModal}
          product={{ id: product.id, name: product.name }}
          onClose={() => setRequestModal(null)}
        />
      ) : null}
    </div>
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
      <section className="relative w-full bg-[#0c2e8a] overflow-hidden lg:h-[400px] flex items-center">
        {/* Decorative Chevron Pattern Background */}
        <div 
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='20' viewBox='0 0 40 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10L10 0l10 10 10-10 10 10M0 20l10-10 10 10 10-10 10 10' stroke='%23FFFFFF' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
            backgroundSize: '40px 20px'
          }}
        />
        
        {/* Glow Effects */}
        <div className="absolute top-1/2 left-[25%] -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#50d8af] opacity-[0.05] blur-[80px] rounded-full pointer-events-none" />
        
        <div className="container-custom w-full relative z-10 grid lg:grid-cols-2 h-full items-center py-12 lg:py-0">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full lg:pr-10"
          >
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-sm font-medium mb-4">
              <Link to="/" className="text-[#50d8af] hover:text-[#5CE2C6] transition-colors">Home</Link>
              <span className="text-white/50">{'>'}</span>
              <span className="text-white">Portfolio</span>
            </nav>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.1] tracking-tight">
              Our <span className="text-[#50d8af]">Portfolio</span>
            </h1>
            <p className="mt-4 text-lg text-slate-300 leading-relaxed max-w-lg">
              Explore our successful projects and case studies showcasing digital excellence.
            </p>
          </motion.div>
        </div>

        {/* Right Side - Image and angled shapes */}
        <div className="hidden lg:block absolute top-0 right-0 w-[55%] h-full z-0 overflow-visible">
          {/* Angled background elements to create the teal/blue ribbon effect */}
          <div className="absolute inset-0 bg-[#50d8af] z-10" style={{ clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 0 100%)' }} />
          <div className="absolute inset-0 bg-[#0c2e8a] z-10" style={{ clipPath: 'polygon(20% 0, 100% 0, 100% 100%, 5% 100%)' }} />
          
          {/* Main Image Container */}
          <div 
            className="absolute inset-0 z-20 bg-slate-100"
            style={{ clipPath: 'polygon(25% 0, 100% 0, 100% 100%, 10% 100%)' }}
          >
            <img 
              src={heroBannerSrc} 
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
      <section className="relative w-full bg-[#0c2e8a] overflow-hidden py-16 md:py-24">
        {/* Decorative Chevron Pattern Background */}
        <div 
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='20' viewBox='0 0 40 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10L10 0l10 10 10-10 10 10M0 20l10-10 10 10 10-10 10 10' stroke='%23FFFFFF' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
            backgroundSize: '40px 20px'
          }}
        />
        
        {/* Glow Effects */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#50d8af] opacity-[0.05] blur-[80px] rounded-full pointer-events-none" />
        
        <div className="container-custom relative z-10 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-4xl"
          >
            {/* Breadcrumb */}
            <nav className="flex items-center justify-center gap-2 text-sm font-medium mb-6">
              <Link to="/portfolio" className="text-[#50d8af] hover:text-[#5CE2C6] transition-colors">Portfolio</Link>
              <span className="text-white/50">{'>'}</span>
              <span className="text-white truncate">{item.title}</span>
            </nav>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.1] tracking-tight">
              {item.title}
            </h1>
            <p className="mx-auto mt-6 text-xl text-[#50d8af] font-medium leading-relaxed max-w-2xl">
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
