import React from 'react';
import { ViewState } from '../types';
import { Heart, Rocket, LayoutDashboard, User } from 'lucide-react';

interface NavigationProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, setView }) => {
  // Navigation shouldn't show on onboarding
  if (currentView === 'onboarding') return null;

  const navItems = [
    { id: 'tanis', label: 'Tanış', icon: Heart, color: 'text-amber-500' },
    { id: 'gelisim', label: 'Gelişim', icon: Rocket, color: 'text-blue-500' },
    { id: 'pano', label: 'Pano', icon: LayoutDashboard, color: 'text-green-500' },
    { id: 'profile', label: 'Profil', icon: User, color: 'text-gray-500' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe pt-2 px-6 h-20 shadow-lg z-50">
      <div className="flex justify-between items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          const Icon = item.icon;
          
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id as ViewState)}
              className={`flex flex-col items-center justify-center w-16 transition-all duration-200 ${
                isActive ? 'transform -translate-y-1' : 'opacity-60 hover:opacity-100'
              }`}
            >
              <div className={`p-2 rounded-full ${isActive ? 'bg-gray-100' : ''}`}>
                <Icon 
                  size={24} 
                  className={isActive ? item.color : 'text-gray-600'} 
                  fill={isActive && item.id === 'tanis' ? 'currentColor' : 'none'}
                />
              </div>
              <span className={`text-xs mt-1 font-medium ${isActive ? 'text-gray-900' : 'text-gray-500'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Navigation;