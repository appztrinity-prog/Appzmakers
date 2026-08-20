import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { fadeUp, stagger, viewport } from './motion';
import { publicApi } from '../../api/services';
import { resolveMediaUrl } from '../../utils/mediaUrl';

export default function TrustedBrands() {
  const { data } = useQuery({
    queryKey: ['public-partners'],
    queryFn: () => publicApi.getPartners({ limit: 20, status: 'active' }),
  });

  const brands = (data?.data || []).filter((p) => p.name);
  if (!brands.length) return null;

  return (
    <section className="border-y border-slate-100 bg-white py-10">
      <div className="container-custom">
        <motion.p
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="mb-8 text-center text-sm font-semibold uppercase tracking-[0.24em] text-muted"
        >
          Trusted by leading brands
        </motion.p>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 md:gap-x-14"
        >
          {brands.map((brand) => {
            const logo = resolveMediaUrl(brand.logo);
            return (
              <motion.div
                key={brand.id || brand.name}
                variants={fadeUp}
                className="flex items-center justify-center"
              >
                {logo ? (
                  <img
                    src={logo}
                    alt={brand.name}
                    className="h-10 max-w-[140px] object-contain opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0"
                  />
                ) : (
                  <span className="text-xl font-extrabold tracking-tight text-slate-300 transition-colors duration-300 hover:text-primary-600 md:text-2xl">
                    {brand.name}
                  </span>
                )}
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
