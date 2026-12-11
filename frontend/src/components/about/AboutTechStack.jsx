import { motion } from 'framer-motion';
import {
  SiReact, SiNextdotjs, SiNodedotjs, SiExpress, SiLaravel, SiPhp,
  SiPython, SiMongodb, SiMysql, SiPostgresql, SiDocker, SiFlutter,
  SiGit, SiGithub,
} from 'react-icons/si';
import { FaAws, FaJava } from 'react-icons/fa';
import { TbBrandAzure } from 'react-icons/tb';
import { aboutTechStack } from '../../data/aboutPageData';

const iconMap = {
  SiReact, SiNextdotjs, SiNodedotjs, SiExpress, SiLaravel, SiPhp,
  SiPython, SiMongodb, SiMysql, SiPostgresql, SiDocker, SiFlutter,
  SiGit, SiGithub, FaAws, FaJava, TbBrandAzure,
};

export default function AboutTechStack() {
  return (
    <section className="section-padding bg-[#F8FAFC]">
      <div className="container-custom">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#0c2e8a]">Technology Stack</p>
          <h2 className="mt-2 text-3xl font-bold text-[#0c2e8a] sm:text-4xl">Built with modern platforms</h2>
        </div>

        <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9">
          {aboutTechStack.map((tech, i) => {
            const Icon = iconMap[tech.icon] || SiReact;
            return (
              <motion.div
                key={tech.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.02 }}
                className="flex flex-col items-center gap-2 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-transform hover:-translate-y-1"
              >
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-full"
                  style={{ backgroundColor: `${tech.color}18`, color: tech.color }}
                >
                  <Icon className="text-xl" />
                </span>
                <span className="text-center text-xs font-semibold text-slate-600">{tech.name}</span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
