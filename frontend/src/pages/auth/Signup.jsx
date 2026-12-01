import React, { useState, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { useToast } from '../../context/useToast';
import AuthSplitLayout from '../../components/auth/AuthSplitLayout';
import signupWelcomeImg from '../../assets/signup-welcome.jpg';
import { IoEyeOutline, IoEyeOffOutline } from 'react-icons/io5';

const Signup = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { signup } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const redirectTo = location.state?.from || '/';

  const passwordStrength =
    password.length === 0
      ? null
      : password.length < 6
      ? { label: 'Too short (min 6 chars)', color: 'bg-red-500', width: 'w-1/4' }
      : password.length < 10
      ? { label: 'Good', color: 'bg-amber-500', width: 'w-2/3' }
      : { label: 'Strong', color: 'bg-emerald-600', width: 'w-full' };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const result = await signup(username.trim(), email.trim(), password);
    setSubmitting(false);

    if (result.success) {
      toast.success(`Welcome to the kitchen, ${username.trim()}!`);
      navigate(redirectTo, { replace: true });
    } else {
      setError(result.message || 'Failed to sign up. Try a different username or email.');
    }
  };

  return (
    <AuthSplitLayout
      title="Step Into the Kitchen"
      subtitle="Tie on your apron—your culinary journey starts right here."
      switchPrompt={
        <>
          Already a chef here?{' '}
          <Link
            to="/login"
            state={location.state}
            className="font-semibold text-btnColor hover:underline"
          >
            Sign in here
          </Link>
        </>
      }
      badgeText="Day One • Welcome Apprentice"
      storyTitle="Every Great Chef Starts Fresh"
      storyDescription="Bring your notebook, curiosity, and favorite flavors—our kitchen community is ready to welcome you and cook alongside you."
      illustrationSrc={signupWelcomeImg}
      illustrationAlt="A fresher cook wearing an apron with a recipe notebook and wooden spoon entering a warm kitchen as friendly cooks welcome her"
      illustrationSide="left"
    >
      {error && (
        <div
          className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm mb-6"
          role="alert"
        >
          {error}
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="username" className="block text-sm font-semibold text-secondary mb-1.5">
            Chef / Display Name
          </label>
          <input
            id="username"
            name="username"
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl placeholder-gray-400 text-secondary focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm"
            placeholder="e.g. ChefMaya"
          />
        </div>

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
            placeholder="you@example.com"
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
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 pr-11 border border-gray-200 rounded-xl placeholder-gray-400 text-secondary focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm"
              placeholder="Minimum 6 characters"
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
          {passwordStrength && (
            <div className="mt-2">
              <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${passwordStrength.color} ${passwordStrength.width}`}
                />
              </div>
              <p className="text-[11px] text-gray-500 mt-1">{passwordStrength.label}</p>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="confirm-password" className="block text-sm font-semibold text-secondary mb-1.5">
            Confirm Password
          </label>
          <input
            id="confirm-password"
            name="confirm-password"
            type={showPassword ? 'text' : 'password'}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl placeholder-gray-400 text-secondary focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm"
            placeholder="Re-enter password"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full mt-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-btnColor hover:bg-btnHover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-btnColor disabled:opacity-50 transition-colors shadow-sm"
        >
          {submitting ? 'Setting up your station...' : 'Join the Kitchen'}
        </button>
      </form>
    </AuthSplitLayout>
  );
};

export default Signup;
