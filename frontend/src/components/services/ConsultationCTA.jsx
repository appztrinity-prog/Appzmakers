import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa6';

export default function ConsultationCTA() {
  return (
    <section className="section-padding bg-white">
      <div className="container-custom">
        <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-primary-800 via-primary-700 to-primary-900 px-6 py-14 text-center shadow-2xl shadow-primary-900/25 sm:px-12">
          <div className="pointer-events-none absolute -left-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 right-0 h-56 w-56 rounded-full bg-accent-400/20 blur-3xl" />
          <h2 className="relative text-3xl font-extrabold text-white sm:text-4xl">
            Let&apos;s Build Your Next Digital Solution
          </h2>
          <div className="relative mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/consultation" className="btn-accent">
              Book Consultation <FaArrowRight className="text-xs" />
            </Link>
            <Link to="/contact" className="btn-ghost-light">
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
