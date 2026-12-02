import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { useToast } from '../../context/useToast';
import SafeImage from '../../components/ui/SafeImage';
import { parseApiResponse } from '../../utils/api';
import { IoArrowBackOutline, IoImageOutline, IoTimeOutline } from 'react-icons/io5';

const AddBlog = () => {
  const { token, loading: authLoading, API_URL } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  useEffect(() => {
    if (!authLoading && !token) {
      navigate('/login', { state: { from: location.pathname } });
    }
  }, [authLoading, token, navigate, location.pathname]);

  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !excerpt.trim() || !content.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/blogs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          excerpt: excerpt.trim(),
          content: content.trim(),
          imageUrl: imageUrl.trim(),
        }),
      });

      const data = await parseApiResponse(response);
      if (data.success) {
        toast.success('Article published to Culinary Resources!');
        navigate('/resources');
      } else {
        setError(data.message || 'Failed to submit article.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-10 px-4 sm:px-6 pb-20">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/resources"
          className="inline-flex items-center gap-2 text-secondary/80 hover:text-btnColor font-semibold text-sm mb-6 transition-colors"
        >
          <IoArrowBackOutline className="w-4 h-4" />
          <span>Back to resources</span>
        </Link>

        <div className="bg-white rounded-3xl p-6 sm:p-10 lg:p-12 shadow-card border border-secondary/10">
          <div className="border-b border-gray-100 pb-6 mb-8">
            <span className="text-btnColor text-xs font-bold uppercase tracking-widest">
              Editorial Studio
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-secondary font-serif mt-1">
              Write a Culinary Article
            </h1>
            <p className="text-sm text-gray-500 mt-1.5">
              Share kitchen techniques, ingredient guides, or cooking wisdom with the community.
            </p>
          </div>

          {error && (
            <div
              className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm mb-6"
              role="alert"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-secondary mb-1.5">
                Article Title *
              </label>
              <input
                id="title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Mastering the Classic French Omelette"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm text-secondary"
              />
            </div>

            <div>
              <label htmlFor="excerpt" className="block text-sm font-semibold text-secondary mb-1.5">
                Brief Excerpt *
              </label>
              <textarea
                id="excerpt"
                required
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="A concise one-to-two sentence summary shown on the resources feed..."
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm text-secondary"
              />
            </div>

            <div>
              <label htmlFor="imageUrl" className="block text-sm font-semibold text-secondary mb-1.5">
                Cover Image URL
              </label>
              <input
                id="imageUrl"
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm text-secondary"
              />
            </div>

            {imageUrl.trim() && (
              <div className="rounded-2xl overflow-hidden border border-gray-200 bg-primary/40">
                <div className="px-4 py-2 text-xs font-semibold text-gray-500 flex items-center gap-1.5 border-b border-gray-200/70">
                  <IoImageOutline className="w-4 h-4 text-btnColor" />
                  <span>Cover Preview</span>
                </div>
                <div className="h-48 w-full">
                  <SafeImage
                    src={imageUrl.trim()}
                    alt={title || 'Article cover preview'}
                    fallbackSrc="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80&w=800"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="content" className="block text-sm font-semibold text-secondary">
                  Article Body *
                </label>
                <span className="inline-flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                  <IoTimeOutline className="w-3.5 h-3.5 text-btnColor" />
                  {wordCount} words • ~{readMinutes} min read
                </span>
              </div>
              <textarea
                id="content"
                required
                rows={10}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your article here. Use blank lines between paragraphs for readability..."
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm text-secondary leading-relaxed"
              />
            </div>

            <div className="border-t border-gray-100 pt-6 flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
              <Link
                to="/resources"
                className="w-full sm:w-auto text-center px-6 py-3 rounded-xl text-sm font-semibold text-secondary bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-8 py-3 bg-btnColor hover:bg-btnHover text-white font-semibold rounded-xl transition-colors disabled:opacity-50 shadow-sm text-sm"
              >
                {submitting ? 'Publishing Article...' : 'Publish Article'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddBlog;
