import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa6';
import { fadeUp, stagger, viewport } from './motion';
import { publicApi } from '../../api/services';
import { mapProductToPublic } from '../../utils/productMappers';

export default function FeaturedProjects() {
  const { data } = useQuery({
    queryKey: ['home-featured-products'],
    queryFn: () => publicApi.getProducts({ limit: 8, status: 'published' }),
  });

  const projects = (data?.data || [])
    .map(mapProductToPublic)
    .filter(Boolean)
    .slice(0, 8)
    .map((p) => ({
      title: p.title,
      slug: p.slug,
      category: (p.clients && p.clients[0]) || 'Product',
      tech: p.shortDescription || '',
      image: p.screenshot || p.logo,
    }))
    .filter((p) => p.slug && p.title);

  if (!projects.length) return null;

  return (
    <section className="section-padding relative overflow-hidden bg-gradient-to-br from-[#07163b] via-[#0c2e8a] to-[#081f5c] text-white">
      {/* Diagonal split-screen teal accent slice on the right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-[38%] bg-gradient-to-bl from-[#50d8af]/22 via-[#50d8af]/8 to-transparent lg:block"
        style={{ clipPath: 'polygon(28% 0, 100% 0, 100% 100%, 0 100%)' }}
      />
      {/* Subtle architectural dot matrix */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'radial-gradient(#50d8af 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="pointer-events-none absolute -left-24 top-1/3 h-80 w-80 rounded-full bg-[#50d8af]/15 blur-3xl" />

      <div className="container-custom relative">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="mb-14 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#50d8af]/40 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#50d8af] backdrop-blur-sm">
              Featured Products
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[2.6rem]">
              Solutions We Are <span className="text-[#50d8af]">Proud Of</span>
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-full border border-[#50d8af]/60 bg-[#50d8af] px-6 py-3 text-sm font-bold !text-[#0c2e8a] shadow-lg shadow-[#50d8af]/25 transition-all hover:-translate-y-0.5 hover:brightness-105 whitespace-nowrap"
          >
            View All Products <FaArrowRight className="text-xs" />
          </Link>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4"
        >
          {projects.map((project) => (
            <motion.div key={project.slug} variants={fadeUp}>
              <Link
                to={`/products/${project.slug}`}
                className="group relative block overflow-hidden rounded-[1.5rem] border border-white/15 bg-white/10 shadow-[0_18px_45px_-16px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:border-[#50d8af]/60"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#061538]">
                  {project.image ? (
                    <img
                      src={project.image}
                      alt={project.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm font-bold text-[#50d8af]">
                      {project.title}
                    </div>
                  )}
                </div>
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#061642]/95 via-[#0c2e8a]/60 to-transparent p-6 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#50d8af]">{project.category}</span>
                  <h3 className="mt-1 text-xl font-bold text-white">{project.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-200">{project.tech}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#50d8af]">
                    View Project <FaArrowRight className="text-xs" />
                  </span>
                </div>
                <div className="p-5 transition-opacity duration-300 group-hover:opacity-0">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#50d8af]">{project.category}</span>
                  <h3 className="mt-1 text-lg font-bold text-white">{project.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-300">{project.tech}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
