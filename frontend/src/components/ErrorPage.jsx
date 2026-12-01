import React from 'react';
import { Link, useRouteError } from 'react-router-dom';
import { IoArrowBackOutline } from 'react-icons/io5';
import { LuChefHat } from 'react-icons/lu';
import BrandLogo from './ui/BrandLogo';

const ErrorPage = () => {
  const error = useRouteError();
  const status = error?.status || 404;

  return (
    <main className="min-h-screen flex items-center justify-center bg-primary px-6 py-20">
      <div className="max-w-lg w-full bg-white rounded-3xl p-8 sm:p-12 shadow-card border border-secondary/10 text-center">
        <div className="flex justify-center mb-5">
          <BrandLogo to="/" size="lg" showWordmark={false} />
        </div>

        <p className="text-xs font-bold uppercase tracking-widest text-btnColor">Error {status}</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-secondary font-serif">
          {status === 404 ? 'Page not found' : 'Something went wrong'}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-gray-500 leading-relaxed">
          {status === 404
            ? "Sorry, we couldn't find that recipe or page in our kitchen."
            : error?.statusText || error?.message || 'An unexpected error occurred.'}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-white hover:bg-opacity-90 transition-opacity"
          >
            <IoArrowBackOutline className="w-4 h-4" />
            <span>Back to Recipes</span>
          </Link>
          <Link
            to="/ai-agent"
            className="inline-flex items-center gap-2 rounded-full bg-btnColor px-5 py-2.5 text-sm font-semibold text-white hover:bg-btnHover transition-colors"
          >
            <LuChefHat className="w-4 h-4" />
            <span>Try AI Chef</span>
          </Link>
        </div>
      </div>
    </main>
  );
};

export default ErrorPage;
