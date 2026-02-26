import React from 'react';
import { Fruit } from '../types';

interface RightPanelProps {
  fruit: Fruit | null;
}

export const RightPanel: React.FC<RightPanelProps> = ({ fruit }) => {
  if (!fruit) {
    return (
      <div className="h-full bg-white dark:bg-gray-800 flex items-center justify-center transition-colors p-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4 sm:mb-6 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
            <svg
              className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400 dark:text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 dark:text-white mb-2">
            No Fruit Selected
          </h3>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            Select a fruit from the left panel to view its details
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-white dark:bg-gray-800 overflow-y-auto transition-colors">
      <div className="max-w-4xl mx-auto p-4 sm:p-6 md:p-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white mb-2">
            {fruit.name}
          </h2>
          <div
            className="h-1 w-16 sm:w-24 rounded"
            style={{ backgroundColor: fruit.displayColor }}
          />
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
          {/* Details Card */}
          <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4 sm:mb-6">
              Details
            </h3>

            <div className="space-y-4 sm:space-y-6">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Name
                </label>
                <p className="text-base sm:text-lg font-semibold text-gray-800 dark:text-white">
                  {fruit.name}
                </p>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Class
                </label>
                <p className="text-base sm:text-lg text-gray-800 dark:text-white">
                  {fruit.class}
                </p>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Colour
                </label>
                <div className="flex items-center gap-2 sm:gap-3">
                  <div
                    className="w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 border-gray-300 dark:border-gray-600"
                    style={{ backgroundColor: fruit.displayColor }}
                  />
                  <p className="text-base sm:text-lg text-gray-800 dark:text-white">
                    {fruit.colour}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Speciality
                </label>
                <p className="text-base sm:text-lg text-gray-800 dark:text-white">
                  {fruit.speciality}
                </p>
              </div>
            </div>
          </div>

          {/* Image Card */}
          <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4 sm:mb-6">
              Picture
            </h3>
            <div className="aspect-square rounded-lg overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-md">
              <img
                src={fruit.image}
                alt={fruit.name}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = `https://via.placeholder.com/400?text=${fruit.name}`;
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

RightPanel.displayName = 'RightPanel';