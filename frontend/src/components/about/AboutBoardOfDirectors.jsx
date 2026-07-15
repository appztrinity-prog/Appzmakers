import { motion } from 'framer-motion';
import { FaLinkedinIn } from 'react-icons/fa6';

export default function AboutBoardOfDirectors({ board = [] }) {
  if (!board || board.length === 0) return null;

  return (
    <section id="board-of-directors" className="scroll-mt-44 section-padding bg-white">
      <div className="container-custom">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#0F4ED8]">Board of Directors</p>
          <h2 className="mt-2 text-3xl font-bold text-[#0A1F44] sm:text-4xl">Guiding our strategic vision</h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {board.map((member, i) => (
            <motion.article
              key={member.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="group overflow-hidden rounded-2xl border border-slate-100 bg-[#F8FAFC] shadow-lg shadow-primary-900/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
            >
              <img
                src={member.image}
                alt={member.name}
                loading="lazy"
                className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="p-5">
                <h3 className="font-bold text-[#0A1F44]">{member.name}</h3>
                <p className="mt-1 text-sm font-semibold text-[#0F4ED8]">{member.designation}</p>
                {member.description && (
                  <p className="mt-2 text-sm text-slate-600 line-clamp-3">{member.description}</p>
                )}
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
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
