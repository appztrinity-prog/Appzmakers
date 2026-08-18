export const ADMIN_ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  CONTENT_MANAGER: 'content_manager',
  MANAGER: 'manager',
};

const SETTINGS_ROLES = new Set([
  ADMIN_ROLES.SUPER_ADMIN,
  ADMIN_ROLES.ADMIN,
  ADMIN_ROLES.CONTENT_MANAGER,
]);

const PANEL_ROLES = new Set([
  ...SETTINGS_ROLES,
  ADMIN_ROLES.MANAGER,
]);

export const canAccessAdminPanel = (role) => PANEL_ROLES.has(role);

export const canAccessWebsiteSettings = (role) => SETTINGS_ROLES.has(role);

export const formatAdminRole = (role) =>
  String(role || '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
