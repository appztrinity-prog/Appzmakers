import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa6';

export default function ServiceDetailsCaseStudies({ caseStudies }) {
  if (!caseStudies?.length) return null;

  return (
    <section className="bg-slate-50 py-20 md:py-24">
      <div className="container-custom">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-primary-600">
            Portfolio
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0c2e8a] md:text-4xl">
            Featured Case Studies
          </h2>
          <p className="mt-3 text-slate-500">
            Real outcomes from enterprise engagements across industries.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {caseStudies.map((study, index) => (
            <motion.article
              key={study.slug || study.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.06 }}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#E8EEF8] bg-white shadow-sm"
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={study.image}
                  alt={study.name}
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-primary-700">
                    {study.industry}
                  </span>
                  {(study.stack || []).slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <h3 className="text-xl font-bold text-[#0c2e8a]">{study.name}</h3>

                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="font-semibold text-slate-400">Challenge</dt>
                    <dd className="mt-0.5 text-slate-600">{study.challenge}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-400">Solution</dt>
                    <dd className="mt-0.5 text-slate-600">{study.solution}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-400">Outcome</dt>
                    <dd className="mt-0.5 font-medium text-[#0c2e8a]">{study.outcome}</dd>
                  </div>
                </dl>

                <Link
                  to={study.slug ? `/case-studies/${study.slug}` : '/case-studies'}
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-800"
                >
                  View Case Study
                  <FaArrowRight className="text-[10px]" />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
