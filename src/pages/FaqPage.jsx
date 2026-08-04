import { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { FaChevronDown, FaSearch } from 'react-icons/fa';
import { publicApi } from '../api/services';
import { fadeUp, viewport } from '../components/home/motion';

export default function FaqPage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [openIndex, setOpenIndex] = useState(null);

  const { data: faqRes, isLoading: isLoadingFaqs } = useQuery({
    queryKey: ['faqs'],
    queryFn: () => publicApi.getFaqs(),
  });

  const { data: catRes, isLoading: isLoadingCats } = useQuery({
    queryKey: ['faq-categories'],
    queryFn: () => publicApi.getFaqCategories(),
  });

  const faqs = faqRes?.data || [];
  const categories = catRes?.data || [];

  const filteredFaqs = useMemo(() => {
    return faqs
      .filter((faq) => {
        if (activeCategory !== 'All') {
          const cat = categories.find((c) => c.id === faq.category_id);
          if (!cat || cat.name !== activeCategory) return false;
        }
        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          return (
            faq.question.toLowerCase().includes(query) ||
            faq.answer.toLowerCase().includes(query)
          );
        }
        return true;
      })
      .sort((a, b) => a.display_order - b.display_order);
  }, [faqs, categories, activeCategory, searchQuery]);

  // Generate FAQ Schema
  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <Helmet>
        <title>Frequently Asked Questions | AppZ Makers</title>
        <meta
          name="description"
          content="Everything you need to know about AppZ Makers services, pricing, development process and support."
        />
        <script type="application/ld+json">{JSON.stringify(schemaData)}</script>
      </Helmet>

      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-[#0a1f4f] pt-24 pb-32 text-white lg:pt-32 lg:pb-40">
        {/* Abstract wavy lines background on the left (simulated with CSS gradients) */}
        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
          <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-500/20 via-transparent to-transparent rounded-full -translate-x-1/2 -translate-y-1/2"></div>
        </div>

        {/* Right side image background with gradient fade */}
        <div className="absolute inset-y-0 right-0 w-full lg:w-1/2 z-0 hidden lg:block">
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a1f4f] from-0% via-[#0a1f4f]/30 via-25% to-transparent to-60% z-10"></div>
          <img 
            src="/assets/faq-hero.png" 
            alt="FAQ 3D Graphic" 
            className="w-full h-full object-cover object-left"
          />
        </div>

        <div className="container-custom relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="text-left relative z-20">
              <div className="mb-6 inline-flex items-center space-x-2 text-sm font-medium">
                <Link to="/" className="text-[#3bcf9a] hover:text-white transition-colors">Home</Link>
                <span className="text-gray-400 text-xs">&gt;</span>
                <span className="text-white">FAQ</span>
              </div>
              
              <motion.h1 variants={fadeUp} initial="hidden" animate="show" className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl mb-4">
                Frequently Asked <span className="text-[#3bcf9a]">Questions</span>
              </motion.h1>
              
              {/* Blue Underline */}
              <motion.div variants={fadeUp} initial="hidden" animate="show" className="w-12 h-1 bg-[#2f61f0] mb-6 rounded-full"></motion.div>
              
              <motion.p variants={fadeUp} initial="hidden" animate="show" transition={{ delay: 0.1 }} className="max-w-xl text-lg text-gray-300 md:text-xl mb-10">
                Find answers to the most common questions about our<br className="hidden md:block"/> services, process and policies.
              </motion.p>
              
              {/* Search Bar in Banner */}
              <motion.div variants={fadeUp} initial="hidden" animate="show" transition={{ delay: 0.2 }} className="relative max-w-xl bg-white rounded-xl p-2 flex items-center shadow-lg">
                <FaSearch className="absolute left-6 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search questions..."
                  className="w-full bg-transparent py-3 pl-14 pr-4 text-gray-900 outline-none placeholder:text-gray-400"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button className="bg-[#3bcf9a] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#28ad7d] transition-colors whitespace-nowrap cursor-pointer">
                  Search
                </button>
              </motion.div>
            </div>
            
            {/* Empty right column for grid layout so text doesn't overlap image on large screens */}
            <div className="hidden lg:block"></div>
          </div>
        </div>
      </section>

      {/* Overlapping Feature Card */}
      <div className="relative z-20 container-custom -mt-16 mb-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 divide-y md:divide-y-0 lg:divide-x divide-gray-100">
          
          <div className="flex flex-row items-center lg:justify-center gap-4 px-2 pt-4 md:pt-0">
            <div className="w-12 h-12 shrink-0 rounded-full bg-blue-50 flex items-center justify-center text-[#2f61f0] text-xl border border-blue-100">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
            </div>
            <div className="text-left">
              <h3 className="font-bold text-[#0a1f4f] text-[15px] mb-1">Get Quick Answers</h3>
              <p className="text-xs text-gray-500 leading-relaxed">Find solutions to common<br/> questions instantly.</p>
            </div>
          </div>
          
          <div className="flex flex-row items-center lg:justify-center gap-4 px-2 pt-4 md:pt-0">
            <div className="w-12 h-12 shrink-0 rounded-full bg-green-50 flex items-center justify-center text-[#3bcf9a] text-xl border border-green-100">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
            </div>
            <div className="text-left">
              <h3 className="font-bold text-[#0a1f4f] text-[15px] mb-1">Expert Support</h3>
              <p className="text-xs text-gray-500 leading-relaxed">Our team is here to help<br/> you succeed.</p>
            </div>
          </div>
          
          <div className="flex flex-row items-center lg:justify-center gap-4 px-2 pt-4 md:pt-0">
            <div className="w-12 h-12 shrink-0 rounded-full bg-blue-50 flex items-center justify-center text-[#2f61f0] text-xl border border-blue-100">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
            </div>
            <div className="text-left">
              <h3 className="font-bold text-[#0a1f4f] text-[15px] mb-1">Trusted Information</h3>
              <p className="text-xs text-gray-500 leading-relaxed">Accurate and up-to-date<br/> answers you can rely on.</p>
            </div>
          </div>
          
          <div className="flex flex-row items-center lg:justify-center gap-4 px-2 pt-4 md:pt-0">
            <div className="w-12 h-12 shrink-0 rounded-full bg-green-50 flex items-center justify-center text-[#3bcf9a] text-xl border border-green-100">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <div className="text-left">
              <h3 className="font-bold text-[#0a1f4f] text-[15px] mb-1">Save Time</h3>
              <p className="text-xs text-gray-500 leading-relaxed">Everything you need in<br/> one place.</p>
            </div>
          </div>
          
        </div>
      </div>

      {/* Content Section */}
      <section className="pt-6 pb-20 bg-slate-50 min-h-screen">
        <div className="container-custom max-w-6xl">
          <div className="flex flex-col lg:flex-row gap-10">
            {/* Sidebar Controls */}
            <div className="w-full lg:w-1/3 shrink-0">
              <div className="sticky top-24 rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
                <div>
                  <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-900">Categories</h3>
                  {isLoadingCats ? (
                    <div className="space-y-2">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className="h-8 animate-pulse rounded bg-slate-100" />
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col space-y-1">
                      <button
                        onClick={() => setActiveCategory('All')}
                        className={`flex items-center justify-between rounded-lg px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                          activeCategory === 'All'
                            ? 'bg-primary-50 text-primary-700'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        All Questions
                      </button>
                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => setActiveCategory(cat.name)}
                          className={`flex items-center justify-between rounded-lg px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                            activeCategory === cat.name
                              ? 'bg-primary-50 text-primary-700'
                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                          }`}
                        >
                          {cat.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* FAQ List */}
            <div className="w-full lg:w-2/3">
              {isLoadingFaqs ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-20 animate-pulse rounded-2xl bg-white shadow-sm" />
                  ))}
                </div>
              ) : filteredFaqs.length === 0 ? (
                <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-sm">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 text-slate-400">
                    <FaSearch size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">No questions found</h3>
                  <p className="mt-2 text-slate-500">Try adjusting your search or category filter.</p>
                  <button
                    onClick={() => { setSearchQuery(''); setActiveCategory('All'); }}
                    className="mt-6 font-semibold text-primary-600 hover:text-primary-700 cursor-pointer"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <motion.div variants={fadeUp} initial="hidden" animate="show" viewport={viewport} className="space-y-4">
                  {filteredFaqs.map((faq, index) => {
                    const isOpen = openIndex === index;
                    const catName = categories.find((c) => c.id === faq.category_id)?.name || 'General';

                    return (
                      <div key={faq.id} className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-shadow hover:shadow-md">
                        <button
                          type="button"
                          onClick={() => setOpenIndex(isOpen ? null : index)}
                          className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
                        >
                          <div className="flex flex-col gap-1 pr-4">
                            <span className={`text-xs font-semibold uppercase tracking-wider ${isOpen ? 'text-green-500' : 'text-slate-400'}`}>
                              {catName}
                            </span>
                            <span className={`font-bold transition-colors md:text-lg ${isOpen ? 'text-primary-600' : 'text-slate-900 hover:text-primary-600'}`}>
                              {faq.question}
                            </span>
                          </div>
                          <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${isOpen ? 'bg-primary-50 text-primary-600' : 'bg-slate-50 text-slate-400'}`}>
                            <FaChevronDown className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                          </div>
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                            >
                              <div className="border-t border-slate-100 px-6 pb-6 pt-4 text-slate-600 leading-relaxed whitespace-pre-wrap">
                                {faq.answer}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
