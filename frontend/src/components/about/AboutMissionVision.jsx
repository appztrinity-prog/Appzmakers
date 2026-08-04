import { motion } from 'framer-motion';
import { FaBullseye, FaEye } from 'react-icons/fa6';

export default function AboutMissionVision({ sections }) {
  const cards = [
    {
      key: 'mission',
      icon: FaBullseye,
      title: sections?.mission?.title || 'Our Mission',
      content: sections?.mission?.content
        || 'To empower businesses with cutting-edge technology solutions that drive growth, efficiency, and competitive advantage.',
      gradient: 'from-[#0F4ED8] to-[#2563EB]',
    },
    {
      key: 'vision',
      icon: FaEye,
      title: sections?.vision?.title || 'Our Vision',
      content: sections?.vision?.content
        || 'To be a global leader in digital transformation, recognized for innovation, quality, and client success.',
      gradient: 'from-[#22C55E] to-[#34D399]',
    },
  ];

  return (
    <section id="mission" className="scroll-mt-44 section-padding bg-white">
      <div className="container-custom">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#0F4ED8]">Mission & Vision</p>
          <h2 className="mt-2 text-3xl font-bold text-[#0A1F44] sm:text-4xl">Purpose that guides every delivery</h2>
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
                <h3 className="text-2xl font-bold text-[#0A1F44]">{card.title}</h3>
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
