import { motion } from 'framer-motion';
import { FaLinkedin } from 'react-icons/fa';

export default function AboutTeam({ team = [] }) {
  const boardMembers = team.filter((member) => member.type === 'board');
  const techTeam = team.filter((member) => member.type === 'tech');

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  };

  const TeamGrid = ({ members, title, subtitle }) => (
    <div className="mb-20 last:mb-0">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#0F4ED8]">{subtitle}</p>
        <h3 className="mt-2 text-3xl font-bold text-[#0A1F44] sm:text-4xl">{title}</h3>
      </div>
      
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
      >
        {members.map((member) => (
          <motion.div
            key={member.id}
            variants={itemVariants}
            className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm border border-slate-100 transition-all hover:shadow-xl hover:-translate-y-1"
          >
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6 h-32 w-32 overflow-hidden rounded-full border-4 border-slate-50">
                <img
                  src={member.image}
                  alt={member.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <h4 className="text-xl font-bold text-[#0A1F44]">{member.name}</h4>
              <p className="mt-1 text-sm font-medium text-[#34D399]">{member.role}</p>
              
              {member.linkedin && member.linkedin !== '#' && (
                <a
                  href={member.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-[#0A66C2] transition-colors hover:bg-[#0A66C2] hover:text-white"
                >
                  <FaLinkedin size={16} />
                </a>
              )}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );

  return (
    <section id="team" className="scroll-mt-44 section-padding bg-slate-50">
      <div className="container-custom">
        {boardMembers.length > 0 && (
          <TeamGrid members={boardMembers} title="Board of Directors" subtitle="Leadership" />
        )}
        
        {techTeam.length > 0 && (
          <TeamGrid members={techTeam} title="Tech Team" subtitle="Innovators" />
        )}
      </div>
    </section>
  );
}
