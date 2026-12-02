import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { IoBookOutline, IoRestaurantOutline } from 'react-icons/io5';
import { LuChefHat } from 'react-icons/lu';
import { AuthContext } from '../context/AuthContext';
import BrandLogo from './ui/BrandLogo';

const Footer = () => {
  const { user } = useContext(AuthContext);

  return (
    <footer className="relative z-10 bg-secondary text-white border-t border-white/10 mt-auto no-print">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-2 space-y-4">
            <BrandLogo to="/" size="md" variant="light" showTagline />
            <p className="text-sm text-gray-300 max-w-md leading-relaxed">
              A warm digital kitchen for discovering trusted community recipes, reading culinary
              techniques, and turning everyday pantry ingredients into memorable meals.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h4 className="text-xs font-sans font-bold uppercase tracking-widest text-btnLight mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li>
                <Link to="/recipes" className="inline-flex items-center gap-2 hover:text-white transition-colors">
                  <IoRestaurantOutline className="w-4 h-4 text-btnLight" />
                  Browse Recipes
                </Link>
              </li>
              <li>
                <Link to="/resources" className="inline-flex items-center gap-2 hover:text-white transition-colors">
                  <IoBookOutline className="w-4 h-4 text-btnLight" />
                  Culinary Resources
                </Link>
              </li>
              <li>
                <Link to="/ai-agent" className="inline-flex items-center gap-2 hover:text-white transition-colors">
                  <LuChefHat className="w-4 h-4 text-btnLight" />
                  AI Culinary Agent
                </Link>
              </li>
            </ul>
          </div>

          {/* Contribute */}
          <div>
            <h4 className="text-xs font-sans font-bold uppercase tracking-widest text-btnLight mb-4">
              Kitchen Studio
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-300">
              {user ? (
                <>
                  <li>
                    <Link to="/recipes/new" className="hover:text-white transition-colors">
                      Share a Recipe
                    </Link>
                  </li>
                  <li>
                    <Link to="/blogs/new" className="hover:text-white transition-colors">
                      Write an Article
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/login" className="hover:text-white transition-colors">
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link to="/signup" className="hover:text-white transition-colors">
                      Create Account
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
          <p>© {new Date().getFullYear()} Recipe-It. Crafted for home cooks & culinary explorers.</p>
          <p className="text-gray-500">Fresh ingredients • Clear steps • Smart pantry matching</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
