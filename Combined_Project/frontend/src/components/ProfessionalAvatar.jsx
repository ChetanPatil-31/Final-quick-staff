import React from 'react';
import staffDefaultAvatar from '../assets/staff_default_avatar.png';

/**
 * ProfessionalAvatar Component
 * Uses the provided staff/worker avatar image as default fallback.
 * Circular rounded display with optional camera badge overlay.
 */
const ProfessionalAvatar = ({ 
  name = "", 
  role = "", 
  imageUrl = null, 
  size = "md", 
  showBadge = false, 
  className = "" 
}) => {
  // Size mapping
  const sizeClasses = {
    xs: "size-8",
    sm: "size-12",
    md: "size-24",
    lg: "size-32",
    xl: "size-40"
  };

  const currentSizeClass = sizeClasses[size] || sizeClasses.md;

  // Determine the src: use provided imageUrl if valid, otherwise use the default avatar
  const validImageUrl = imageUrl && !imageUrl.includes('placeholder') ? imageUrl : null;

  return (
    <div className={`relative flex flex-col items-center group ${className}`}>
      <div className={`relative ${currentSizeClass} rounded-full overflow-visible`}>
        {/* Main Avatar Circle */}
        <div className="w-full h-full rounded-full overflow-hidden border-2 border-white dark:border-gray-800 shadow-lg flex items-center justify-center">
          <img 
            src={validImageUrl || staffDefaultAvatar} 
            alt={name || 'Staff Avatar'} 
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = staffDefaultAvatar;
            }}
          />
        </div>

        {/* Camera Badge overlay */}
        {showBadge && (
          <div className="absolute bottom-[2%] right-[2%] size-[28%] bg-[#00aeef] rounded-full border-2 border-white dark:border-gray-800 flex items-center justify-center shadow-md">
            <span className="material-symbols-outlined text-white !text-[55%]">photo_camera</span>
          </div>
        )}
      </div>

      {/* Optional labels below if needed */}
      {(name || role) && size === 'xl' && (
        <div className="mt-4 text-center">
          {name && <h3 className="text-2xl font-bold dark:text-white">{name}</h3>}
          {role && <p className="text-gray-500 dark:text-gray-400 capitalize">{role}</p>}
        </div>
      )}
    </div>
  );
};

export default ProfessionalAvatar;
