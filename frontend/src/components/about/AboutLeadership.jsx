import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaLinkedinIn, FaEnvelope } from 'react-icons/fa6';

export default function AboutLeadership({ team = [] }) {
  return (
    <section id="leadership" className="scroll-mt-44 section-padding bg-[#F8FAFC]">
      <div className="container-custom">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#34D399]">Leadership Team</p>
          <h2 className="mt-2 text-3xl font-bold text-[#0A1F44] sm:text-4xl">People behind the craft</h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member, i) => (
            <motion.article
              key={member.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg shadow-primary-900/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
            >
              <Link to={`/team/${member.slug}`}>
                <img
                  src={member.photo}
                  alt={member.name}
                  loading="lazy"
                  className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
              <div className="p-5">
                <h3 className="font-bold text-[#0A1F44]">{member.name}</h3>
                <p className="mt-1 text-sm font-semibold text-[#0F4ED8]">{member.position}</p>
                <p className="mt-0.5 text-xs text-slate-500">{member.department || 'Leadership'}</p>
                <div className="mt-4 flex gap-2">
                  {member.linkedin && (
                    <a
                      href={member.linkedin}
                      aria-label={`${member.name} LinkedIn`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#0F4ED8] transition-colors hover:bg-[#0F4ED8] hover:text-white"
                    >
                      <FaLinkedinIn />
                    </a>
                  )}
                  {member.email && (
                    <a
                      href={`mailto:${member.email}`}
                      aria-label={`Email ${member.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#22C55E] transition-colors hover:bg-[#22C55E] hover:text-white"
                    >
                      <FaEnvelope />
                    </a>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
