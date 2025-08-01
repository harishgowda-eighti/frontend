// DashboardCard.tsx
import React, { ReactNode } from 'react';
import Link from 'next/link';

interface DashboardCardProps {
  heading: string;
  variant?: 'primary' | 'secondary' | 'accent' | 'default';
  href: string;
  children: ReactNode;
  tooltip?: string;
  extraHeading?: string;
}

const DashboardCard: React.FC<DashboardCardProps> = ({
  heading,
  variant = 'default',
  href,
  tooltip,
  children,
  extraHeading,
}) => {
  const cardClasses = {
    primary: 'bg-gradient-to-br from-blue-600 to-blue-800 text-white',
    secondary: 'bg-gradient-to-br from-purple-600 to-indigo-800 text-white',
    accent: 'bg-gradient-to-br from-emerald-500 to-teal-700 text-white',
    default: 'bg-white text-gray-800 border border-gray-200',
  };

  const currentCardClasses = cardClasses[variant];
  const contentTextColor = variant === 'default' ? 'text-gray-700' : 'text-white text-opacity-90';
  const extraHeadingTextColor = variant === 'default' ? 'text-gray-900' : 'text-white';
  const tooltipIconColor = variant === 'default' ? 'text-gray-500' : 'text-white text-opacity-70';

  return (
    <Link href={href} className="group">
      <div className={`block p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer relative
      ${currentCardClasses}`}>

        <div className="flex items-center gap-3 mb-4">
          <h2 className={`text-3xl font-extrabold tracking-tight ${extraHeadingTextColor}`}>{heading}</h2>
          {tooltip && (
            <div className="relative group/info-tooltip">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`h-6 w-6 cursor-pointer ${tooltipIconColor} hover:opacity-100 transition-opacity`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              {/* === TOOLTIP POSITIONING CHANGES START HERE === */}
              <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 p-3 text-sm rounded-lg opacity-0 group-hover/info-tooltip:opacity-100 transition-all duration-300 scale-95 group-hover/info-tooltip:scale-100 origin-right z-50 shadow-xl
                          bg-gray-800 text-gray-100 border border-gray-700 font-medium whitespace-normal break-words max-w-xs">
                {/* ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
                    CHANGES:
                    - right-full: Positions the right edge of the tooltip at the left edge of the parent (the icon).
                    - mr-2: Adds a small margin to the right (between icon and tooltip).
                    - origin-right: Makes the tooltip animate/scale from its right edge.
                */}
                {tooltip}
              </div>
              {/* === TOOLTIP POSITIONING CHANGES END HERE === */}
            </div>
          )}
        </div>

        <div className={`text-lg leading-relaxed mb-6 ${contentTextColor}`}>
  {children}
</div>

        {extraHeading && (
          <div className={`flex items-center justify-between mt-6 pt-4 border-t border-current border-opacity-20 ${extraHeadingTextColor}`}>
            <h1 className="text-2xl font-bold">{extraHeading}</h1>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 opacity-70 group-hover:opacity-100 transition-opacity">
              <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
            </svg>
          </div>
        )}
      </div>
    </Link>
  );
};

export default DashboardCard;