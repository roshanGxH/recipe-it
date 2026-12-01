import React, { useState, useContext, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import DesktopNav from './DesktopNav';
import MobileNav from '../MobileNav';
import { AuthContext } from '../../context/AuthContext';
import { useToast } from '../../context/useToast';

const MENU_ITEMS = [
  { label: 'Recipes', path: '/recipes', matchPaths: ['/', '/recipes'] },
  { label: 'Resources', path: '/resources', matchPaths: ['/resources'] },
  { label: 'AI Chef', path: '/ai-agent', matchPaths: ['/ai-agent'], highlight: true },
];

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout, loading } = useContext(AuthContext);
  const toast = useToast();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    toast.info('You have been signed out.');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-primary/85 backdrop-blur-md border-b border-secondary/10 no-print">
      <div className="max-w-7xl mx-auto">
        <div className="hidden md:block">
          <DesktopNav
            menuItems={MENU_ITEMS}
            user={user}
            loading={loading}
            logout={handleLogout}
          />
        </div>
        <div className="md:hidden">
          <MobileNav
            menuItems={MENU_ITEMS}
            isOpen={mobileOpen}
            onOpen={() => setMobileOpen(true)}
            onClose={() => setMobileOpen(false)}
            user={user}
            loading={loading}
            logout={handleLogout}
          />
        </div>
      </div>
    </header>
  );
};

export default Header;
