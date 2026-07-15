import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa6';

export default function AboutCTA() {
  return (
    <section className="section-padding">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#0A1F44] via-[#0F4ED8] to-[#34D399] px-8 py-14 text-center shadow-2xl sm:px-12"
        >
          <div className="pointer-events-none absolute -left-10 top-0 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -right-10 bottom-0 h-48 w-48 rounded-full bg-[#34D399]/30 blur-2xl" />

          <h2 className="relative text-3xl font-bold text-white sm:text-4xl">
            Let&apos;s Build Something Amazing Together
          </h2>
          <p className="relative mx-auto mt-3 max-w-2xl text-white/80">
            Partner with AppZ Makers to design, build, and scale enterprise software that drives measurable growth.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/project-enquiry" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-[#0A1F44] shadow-lg transition hover:-translate-y-0.5">
              Start Your Project <FaArrowRight className="text-xs" />
            </Link>
            <Link to="/contact" className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white hover:text-[#0A1F44]">
              Schedule Consultation
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
