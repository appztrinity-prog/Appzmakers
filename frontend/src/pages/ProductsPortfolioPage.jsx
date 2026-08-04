import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';

export function ProductsPage() {
  const { data, isLoading } = useQuery({ queryKey: ['products'], queryFn: () => publicApi.getProducts({ limit: 50 }) });
  if (isLoading) return <PageLoader />;
  const products = data?.data || [];

  return (
    <>
      <section className="bg-gradient-to-r from-primary-800 to-primary-900 py-20">
        <div className="container-custom text-center">
          <h1 className="text-4xl font-bold text-white">Our Products</h1>
        </div>
      </section>
      <section className="section-padding">
        <div className="container-custom grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <Link key={p.id} to={`/products/${p.slug}`} className="card p-6 hover:-translate-y-1">
              {p.logo && <img src={p.logo} alt={p.name} className="h-12 mb-4" />}
              <h3 className="text-xl font-bold mb-2">{p.name}</h3>
              <p className="text-gray-600 text-sm">{p.short_description}</p>
            </Link>
          ))}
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
