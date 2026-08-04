import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import { FiCheckCircle as CheckCircle2, FiUsers as Users, FiBarChart2 as BarChart3, FiArrowRight as ArrowRight, FiCloud as Cloud, FiMonitor as Laptop, FiServer as Server, FiSmartphone as Smartphone } from 'react-icons/fi';
import { IoRocketOutline as Rocket } from 'react-icons/io5';

export function ProductsPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-800 to-primary-900 pt-24 pb-20 overflow-hidden relative">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        <div className="container-custom relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="text-white max-w-2xl">
              <div className="text-accent-400 font-bold uppercase tracking-wider mb-3 text-sm">OUR PRODUCTS</div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 leading-tight">
                Smart Products for <br /> Modern Businesses
              </h1>
              <div className="w-12 h-1 bg-accent-500 mb-6 rounded-full"></div>
              <p className="text-lg text-white/80 max-w-lg mb-8">
                Powerful, scalable and secure solutions designed to simplify operations and accelerate growth.
              </p>
            </div>
            
            {/* Right Content - Abstract Illustration */}
            <div className="relative hidden lg:block">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary-500/20 blur-[100px] rounded-full"></div>
              
              <div className="relative grid grid-cols-2 gap-6 animate-float">
                <div className="space-y-6 translate-y-8">
                  <div className="glass bg-white/10 p-6 rounded-2xl border border-white/20 shadow-2xl backdrop-blur-md">
                    <Cloud className="w-10 h-10 text-accent-300 mb-4" />
                    <div className="h-2 w-3/4 bg-white/20 rounded mb-2"></div>
                    <div className="h-2 w-1/2 bg-white/20 rounded"></div>
                  </div>
                  <div className="glass bg-primary-600/30 p-6 rounded-2xl border border-white/10 shadow-2xl backdrop-blur-md">
                    <Laptop className="w-10 h-10 text-white mb-4" />
                    <div className="h-2 w-full bg-white/20 rounded mb-2"></div>
                    <div className="h-2 w-2/3 bg-white/20 rounded"></div>
                  </div>
                </div>
                
                <div className="space-y-6">
                  <div className="glass bg-accent-500/20 p-6 rounded-2xl border border-white/10 shadow-2xl backdrop-blur-md">
                    <Server className="w-10 h-10 text-white mb-4" />
                    <div className="flex gap-2 mb-2">
                      <div className="h-2 w-1/3 bg-white/20 rounded"></div>
                      <div className="h-2 w-1/3 bg-white/20 rounded"></div>
                    </div>
                    <div className="h-2 w-full bg-white/20 rounded"></div>
                  </div>
                  <div className="glass bg-white/10 p-6 rounded-2xl border border-white/20 shadow-2xl backdrop-blur-md">
                    <Smartphone className="w-10 h-10 text-primary-300 mb-4" />
                    <div className="h-2 w-2/3 bg-white/20 rounded mb-2"></div>
                    <div className="h-2 w-1/2 bg-white/20 rounded"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="section-padding bg-slate-50">
        <div className="container-custom">
          
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-primary-900 mb-4">Our Products</h2>
            <p className="text-gray-600 text-lg">
              Explore our suite of innovative products built to streamline your processes, empower your team and drive measurable results.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* AppZ CRM */}
            <div className="card p-8 bg-white flex flex-col h-full border-t-4 border-t-primary-500 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                 <Users className="w-32 h-32" />
              </div>
              <div className="flex items-center gap-4 mb-6 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <span className="px-3 py-1 bg-primary-50 text-primary-600 font-semibold rounded-full text-sm">AppZ CRM</span>
              </div>
              <h3 className="text-2xl font-bold mb-3 text-primary-900 relative z-10">AppZ CRM</h3>
              <p className="text-gray-600 text-sm mb-8 leading-relaxed relative z-10">
                A smart customer relationship management solution to help you manage leads, track interactions and build lasting relationships.
              </p>
              
              <ul className="space-y-3 mb-8 flex-grow relative z-10">
                {['Lead & Opportunity Management', 'Customer Communication Tracking', 'Sales Pipeline & Forecasting', 'Reports & Analytics'].map((feature, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                    <CheckCircle2 className="w-5 h-5 text-primary-500 shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Link to="/products/appz-crm" className="btn-outline w-fit group/btn relative z-10 py-2.5 px-5 text-sm rounded-lg border-primary-200 hover:border-primary-600">
                Learn More <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* AppZ HR */}
            <div className="card p-8 bg-white flex flex-col h-full border-t-4 border-t-green-500 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                 <Users className="w-32 h-32" />
              </div>
              <div className="flex items-center gap-4 mb-6 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center text-green-600 shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <span className="px-3 py-1 bg-green-50 text-green-700 font-semibold rounded-full text-sm">AppZ HR</span>
              </div>
              <h3 className="text-2xl font-bold mb-3 text-primary-900 relative z-10">AppZ HR</h3>
              <p className="text-gray-600 text-sm mb-8 leading-relaxed relative z-10">
                Modern HR & payroll management system that simplifies employee lifecycle and enhances workplace efficiency.
              </p>
              
              <ul className="space-y-3 mb-8 flex-grow relative z-10">
                {['Employee Information Management', 'Attendance & Leave Management', 'Payroll & Benefits Management', 'Performance & Appraisals'].map((feature, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                    <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Link to="/products/appz-hr" className="btn-outline w-fit group/btn relative z-10 py-2.5 px-5 text-sm rounded-lg border-green-200 text-green-700 hover:bg-green-600 hover:text-white hover:border-green-600">
                Learn More <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* AppZ Analytics */}
            <div className="card p-8 bg-white flex flex-col h-full border-t-4 border-t-purple-500 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                 <BarChart3 className="w-32 h-32" />
              </div>
              <div className="flex items-center gap-4 mb-6 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600 shrink-0">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <span className="px-3 py-1 bg-purple-50 text-purple-700 font-semibold rounded-full text-sm">AppZ Analytics</span>
              </div>
              <h3 className="text-2xl font-bold mb-3 text-primary-900 relative z-10">AppZ Analytics</h3>
              <p className="text-gray-600 text-sm mb-8 leading-relaxed relative z-10">
                Advanced analytics platform that turns your data into actionable insights for better decisions and growth.
              </p>
              
              <ul className="space-y-3 mb-8 flex-grow relative z-10">
                {['Real-time Data Analytics', 'Interactive Dashboards', 'Custom Reports', 'Data Visualization'].map((feature, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                    <CheckCircle2 className="w-5 h-5 text-purple-500 shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Link to="/products/appz-analytics" className="btn-outline w-fit group/btn relative z-10 py-2.5 px-5 text-sm rounded-lg border-purple-200 text-purple-700 hover:bg-purple-600 hover:text-white hover:border-purple-600">
                Learn More <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="mt-16 bg-gradient-to-r from-accent-50 to-green-50/50 rounded-3xl p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8 border border-accent-100 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-accent-400/10 rounded-full blur-3xl"></div>
            
            <div className="flex items-center gap-6 relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-accent-500 flex items-center justify-center text-white shrink-0 shadow-lg shadow-accent-500/30">
                <Rocket className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl md:text-2xl font-bold text-primary-900 mb-2">Need a Custom Solution?</h3>
                <p className="text-gray-600 max-w-md">We build custom products tailored to your unique business needs.</p>
              </div>
            </div>
            
            <div className="relative z-10 shrink-0">
              <Link to="/contact" className="btn-accent whitespace-nowrap shadow-xl">
                Let's Build It Together <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          
        </div>
      </section>
    </>
  );
}

export function ProductDetailPage() {
  const { slug } = useParams();
  const { data, isLoading } = useQuery({ queryKey: ['product', slug], queryFn: () => publicApi.getProduct(slug) });
  if (isLoading) return <PageLoader />;
  const product = data?.data;
  if (!product) return <div className="text-center py-20">Product not found</div>;

  return (
    <>
      <section className="bg-gradient-to-r from-primary-800 to-primary-900 py-20">
        <div className="container-custom flex items-center gap-6">
          {product.logo && <img src={product.logo} alt="" className="h-16" />}
          <div>
            <h1 className="text-4xl font-bold text-white">{product.name}</h1>
            <p className="text-white/80">{product.short_description}</p>
          </div>
        </div>
      </section>
      <section className="section-padding">
        <div className="container-custom">
          <p className="text-gray-600 mb-8 max-w-3xl">{product.description}</p>
          {product.features?.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
              {product.features.map((f) => (
                <div key={f.id} className="card p-5">
                  <h4 className="font-bold">{f.title}</h4>
                  <p className="text-sm text-gray-600">{f.description}</p>
                </div>
              ))}
            </div>
          )}
          {product.screenshots?.length > 0 && (
            <div className="grid md:grid-cols-2 gap-4">
              {product.screenshots.map((s) => (
                <img key={s.id} src={s.image_url} alt={s.caption} className="rounded-xl shadow-lg" />
              ))}
            </div>
          )}
          {product.demo_link && (
            <a href={product.demo_link} target="_blank" rel="noopener noreferrer" className="btn-primary mt-8 inline-block">View Demo</a>
          )}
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
          <div className="flex flex-wrap gap-4 mb-8">
            <input type="text" placeholder="Search..." className="input-field max-w-xs" value={search} onChange={(e) => setSearch(e.target.value)} />
            <select className="input-field max-w-xs" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">All Categories</option>
              {cats?.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <Link key={item.id} to={`/portfolio/${item.slug}`} className="card overflow-hidden group">
                {item.thumbnail && <img src={item.thumbnail} alt={item.title} className="w-full h-48 object-cover group-hover:scale-105 transition-transform" />}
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
  const { data, isLoading } = useQuery({ queryKey: ['portfolio-item', slug], queryFn: () => publicApi.getPortfolioItem(slug) });
  if (isLoading) return <PageLoader />;
  const item = data?.data;
  if (!item) return <div className="text-center py-20">Not found</div>;

  return (
    <>
      <section className="bg-gradient-to-r from-primary-800 to-primary-900 py-20">
        <div className="container-custom">
          <h1 className="text-4xl font-bold text-white">{item.title}</h1>
          <p className="text-white/80 mt-2">{item.technology}</p>
        </div>
      </section>
      <section className="section-padding">
        <div className="container-custom">
          <p className="text-gray-600 mb-8 max-w-3xl">{item.description}</p>
          <div className="grid md:grid-cols-2 gap-4">
            {item.gallery?.map((g) => (
              <img key={g.id} src={g.image_url} alt={g.caption} className="rounded-xl shadow-lg" />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
