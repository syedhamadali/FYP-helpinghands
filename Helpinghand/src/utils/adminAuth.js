/**
 * Admin Authentication Utility
 * 
 * Centralized admin email check used across all login/signup screens.
 * To add/remove admin emails, simply edit the ADMIN_EMAILS array below.
 */

// ─── Configurable admin email list ───────────────────────────────────
// Add any admin emails here (case-insensitive matching)
const ADMIN_EMAILS = [
  'adminhelpinghand@gmail.com',
  // Add more admin emails as needed:
  // 'superadmin@helpinghands.org',
];

/**
 * Check if the given email belongs to an admin.
 * @param {string} email - The email address to check.
 * @returns {boolean} True if the email is an admin email.
 */
export const isAdminEmail = (email) => {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
};

/**
 * Determine the effective role for a user based on their email.
 * If the email is an admin email, returns 'admin' regardless of selected role.
 * Otherwise returns the original selected role.
 * 
 * @param {string} email - The user's email address.
 * @param {string} selectedRole - The role selected on the Welcome screen.
 * @returns {string} The effective role ('admin', 'helper', or 'seeker').
 */
export const getEffectiveRole = (email, selectedRole) => {
  if (isAdminEmail(email)) {
    return 'admin';
  }
  return selectedRole || 'seeker';
};
