import React, { useState, useEffect, useContext, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import SafeImage from '../../components/ui/SafeImage';
import {
  IoBookOutline,
  IoSearchOutline,
  IoCloseOutline,
  IoTimeOutline,
  IoArrowForwardOutline,
  IoAddOutline,
  IoRefreshOutline,
} from 'react-icons/io5';

const estimateReadTime = (text = '') => {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

const Blogs = () => {
  const { API_URL, user } = useContext(AuthContext);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [activeBlog, setActiveBlog] = useState(null);

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_URL}/blogs`);
      const data = await response.json();
      if (data.success) {
        setBlogs(data.data || []);
      } else {
        setError(data.message || 'Failed to fetch blogs.');
      }
    } catch (err) {
      console.error(err);
      setError('Unable to reach the server. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }, [API_URL]);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  // Escape & body scroll lock for reader modal
  useEffect(() => {
    if (!activeBlog) return;
    document.body.style.overflow = 'hidden';
    const handleEscape = (e) => {
      if (e.key === 'Escape') setActiveBlog(null);
    };
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [activeBlog]);

  const filteredBlogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return blogs;
    return blogs.filter(
      (b) =>
        b.title?.toLowerCase().includes(q) ||
        b.excerpt?.toLowerCase().includes(q) ||
        b.author?.toLowerCase().includes(q)
    );
  }, [blogs, search]);

  return (
    <div className="pb-20">
      {/* Header Banner */}
      <section className="relative bg-secondary text-white py-16 px-6 sm:px-12 text-center overflow-hidden">
        <div className="absolute inset-0 bg-radial-warm pointer-events-none" />
        <div className="relative max-w-3xl mx-auto space-y-5">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-btnLight uppercase tracking-widest text-xs font-semibold">
            <IoBookOutline className="w-3.5 h-3.5" />
            <span>Kitchen Knowledge & Guides</span>
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold font-serif">Culinary Blogs & Guides</h1>
          <p className="text-gray-300 text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
            Technique deep-dives, ingredient spotlights, and kitchen craft written by our community.
          </p>

          {/* Search Bar */}
          <div className="max-w-md mx-auto pt-2">
            <div className="flex items-center bg-white rounded-full px-4 py-2 shadow-elevated">
              <IoSearchOutline className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search guides, topics, or authors..."
                aria-label="Search culinary blogs"
                className="w-full bg-transparent border-0 outline-none text-secondary pl-2.5 text-sm placeholder-gray-400"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="p-1 rounded-full text-gray-400 hover:text-secondary"
                  aria-label="Clear search"
                >
                  <IoCloseOutline className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-6 lg:px-10 mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-secondary/10 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-secondary font-serif">Featured Stories</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {loading
                ? 'Loading articles...'
                : `${filteredBlogs.length} article${filteredBlogs.length === 1 ? '' : 's'} available`}
            </p>
          </div>
          {user && (
            <Link
              to="/blogs/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-btnColor hover:bg-btnHover text-white text-xs font-semibold transition-colors shadow-sm"
            >
              <IoAddOutline className="w-4 h-4" />
              <span>Write an Article</span>
            </Link>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl overflow-hidden shadow-card border border-gray-100 animate-pulse h-80"
              />
            ))}
          </div>
        ) : error ? (
          <div className="bg-white rounded-3xl border border-red-100 p-10 text-center max-w-lg mx-auto shadow-card">
            <p className="text-red-600 font-semibold">{error}</p>
            <button
              type="button"
              onClick={fetchBlogs}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-secondary text-white text-sm font-semibold"
            >
              <IoRefreshOutline className="w-4 h-4" />
              <span>Retry</span>
            </button>
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="text-center py-20 px-6 bg-white rounded-3xl shadow-card border border-gray-100">
            <IoBookOutline className="w-14 h-14 text-gray-300 mx-auto mb-3" />
            <h3 className="text-xl font-bold text-secondary font-serif">No articles found</h3>
            <p className="text-gray-500 text-sm mt-1.5">
              {search ? 'Try clearing your search query.' : 'No culinary guides have been published yet.'}
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Featured Top Article */}
            {filteredBlogs[0] && (
              <article
                onClick={() => setActiveBlog(filteredBlogs[0])}
                className="group cursor-pointer bg-white rounded-3xl shadow-card hover:shadow-card-hover border border-secondary/10 overflow-hidden transition-all duration-300 grid grid-cols-1 lg:grid-cols-12"
              >
                <div className="lg:col-span-6 h-64 lg:h-auto min-h-[280px] relative bg-surfaceMuted overflow-hidden">
                  <SafeImage
                    src={filteredBlogs[0].imageUrl}
                    alt={filteredBlogs[0].title}
                    fallbackSrc="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80&w=900"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-4 left-4 bg-btnColor text-white text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">
                    Featured Guide
                  </span>
                </div>
                <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400 mb-3">
                      <span className="font-semibold text-secondary/75">
                        By {filteredBlogs[0].author || 'Anonymous'}
                      </span>
                      <span>•</span>
                      <span>
                        {new Date(filteredBlogs[0].createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 text-btnColor font-semibold">
                        <IoTimeOutline className="w-3.5 h-3.5" />
                        {estimateReadTime(filteredBlogs[0].content)} min read
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-bold text-secondary font-serif group-hover:text-btnColor transition-colors leading-snug">
                      {filteredBlogs[0].title}
                    </h2>
                    <p className="text-gray-500 text-sm sm:text-base mt-3 leading-relaxed line-clamp-3">
                      {filteredBlogs[0].excerpt}
                    </p>
                  </div>

                  <div className="mt-6 pt-5 border-t border-gray-100 flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-btnColor font-bold text-xs uppercase tracking-wider group-hover:gap-3 transition-all">
                      <span>Read Full Article</span>
                      <IoArrowForwardOutline className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </article>
            )}

            {/* Remaining Articles Grid */}
            {filteredBlogs.length > 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                {filteredBlogs.slice(1).map((blog) => (
                  <article
                    key={blog._id}
                    onClick={() => setActiveBlog(blog)}
                    className="group cursor-pointer bg-white rounded-2xl shadow-card hover:shadow-card-hover border border-secondary/10 overflow-hidden transition-all duration-300 flex flex-col"
                  >
                    <div className="aspect-[16/9] bg-surfaceMuted overflow-hidden relative">
                      <SafeImage
                        src={blog.imageUrl}
                        alt={blog.title}
                        fallbackSrc="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80&w=800"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs text-gray-400 mb-2.5">
                        <span className="font-semibold text-secondary/75">
                          By {blog.author || 'Anonymous'}
                        </span>
                        <span>•</span>
                        <span>
                          {new Date(blog.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 text-btnColor font-semibold">
                          <IoTimeOutline className="w-3.5 h-3.5" />
                          {estimateReadTime(blog.content)} min read
                        </span>
                      </div>

                      <h3 className="text-xl font-bold text-secondary font-serif group-hover:text-btnColor transition-colors leading-snug">
                        {blog.title}
                      </h3>
                      <p className="text-gray-500 text-sm mt-2.5 leading-relaxed line-clamp-3 flex-1">
                        {blog.excerpt}
                      </p>

                      <div className="mt-5 pt-4 border-t border-gray-100 flex items-center text-btnColor font-bold text-xs uppercase tracking-wider gap-1.5 group-hover:gap-2.5 transition-all">
                        <span>Read Article</span>
                        <IoArrowForwardOutline className="w-4 h-4" />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Article Reader Modal */}
      {activeBlog && (
        <div
          className="fixed inset-0 z-50 bg-secondary/70 backdrop-blur-sm flex items-start justify-center p-4 sm:p-8 overflow-y-auto animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-labelledby="blog-reader-title"
          onClick={() => setActiveBlog(null)}
        >
          <div
            className="bg-white max-w-3xl w-full rounded-3xl overflow-hidden shadow-elevated border border-gray-100 my-6 animate-slideUp"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-64 sm:h-80 bg-surfaceMuted">
              <SafeImage
                src={activeBlog.imageUrl}
                alt={activeBlog.title}
                fallbackSrc="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80&w=1000"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveBlog(null)}
                aria-label="Close article"
                className="absolute top-4 right-4 p-2.5 rounded-full bg-white/90 hover:bg-white text-secondary shadow-md transition-colors"
              >
                <IoCloseOutline className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-10 space-y-6">
              <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                <span className="font-bold text-secondary">
                  By {activeBlog.author || 'Anonymous'}
                </span>
                <span>•</span>
                <span>
                  {new Date(activeBlog.createdAt).toLocaleDateString(undefined, {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 text-btnColor font-semibold">
                  <IoTimeOutline className="w-3.5 h-3.5" />
                  {estimateReadTime(activeBlog.content)} min read
                </span>
              </div>

              <h2
                id="blog-reader-title"
                className="text-2xl sm:text-4xl font-bold text-secondary font-serif leading-tight"
              >
                {activeBlog.title}
              </h2>

              <p className="text-gray-600 text-base font-serif italic border-l-4 border-btnColor pl-4 leading-relaxed">
                {activeBlog.excerpt}
              </p>

              <div className="pt-5 border-t border-gray-100 text-secondary/90 text-[15px] leading-relaxed whitespace-pre-line space-y-4">
                {activeBlog.content}
              </div>

              <div className="pt-6 border-t border-gray-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveBlog(null)}
                  className="px-6 py-2.5 rounded-xl bg-secondary text-white text-sm font-semibold hover:bg-opacity-90 transition-opacity"
                >
                  Close Reader
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Blogs;
