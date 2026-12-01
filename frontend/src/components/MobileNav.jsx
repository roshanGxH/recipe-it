import React, { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import BrandLogo from './ui/BrandLogo';
import {
  IoCloseOutline,
  IoMenuOutline,
  IoAddOutline,
  IoBookOutline,
  IoLogOutOutline,
} from 'react-icons/io5';
import { LuChefHat } from 'react-icons/lu';

const MobileNav = ({ menuItems, isOpen, onClose, onOpen, user, loading, logout }) => {
  const location = useLocation();

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const userInitial = user?.username ? user.username.charAt(0).toUpperCase() : 'C';

  return (
    <div className="h-[64px] flex justify-between items-center px-5">
      <BrandLogo to="/" size="sm" />

      <button
        type="button"
        onClick={onOpen}
        className="text-secondary hover:text-btnColor focus:outline-none p-2 rounded-xl hover:bg-secondary/5 transition-colors"
        aria-label="Open Navigation Menu"
        aria-expanded={isOpen}
      >
        <IoMenuOutline className="w-7 h-7" />
      </button>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-secondary/50 backdrop-blur-sm z-40 animate-fadeIn"
          onClick={onClose}
        />
      )}

      {/* Slide-in Drawer */}
      <aside
        className={`fixed top-0 bottom-0 right-0 z-50 w-80 max-w-[85vw] bg-white p-6 shadow-elevated transition-transform duration-300 ease-out flex flex-col justify-between ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Mobile navigation"
      >
        <div>
          <div className="flex justify-between items-center pb-5 border-b border-gray-100">
            <BrandLogo to="/" size="sm" onClick={onClose} />
            <button
              type="button"
              onClick={onClose}
              className="text-secondary hover:text-btnColor focus:outline-none p-1.5 rounded-xl hover:bg-gray-100 transition-colors"
              aria-label="Close Menu"
            >
              <IoCloseOutline className="w-6 h-6" />
            </button>
          </div>

          <ul className="flex flex-col gap-1.5 mt-6">
            {menuItems.map((item) => {
              const isActive =
                item.matchPaths.includes(location.pathname) ||
                (item.path === '/recipes' && location.pathname.startsWith('/recipes/') && location.pathname !== '/recipes/new');

              return (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    onClick={onClose}
                    className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                      isActive
                        ? 'bg-secondary text-white'
                        : 'text-secondary hover:bg-surfaceMuted'
                    }`}
                  >
                    {item.highlight && <LuChefHat className="w-4 h-4 text-btnColor" />}
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>

          {user && (
            <div className="mt-6 pt-5 border-t border-gray-100 space-y-1.5">
              <p className="px-4 text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
                Studio Actions
              </p>
              <Link
                to="/recipes/new"
                onClick={onClose}
                className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-btnColor hover:bg-btnColor/10 transition-colors"
              >
                <IoAddOutline className="w-5 h-5" />
                <span>Add Recipe</span>
              </Link>
              <Link
                to="/blogs/new"
                onClick={onClose}
                className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-btnColor hover:bg-btnColor/10 transition-colors"
              >
                <IoBookOutline className="w-5 h-5" />
                <span>Write Article</span>
              </Link>
            </div>
          )}
        </div>

        <div className="pt-5 border-t border-gray-100">
          {loading ? (
            <div className="h-11 rounded-xl bg-gray-100 animate-pulse" />
          ) : user ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 px-2">
                <span className="w-9 h-9 rounded-full bg-secondary text-white text-sm font-bold flex items-center justify-center">
                  {userInitial}
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Signed in as</p>
                  <p className="text-sm font-bold text-secondary truncate">{user.username}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  logout();
                  onClose();
                }}
                className="w-full flex items-center justify-center gap-2 bg-secondary text-white py-2.5 px-4 rounded-xl font-semibold text-sm hover:bg-opacity-90 transition-opacity"
              >
                <IoLogOutOutline className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <Link
                to="/login"
                onClick={onClose}
                className="text-secondary py-2.5 px-4 rounded-xl border border-secondary/20 hover:bg-secondary/5 transition-colors text-center font-semibold text-sm"
              >
                Log In
              </Link>
              <Link
                to="/signup"
                onClick={onClose}
                className="bg-btnColor hover:bg-btnHover text-white py-2.5 px-4 rounded-xl transition-colors shadow-sm text-center font-semibold text-sm"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};

export default MobileNav;
