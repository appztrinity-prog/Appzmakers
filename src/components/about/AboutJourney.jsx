import { motion } from 'framer-motion';
import { aboutJourneyDefault } from '../../data/aboutPageData';

export default function AboutJourney({ timeline }) {
  const items = timeline?.length ? timeline : aboutJourneyDefault;

  return (
    <section id="journey" className="scroll-mt-44 section-padding bg-[#F8FAFC]">
      <div className="container-custom">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#34D399]">Our Journey</p>
          <h2 className="mt-2 text-3xl font-bold text-[#0A1F44] sm:text-4xl">Milestones that shaped AppZ Makers</h2>
        </div>

        <div className="relative overflow-x-auto pb-4">
          <div className="absolute left-0 right-0 top-8 hidden h-0.5 bg-gradient-to-r from-[#0F4ED8] via-[#34D399] to-[#0F4ED8] md:block" />
          <div className="flex min-w-max gap-6 md:gap-8">
            {items.map((item, i) => (
              <motion.div
                key={item.id || item.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="w-[220px] shrink-0"
              >
                <div className="relative mb-4 flex justify-center">
                  <span className="z-10 flex h-4 w-4 rounded-full border-4 border-white bg-[#0F4ED8] shadow" />
                </div>
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-lg shadow-primary-900/5">
                  <p className="text-sm font-bold text-[#0F4ED8]">{item.year}</p>
                  <h3 className="mt-1 font-bold text-[#0A1F44]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
