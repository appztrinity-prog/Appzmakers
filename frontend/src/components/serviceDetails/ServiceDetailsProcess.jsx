import { motion } from 'framer-motion';

export default function ServiceDetailsProcess({ process }) {
  if (!process?.length) return null;

  return (
    <section className="bg-slate-50 py-20 md:py-24">
      <div className="container-custom">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-primary-600">
            Methodology
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0A1F44] md:text-4xl">
            Development Process
          </h2>
          <p className="mt-3 text-slate-500">
            A clear, enterprise delivery timeline from discovery through long-term support.
          </p>
        </div>

        <div className="relative mx-auto max-w-3xl">
          <div className="absolute bottom-4 left-[23px] top-4 w-px bg-gradient-to-b from-primary-600 via-[#23D5AB] to-primary-200 md:left-1/2 md:-translate-x-px" />

          <ul className="space-y-8">
            {process.map((item, index) => {
              const isLeft = index % 2 === 0;
              return (
                <motion.li
                  key={item.step}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  className="relative grid md:grid-cols-2 md:gap-10"
                >
                  <div className={`pl-14 md:pl-0 ${isLeft ? 'md:pr-10 md:text-right' : 'md:col-start-2 md:pl-10'}`}>
                    <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-700">
                      Step {String(item.step).padStart(2, '0')}
                    </div>
                    <h3 className="mt-2 text-xl font-bold text-[#0A1F44]">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{item.description}</p>
                  </div>

                  <span className="absolute left-[15px] top-1 z-10 flex h-5 w-5 items-center justify-center rounded-full border-2 border-primary-600 bg-white md:left-1/2 md:-translate-x-1/2">
                    <span className="h-2 w-2 rounded-full bg-[#23D5AB]" />
                  </span>
                </motion.li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
