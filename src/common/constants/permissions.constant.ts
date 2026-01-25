/**
 * Permissions organized by pages/sections of the application
 */
export const PERMISSIONS = {
  // === ГОЛОВНА СТОРІНКА ===
  PAGE_MAIN: 'page:main',

  // === ПРОФІЛЬ ===
  PAGE_PROFILE: 'page:profile',

  // === РОЗСИЛКА СПОВІЩЕНЬ ===
  PAGE_ADMIN_NOTIFICATIONS: 'page:admin_notifications',
  NOTIFICATIONS_SEND_USER: 'notifications:send_user',
  NOTIFICATIONS_SEND_GROUP: 'notifications:send_group',

  // === КОНСТРУКТОР ТЕСТІВ ===
  PAGE_CONSTRUCTOR: 'page:constructor',
  TESTS_CREATE: 'tests:create',

  // === ПАНЕЛЬ: СКІЛИ ===
  PANEL_SKILLS: 'panel:skills',
  SKILLS_CREATE: 'skills:create',
  SKILLS_EDIT: 'skills:edit',
  SKILLS_DELETE: 'skills:delete',

  // === ПАНЕЛЬ: ХАРАКТЕРИСТИКИ ===
  PANEL_CHARACTERISTICS: 'panel:characteristics',
  CHARACTERISTICS_CREATE: 'characteristics:create',
  CHARACTERISTICS_DELETE: 'characteristics:delete',

  // === ПАНЕЛЬ: КОРИСТУВАЧІ ===
  PANEL_USERS: 'panel:users',
  USERS_VIEW: 'users:view',
  USERS_EDIT_ROLE: 'users:edit_role',
  USERS_DELETE: 'users:delete',
  USERS_VIEW_RESULTS: 'users:view_results',

  // === ПАНЕЛЬ: ТЕСТИ ===
  PANEL_TESTS: 'panel:tests',
  TESTS_DELETE: 'tests:delete',

  // === ПАНЕЛЬ: РОЛІ ===
  PANEL_ROLES: 'panel:roles',
  ROLES_CREATE: 'roles:create',
  ROLES_EDIT: 'roles:edit',
  ROLES_DELETE: 'roles:delete',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

/**
 * Permission groups organized by UI sections
 */
export const PERMISSION_GROUPS: Record<string, Permission[]> = {
  'Головна': [
    PERMISSIONS.PAGE_MAIN,
  ],
  'Профіль': [
    PERMISSIONS.PAGE_PROFILE,
  ],
  'Розсилка': [
    PERMISSIONS.PAGE_ADMIN_NOTIFICATIONS,
    PERMISSIONS.NOTIFICATIONS_SEND_USER,
    PERMISSIONS.NOTIFICATIONS_SEND_GROUP,
  ],
  'Конструктор': [
    PERMISSIONS.PAGE_CONSTRUCTOR,
    PERMISSIONS.TESTS_CREATE,
  ],
  'Скіли': [
    PERMISSIONS.PANEL_SKILLS,
    PERMISSIONS.SKILLS_CREATE,
    PERMISSIONS.SKILLS_EDIT,
    PERMISSIONS.SKILLS_DELETE,
  ],
  'Характеристики': [
    PERMISSIONS.PANEL_CHARACTERISTICS,
    PERMISSIONS.CHARACTERISTICS_CREATE,
    PERMISSIONS.CHARACTERISTICS_DELETE,
  ],
  'Користувачі': [
    PERMISSIONS.PANEL_USERS,
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.USERS_EDIT_ROLE,
    PERMISSIONS.USERS_DELETE,
    PERMISSIONS.USERS_VIEW_RESULTS,
  ],
  'Тести': [
    PERMISSIONS.PANEL_TESTS,
    PERMISSIONS.TESTS_DELETE,
  ],
  'Ролі': [
    PERMISSIONS.PANEL_ROLES,
    PERMISSIONS.ROLES_CREATE,
    PERMISSIONS.ROLES_EDIT,
    PERMISSIONS.ROLES_DELETE,
  ],
};

export const ALL_PERMISSIONS = Object.values(PERMISSIONS);

/**
 * Default system roles
 */
export const DEFAULT_ROLES = [
  {
    name: 'Адміністратор',
    key: 'ADMIN',
    description: 'Повний доступ до всіх функцій системи',
    permissions: ['*'],
    isSystem: true,
    isEditable: false,
  },
  {
    name: 'Експерт',
    key: 'EXPERT',
    description: 'Експерт з оцінки soft skills',
    permissions: [
      // Головна
      PERMISSIONS.PAGE_MAIN,
      // Профіль
      PERMISSIONS.PAGE_PROFILE,
      // Розсилка
      PERMISSIONS.PAGE_ADMIN_NOTIFICATIONS,
      PERMISSIONS.NOTIFICATIONS_SEND_USER,
      PERMISSIONS.NOTIFICATIONS_SEND_GROUP,
      // Панель: Користувачі (тільки перегляд)
      PERMISSIONS.PANEL_USERS,
      PERMISSIONS.USERS_VIEW,
      PERMISSIONS.USERS_VIEW_RESULTS,
    ],
    isSystem: true,
    isEditable: true,
  },
  {
    name: 'Користувач',
    key: 'USER',
    description: 'Звичайний користувач системи',
    permissions: [
      // Головна
      PERMISSIONS.PAGE_MAIN,
      // Профіль
      PERMISSIONS.PAGE_PROFILE,
    ],
    isSystem: true,
    isEditable: true,
  },
];
