import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa6';
import { fadeUp, stagger, viewport } from './motion';
import SectionTitle from './SectionTitle';
import { publicApi } from '../../api/services';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import { DEFAULT_HERO } from '../../utils/defaultImages';

export default function BlogPreview() {
  const { data } = useQuery({
    queryKey: ['home-blogs'],
    queryFn: () => publicApi.getBlogs({ limit: 3 }),
  });
  const blogs = data?.data || [];

  if (!blogs.length) return null;

  return (
    <section className="section-padding bg-section">
      <div className="container-custom">
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewport} className="mb-14 text-center">
          <SectionTitle title="Latest Articles" highlight="Articles" align="center" />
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
          {blogs.map((blog) => (
            <motion.div key={blog.id || blog.slug} variants={fadeUp}>
              <Link to={`/blog/${blog.slug}`} className="group card block h-full overflow-hidden hover:-translate-y-1.5">
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={resolveMediaUrl(blog.thumbnail) || DEFAULT_HERO}
                    alt={blog.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  {blog.category && (
                    <span className="inline-flex rounded-full bg-primary-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary-700">
                      {blog.category}
                    </span>
                  )}
                  <h3 className="mt-4 text-xl font-bold text-primary-900">{blog.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted line-clamp-3">
                    {blog.description || blog.excerpt}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary-600 transition-all group-hover:gap-3">
                    Read More <FaArrowRight className="text-xs" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        <div className="mt-10 text-center">
          <Link to="/blog" className="btn-outline inline-flex items-center gap-2">
            View all articles <FaArrowRight className="text-xs" />
          </Link>
        </div>
      </div>
    </section>
  );
}
