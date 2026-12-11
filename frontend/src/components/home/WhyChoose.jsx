import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight, FaCircleCheck } from 'react-icons/fa6';
import { useQuery } from '@tanstack/react-query';
import { fadeLeft, fadeRight, fadeUp, stagger, viewport } from './motion';
import SectionTitle from './SectionTitle';
import { whyChooseFeatures as defaultFeatures } from '../../data/homeData';
import { homeApi } from '../../api/services';
import { normalizePublicSettings } from '../../api/mappers';
import { resolveMediaUrl } from '../../utils/mediaUrl';

export default function WhyChoose() {
  const { data: settingsRes, isLoading: settingsLoading } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });

  const settings = normalizePublicSettings(settingsRes);
  const companyName = settings.companyName || 'AppZ Makers';

  const title = settings.whyChooseTitle || `Why Choose ${companyName}`;
  const description =
    settings.whyChooseDescription ||
    'We combine strategic thinking, modern engineering, and premium design to deliver technology solutions that are reliable, scalable, and built for long-term success.';

  const imageSrc = resolveMediaUrl(settings.whyChooseImage);

  let features = defaultFeatures;
  if (settings.whyChooseFeatures) {
    let parsed = settings.whyChooseFeatures;
    if (typeof parsed === 'string') {
      try {
        parsed = JSON.parse(parsed);
      } catch {
        parsed = null;
      }
    }
    if (Array.isArray(parsed) && parsed.length > 0) {
      features = parsed.filter((f) => f && (f.title || f.desc));
    }
  }

  return (
    <section className="section-padding bg-white">
      <div className="container-custom grid items-center gap-12 lg:grid-cols-2">
        <motion.div variants={fadeLeft} initial="hidden" whileInView="show" viewport={viewport} className="relative">
          <div className="absolute -left-4 -top-4 h-24 w-24 rounded-2xl bg-accent-100" />
          <div className="absolute -bottom-4 -right-4 h-28 w-28 rounded-2xl bg-primary-100" />
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={`${companyName} team collaboration`}
              className="relative aspect-[4/3] w-full rounded-[1.75rem] border border-slate-100 object-cover shadow-2xl shadow-primary-900/10"
            />
          ) : (
            <div
              className={`relative aspect-[4/3] w-full rounded-[1.75rem] border border-slate-100 bg-gradient-to-br from-[#0c2e8a] via-[#163ea8] to-[#50d8af]/40 shadow-2xl shadow-primary-900/10 ${
                settingsLoading ? 'animate-pulse' : ''
              }`}
            />
          )}
        </motion.div>

        <motion.div variants={fadeRight} initial="hidden" whileInView="show" viewport={viewport}>
          <SectionTitle title={title} />
          <p className="mt-5 text-lg leading-relaxed text-muted">
            {description}
          </p>

          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={viewport} className="mt-8 grid gap-4 sm:grid-cols-2">
            {features.map((item, index) => (
              <motion.div key={item.title || index} variants={fadeUp} className="rounded-2xl border border-slate-100 bg-canvas p-5">
                <div className="mb-2 flex items-center gap-2 font-bold text-primary-900">
                  <FaCircleCheck className="text-accent-400" />
                  {item.title}
                </div>
                {item.desc && <p className="text-sm leading-relaxed text-muted">{item.desc}</p>}
              </motion.div>
            ))}
          </motion.div>

          <Link to="/about" className="btn-primary mt-8">
            Learn More <FaArrowRight className="text-xs" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
