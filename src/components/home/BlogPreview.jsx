import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa6';
import { fadeUp, stagger, viewport } from './motion';
import { latestBlogs } from '../../data/homeData';

export default function BlogPreview() {
  return (
    <section className="section-padding bg-section">
      <div className="container-custom">
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewport} className="mb-14 text-center">
          <span className="eyebrow">Our Blogs</span>
          <h2 className="section-title mt-5">Latest Articles</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">
            Insights on technology, design, cloud, and digital transformation from the AppZ Makers team.
          </p>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="grid gap-6 md:grid-cols-3"
        >
          {latestBlogs.map((blog) => (
            <motion.div key={blog.title} variants={fadeUp}>
              <Link to={`/blog/${blog.slug}`} className="group card block h-full overflow-hidden hover:-translate-y-1.5">
                <div className="aspect-[16/10] overflow-hidden">
                  <img src={blog.image} alt={blog.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="p-6">
                  <span className="inline-flex rounded-full bg-primary-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary-700">
                    {blog.category}
                  </span>
                  <h3 className="mt-4 text-xl font-bold text-primary-900">{blog.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{blog.desc}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary-600 transition-all group-hover:gap-3">
                    Read More <FaArrowRight className="text-xs" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
