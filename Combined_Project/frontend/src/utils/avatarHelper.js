
import staffDefaultAvatar from '../assets/staff_default_avatar.png';

/**
 * Returns the professional staff avatar image.
 * Used as a fallback when no profile image is available.
 */
export const getProfessionalAvatar = (name = "", gender = null) => {
  return staffDefaultAvatar;
};
