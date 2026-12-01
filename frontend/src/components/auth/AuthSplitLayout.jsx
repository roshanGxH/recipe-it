import React from 'react';
import BrandLogo from '../ui/BrandLogo';

const AuthSplitLayout = ({
  title,
  subtitle,
  switchPrompt,
  badgeText,
  storyTitle,
  storyDescription,
  illustrationSrc,
  illustrationAlt,
  illustrationSide = 'left',
  children,
}) => {
  const isRight = illustrationSide === 'right';

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-8 sm:py-12 sm:px-6 lg:px-8 bg-primary">
      <div className="max-w-5xl w-full bg-white rounded-3xl shadow-elevated border border-secondary/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Illustration Panel */}
        <div
          className={`relative lg:col-span-6 bg-surfaceMuted text-white min-h-[340px] sm:min-h-[400px] lg:min-h-[640px] flex flex-col justify-between overflow-hidden ${
            isRight ? 'lg:order-2' : 'lg:order-1'
          }`}
        >
          <img
            src={illustrationSrc}
            alt={illustrationAlt}
            className="absolute inset-0 w-full h-full object-cover object-top"
          />

          {/* Bottom-only warm editorial scrim so faces and kitchen stay crisp */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(27,38,41,0) 48%, rgba(27,38,41,0.68) 76%, rgba(27,38,41,0.94) 100%)',
            }}
          />

          {/* Top Story Badge */}
          <div className="relative z-10 p-5 sm:p-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary/85 backdrop-blur-sm border border-btnLight/40 text-btnLight text-[11px] font-bold uppercase tracking-widest shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-btnLight" />
              {badgeText}
            </span>
          </div>

          {/* Bottom Story Caption */}
          <div className="relative z-10 p-6 sm:p-8 space-y-1.5">
            <h2 className="text-2xl sm:text-[26px] font-bold font-serif text-white leading-snug drop-shadow-sm">
              {storyTitle}
            </h2>
            <p className="text-xs sm:text-sm text-gray-200 leading-relaxed max-w-md">
              {storyDescription}
            </p>
          </div>
        </div>

        {/* Form Panel */}
        <div
          className={`lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center bg-white ${
            isRight ? 'lg:order-1' : 'lg:order-2'
          }`}
        >
          <div className="mb-7">
            <div className="mb-5">
              <BrandLogo to="/" size="sm" showTagline />
            </div>
            <h1 className="text-3xl font-bold text-secondary font-serif tracking-tight">
              {title}
            </h1>
            {subtitle && <p className="mt-1.5 text-sm text-gray-500">{subtitle}</p>}
            {switchPrompt && <div className="mt-2 text-sm text-gray-500">{switchPrompt}</div>}
          </div>

          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthSplitLayout;
