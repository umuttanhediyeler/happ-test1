import React from 'react';
import { User } from '../types';
import { MapPin, GraduationCap, Briefcase } from 'lucide-react';

interface TanisCardProps {
  user: User;
}

const TanisCard: React.FC<TanisCardProps> = ({ user }) => {
  return (
    <div className="relative w-full h-full bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-200 select-none flex flex-col">
      {/* Image Area - Flexible height */}
      <div className="relative flex-1 bg-gray-200 min-h-0">
        <img 
          src={user.avatar} 
          alt={user.name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-black/80 to-transparent" />
        <div className="absolute bottom-4 left-4 text-white">
          <h2 className="text-2xl font-bold">{user.name}</h2>
          <div className="flex items-center text-xs opacity-90 mt-1">
            <GraduationCap size={14} className="mr-1" />
            <span>{user.university}</span>
          </div>
        </div>
      </div>

      {/* Info Area - Fixed content needed at bottom */}
      <div className="p-4 bg-white shrink-0">
        <div className="flex items-center text-gray-500 text-xs mb-2">
          <Briefcase size={14} className="mr-1" />
          <span>{user.major}</span>
        </div>

        <p className="text-gray-700 leading-relaxed mb-3 text-sm line-clamp-3">
          {user.bio}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {user.interests.map((tag, idx) => (
            <span 
              key={idx} 
              className="px-2 py-1 bg-amber-50 text-amber-700 text-[10px] font-semibold rounded-full border border-amber-100"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TanisCard;