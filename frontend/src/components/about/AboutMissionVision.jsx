import { motion } from 'framer-motion';
import { FaBullseye, FaEye } from 'react-icons/fa6';
import { useQuery } from '@tanstack/react-query';
import { homeApi } from '../../api/services';
import { normalizePublicSettings } from '../../api/mappers';

export default function AboutMissionVision({ sections }) {
  const { data: settingsRes } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });

  const settings = normalizePublicSettings(settingsRes);

  const missionTitle = settings.missionTitle || sections?.mission?.title || 'Our Mission';
  const missionContent =
    settings.missionContent ||
    sections?.mission?.content ||
    'To empower businesses with cutting-edge technology solutions that drive growth, efficiency, and competitive advantage.';

  const visionTitle = settings.visionTitle || sections?.vision?.title || 'Our Vision';
  const visionContent =
    settings.visionContent ||
    sections?.vision?.content ||
    'To be a global leader in digital transformation, recognized for innovation, quality, and client success.';

  const cards = [
    {
      key: 'mission',
      icon: FaBullseye,
      title: missionTitle,
      content: missionContent,
      gradient: 'from-[#0c2e8a] to-[#0c2e8a]',
    },
    {
      key: 'vision',
      icon: FaEye,
      title: visionTitle,
      content: visionContent,
      gradient: 'from-[#22C55E] to-[#34D399]',
    },
  ];

  return (
    <section id="mission" className="scroll-mt-44 section-padding bg-white">
      <div className="container-custom">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#0c2e8a]">Mission & Vision</p>
          <h2 className="mt-2 text-3xl font-bold text-[#0c2e8a] sm:text-4xl">Purpose that guides every delivery</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {cards.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.article
                key={card.key}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="relative overflow-hidden rounded-[28px] border border-slate-100 bg-white p-8 shadow-xl shadow-primary-900/5"
              >
                <div className={`mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${card.gradient} text-white shadow-lg`}>
                  <Icon className="text-xl" />
                </div>
                <h3 className="text-2xl font-bold text-[#0c2e8a]">{card.title}</h3>
                <p className="mt-3 leading-relaxed text-slate-600">{card.content}</p>
                <div className={`pointer-events-none absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-gradient-to-br ${card.gradient} opacity-10`} />
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
