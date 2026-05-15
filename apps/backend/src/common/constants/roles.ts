export const USER_ROLES = ['user', 'admin', 'super_admin'] as const;

export type UserRoleValue = (typeof USER_ROLES)[number];
