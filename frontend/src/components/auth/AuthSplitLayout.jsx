import React from 'react';
import BrandLogo from '../ui/BrandLogo';

const AuthSplitLayout = ({
  title,
  subtitle,
  switchPrompt,
  storyTitle,
  storyDescription,
  illustrationSrc,
  illustrationAlt,
  illustrationSide = 'left',
  children,
}) => {
  const isRight = illustrationSide === 'right';

  return (
    <div className="relative min-h-[calc(100vh-68px)] w-full overflow-x-hidden">
      {/* Desktop: Fixed full-area background image starting cleanly below the sticky header */}
      <div
        aria-hidden="true"
        className="hidden lg:block fixed inset-x-0 top-[68px] bottom-0 z-0 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{ backgroundImage: `url(${illustrationSrc})` }}
      />

      {/* Subtle bottom-only gradient on desktop so story text stays legible while keeping people crisp */}
      <div
        aria-hidden="true"
        className="hidden lg:block fixed inset-x-0 top-[68px] bottom-0 z-0 pointer-events-none"
        style={{
          background: isRight
            ? 'linear-gradient(180deg, rgba(27,38,41,0) 58%, rgba(27,38,41,0.78) 100%), linear-gradient(90deg, rgba(249,247,243,0.18) 0%, rgba(27,38,41,0) 45%)'
            : 'linear-gradient(180deg, rgba(27,38,41,0) 58%, rgba(27,38,41,0.78) 100%), linear-gradient(270deg, rgba(249,247,243,0.18) 0%, rgba(27,38,41,0) 45%)',
        }}
      />

      {/* Mobile / Tablet: Clean full-width top scene card */}
      <div className="lg:hidden relative w-full h-64 sm:h-80 bg-secondary overflow-hidden">
        <img
          src={illustrationSrc}
          alt={illustrationAlt}
          className="w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(27,38,41,0) 40%, rgba(27,38,41,0.88) 100%)',
          }}
        />
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h2 className="text-xl sm:text-2xl font-bold font-serif leading-snug">{storyTitle}</h2>
          <p className="text-xs text-gray-200 mt-1 line-clamp-2">{storyDescription}</p>
        </div>
      </div>

      {/* Main Content Grid over the fixed background */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8 lg:min-h-[calc(100vh-68px)] flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Desktop Story Overlay Column (kept open so the kitchen scene shines through) */}
          <div
            className={`hidden lg:flex lg:col-span-7 flex-col justify-end min-h-[540px] py-2 ${
              isRight ? 'lg:order-2 items-end text-right' : 'lg:order-1 items-start text-left'
            }`}
          >
            <div className="max-w-lg space-y-2">
              <h2 className="text-3xl xl:text-4xl font-bold font-serif text-white leading-tight drop-shadow-md">
                {storyTitle}
              </h2>
              <p className="text-sm text-gray-100 leading-relaxed drop-shadow">
                {storyDescription}
              </p>
            </div>
          </div>

          {/* Floating Form Card Column */}
          <div
            className={`lg:col-span-5 ${
              isRight ? 'lg:order-1' : 'lg:order-2'
            }`}
          >
            <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-elevated border border-white/80 p-6 sm:p-8 lg:p-9">
              <div className="mb-5">
                <div className="mb-3.5">
                  <BrandLogo to="/" size="sm" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-secondary font-serif tracking-tight">
                  {title}
                </h1>
                {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
                {switchPrompt && <div className="mt-1.5 text-sm text-gray-500">{switchPrompt}</div>}
              </div>

              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthSplitLayout;
