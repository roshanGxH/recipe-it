import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import BrandLogo from '../ui/BrandLogo';
import {
  IoAddOutline,
  IoBookOutline,
  IoChevronDownOutline,
  IoLogOutOutline,
} from 'react-icons/io5';
import { LuChefHat } from 'react-icons/lu';

const DesktopNav = ({ menuItems, user, loading, logout }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const userInitial = user?.username ? user.username.charAt(0).toUpperCase() : 'C';

  return (
    <nav className="h-[68px] flex justify-between items-center px-6 lg:px-10" aria-label="Main navigation">
      {/* Brand Lockup */}
      <BrandLogo to="/" size="md" showTagline />

      {/* Primary Links */}
      <ul className="flex items-center gap-1.5 bg-white/75 p-1 rounded-full border border-secondary/10 shadow-sm">
        {menuItems.map((item) => {
          const isActive =
            item.matchPaths.includes(location.pathname) ||
            (item.path === '/recipes' && location.pathname.startsWith('/recipes/') && location.pathname !== '/recipes/new');

          return (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-secondary text-white shadow-sm'
                    : 'text-secondary/80 hover:text-secondary hover:bg-surfaceMuted/70'
                }`}
              >
                {item.highlight && (
                  <LuChefHat
                    className={`w-3.5 h-3.5 ${isActive ? 'text-btnLight' : 'text-btnColor'}`}
                  />
                )}
                <span>{item.label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {loading ? (
          <div className="h-9 w-32 rounded-full bg-secondary/10 animate-pulse" />
        ) : user ? (
          <div className="flex items-center gap-2.5">
            <Link
              to="/recipes/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-btnColor text-white hover:bg-btnHover transition-colors shadow-sm"
            >
              <IoAddOutline className="w-4 h-4" />
              <span>Add Recipe</span>
            </Link>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-white border border-secondary/15 hover:border-btnColor/40 transition-colors shadow-sm"
              >
                <span className="w-7 h-7 rounded-full bg-secondary text-white text-xs font-bold flex items-center justify-center">
                  {userInitial}
                </span>
                <span className="text-sm font-semibold text-secondary max-w-[110px] truncate">
                  {user.username}
                </span>
                <IoChevronDownOutline
                  className={`w-3.5 h-3.5 text-gray-500 transition-transform duration-200 ${
                    menuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-elevated border border-gray-100 py-2 animate-scaleIn origin-top-right z-50"
                >
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">
                      Signed in as
                    </p>
                    <p className="text-sm font-bold text-secondary truncate">{user.username}</p>
                  </div>

                  <Link
                    to="/recipes/new"
                    role="menuitem"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-secondary hover:bg-primary transition-colors"
                  >
                    <IoAddOutline className="w-4 h-4 text-btnColor" />
                    <span>Share a Recipe</span>
                  </Link>
                  <Link
                    to="/blogs/new"
                    role="menuitem"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-secondary hover:bg-primary transition-colors"
                  >
                    <IoBookOutline className="w-4 h-4 text-btnColor" />
                    <span>Write an Article</span>
                  </Link>

                  <div className="my-1 border-t border-gray-100" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors text-left font-medium"
                  >
                    <IoLogOutOutline className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="text-secondary text-sm font-semibold py-2 px-4 rounded-full hover:bg-secondary/5 transition-colors"
            >
              Log In
            </Link>
            <Link
              to="/signup"
              className="bg-btnColor hover:bg-btnHover text-white text-sm font-semibold py-2 px-5 rounded-full transition-colors shadow-sm"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default DesktopNav;
