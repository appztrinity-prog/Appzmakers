import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaExternalLinkAlt, FaTimes } from 'react-icons/fa';
import { resolveMediaUrl } from '../../utils/mediaUrl';

function PartnerLogo({ src, alt, className = '' }) {
  const [errored, setErrored] = useState(false);
  const showImage = src && !errored;
  return showImage ? (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setErrored(true)}
      className={className}
    />
  ) : (
    <div className={`flex items-center justify-center bg-white text-lg font-bold text-[#0F4ED8] ${className}`}>
      {(alt || '?').charAt(0).toUpperCase()}
    </div>
  );
}

function PartnerDetailModal({ partner, onClose }) {
  if (!partner) return null;
  const logoSrc = resolveMediaUrl(partner.logo);
  const hasWebsite = partner.website && partner.website !== '#';
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            aria-label="Close"
          >
            <FaTimes />
          </button>

          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-40 w-full items-center justify-center overflow-hidden rounded-xl bg-gray-50 p-4">
              <PartnerLogo
                src={logoSrc}
                alt={partner.name}
                className="max-h-32 w-auto max-w-full object-contain"
              />
            </div>
            <h3 className="text-xl font-bold text-[#0A1F44]">{partner.name}</h3>
            {partner.category && (
              <p className="mt-1 text-sm font-semibold uppercase tracking-wide text-[#34D399]">
                {partner.category}
              </p>
            )}
            {partner.description && (
              <p className="mt-3 text-sm leading-relaxed text-gray-500">{partner.description}</p>
            )}
            {hasWebsite && (
              <a
                href={partner.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0F4ED8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0C3FB5]"
              >
                Visit Website <FaExternalLinkAlt className="text-xs" />
              </a>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default function AboutPartners({ partners = [] }) {
  const list = Array.isArray(partners) ? partners : [];
  const [detailPartner, setDetailPartner] = useState(null);

  return (
    <section id="partners" className="scroll-mt-44 section-padding bg-white">
      <div className="container-custom">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#0F4ED8]">Partners</p>
          <h2 className="mt-2 text-3xl font-bold text-[#0A1F44] sm:text-4xl">Alliances that scale with you</h2>
        </div>

        {list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-[#F8FAFC] px-6 py-16 text-center text-slate-500">
            Partners will appear here once they are published.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((partner, i) => {
              const href = partner.website && partner.website !== '#' ? partner.website : null;
              const logoSrc = resolveMediaUrl(partner.logo);

              const handleClick = (e) => {
                e.preventDefault();
                if (href) {
                  window.open(href, '_blank', 'noopener,noreferrer');
                } else {
                  setDetailPartner(partner);
                }
              };

              const handleKeyDown = (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleClick(e);
                }
              };

              const cardClass =
                'group flex items-center gap-4 rounded-2xl border border-slate-100 bg-[#F8FAFC] p-5 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:border-[#0F4ED8]/30 hover:bg-white hover:shadow-lg focus-within:ring-2 focus-within:ring-[#0F4ED8]/40 focus-within:outline-none';

              const content = (
                <>
                  <div className="flex h-20 w-40 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-2">
                    <PartnerLogo
                      src={logoSrc}
                      alt={partner.name}
                      className="max-h-16 w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-[#0A1F44] group-hover:text-[#0F4ED8]">{partner.name}</h3>
                    {partner.category && (
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#34D399]">{partner.category}</p>
                    )}
                    {href && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-gray-400 group-hover:text-[#0F4ED8]">
                        <FaExternalLinkAlt className="text-[10px]" /> Visit website
                      </p>
                    )}
                  </div>
                </>
              );

              return (
                <motion.div
                  key={partner.id || `${partner.name}-${i}`}
                  role="button"
                  tabIndex={0}
                  onClick={handleClick}
                  onKeyDown={handleKeyDown}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04 }}
                  className={cardClass}
                >
                  {content}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {detailPartner && (
        <PartnerDetailModal partner={detailPartner} onClose={() => setDetailPartner(null)} />
      )}
    </section>
  );
}
