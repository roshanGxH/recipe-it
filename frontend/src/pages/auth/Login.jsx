import React, { useState, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { useToast } from '../../context/useToast';
import AuthSplitLayout from '../../components/auth/AuthSplitLayout';
import loginHeadChefImg from '../../assets/login-headchef.jpg';
import { IoEyeOutline, IoEyeOffOutline } from 'react-icons/io5';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const redirectTo = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    const result = await login(email.trim(), password);
    setSubmitting(false);

    if (result.success) {
      toast.success('Welcome back to the kitchen, Chef!');
      navigate(redirectTo, { replace: true });
    } else {
      setError(result.message || 'Invalid email or password.');
    }
  };

  return (
    <AuthSplitLayout
      title="Welcome Back, Chef"
      subtitle="Step back behind the pass—your kitchen brigade is ready."
      switchPrompt={
        <>
          New to Recipe-It?{' '}
          <Link
            to="/signup"
            state={location.state}
            className="font-semibold text-btnColor hover:underline"
          >
            Start as a fresher cook
          </Link>
        </>
      }
      badgeText="Chief Cook • Kitchen Brigade"
      storyTitle="The Kitchen Awaits Its Chief"
      storyDescription="From your very first apron to leading the pass—sign in to share signature dishes, refine recipes, and inspire fellow cooks."
      illustrationSrc={loginHeadChefImg}
      illustrationAlt="A woman who has become the head chef standing proudly at the kitchen island while fellow cooks clap and welcome her"
      illustrationSide="right"
    >
      {error && (
        <div
          className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm mb-6"
          role="alert"
        >
          {error}
        </div>
      )}

      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email-address" className="block text-sm font-semibold text-secondary mb-1.5">
            Email Address
          </label>
          <input
            id="email-address"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl placeholder-gray-400 text-secondary focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm"
            placeholder="chef@recipeit.com"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-semibold text-secondary mb-1.5">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 pr-11 border border-gray-200 rounded-xl placeholder-gray-400 text-secondary focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm"
              placeholder="Enter your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-secondary p-1"
            >
              {showPassword ? (
                <IoEyeOffOutline className="w-4 h-4" />
              ) : (
                <IoEyeOutline className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 px-4 rounded-xl text-sm font-semibold text-white bg-btnColor hover:bg-btnHover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-btnColor disabled:opacity-50 transition-colors shadow-sm"
        >
          {submitting ? 'Entering Kitchen...' : 'Sign In as Chef'}
        </button>
      </form>
    </AuthSplitLayout>
  );
};

export default Login;
