export const PERMISSIONS = {
  PAGE_MAIN: 'page:main',
  PAGE_PROFILE: 'page:profile',

  PAGE_CONSTRUCTOR: 'page:constructor',
  TESTS_CREATE: 'tests:create',
  TESTS_DELETE: 'tests:delete',

  SKILLS_VIEW: 'skills:view',
  SKILLS_CREATE: 'skills:create',
  SKILLS_EDIT: 'skills:edit',
  SKILLS_DELETE: 'skills:delete',

  CHARACTERISTICS_VIEW: 'characteristics:view',
  CHARACTERISTICS_CREATE: 'characteristics:create',
  CHARACTERISTICS_DELETE: 'characteristics:delete',

  USERS_VIEW: 'users:view',
  USERS_VIEW_RESULTS: 'users:view_results',
  USERS_EDIT_ROLE: 'users:edit_role',
  USERS_DELETE: 'users:delete',

  NOTIFICATIONS_SEND: 'notifications:send',

  FEEDBACK_VIEW: 'feedback:view',
  FEEDBACK_CREATE: 'feedback:create',
  FEEDBACK_MANAGE: 'feedback:manage',

  ROLES_VIEW: 'roles:view',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ALL_PERMISSIONS = Object.values(PERMISSIONS);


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
    description: 'Надсилання сповіщень, фідбеки, перегляд користувачів та скілів',
    permissions: [
      PERMISSIONS.PAGE_MAIN,
      PERMISSIONS.PAGE_PROFILE,
      PERMISSIONS.SKILLS_VIEW,
      PERMISSIONS.CHARACTERISTICS_VIEW,
      PERMISSIONS.USERS_VIEW,
      PERMISSIONS.USERS_VIEW_RESULTS,
      PERMISSIONS.NOTIFICATIONS_SEND,
      PERMISSIONS.FEEDBACK_VIEW,
      PERMISSIONS.FEEDBACK_CREATE,
      PERMISSIONS.FEEDBACK_MANAGE,
    ],
    isSystem: true,
    isEditable: false,
  },
  {
    name: 'Користувач',
    key: 'USER',
    description: 'Проходження тестів та перегляд власних результатів',
    permissions: [
      PERMISSIONS.PAGE_MAIN,
      PERMISSIONS.PAGE_PROFILE,
      PERMISSIONS.SKILLS_VIEW,
      PERMISSIONS.CHARACTERISTICS_VIEW,
      PERMISSIONS.FEEDBACK_VIEW,
    ],
    isSystem: true,
    isEditable: false,
  },
];

export const PERMISSION_GROUPS: Record<string, Permission[]> = {
  'Сторінки': [
    PERMISSIONS.PAGE_MAIN,
    PERMISSIONS.PAGE_PROFILE,
  ],
  'Скіли': [
    PERMISSIONS.SKILLS_VIEW,
    PERMISSIONS.SKILLS_CREATE,
    PERMISSIONS.SKILLS_EDIT,
    PERMISSIONS.SKILLS_DELETE,
  ],
  'Характеристики': [
    PERMISSIONS.CHARACTERISTICS_VIEW,
    PERMISSIONS.CHARACTERISTICS_CREATE,
    PERMISSIONS.CHARACTERISTICS_DELETE,
  ],
  'Користувачі': [
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.USERS_VIEW_RESULTS,
    PERMISSIONS.USERS_EDIT_ROLE,
    PERMISSIONS.USERS_DELETE,
  ],
  'Тести': [
    PERMISSIONS.PAGE_CONSTRUCTOR,
    PERMISSIONS.TESTS_CREATE,
    PERMISSIONS.TESTS_DELETE,
  ],
  'Сповіщення': [
    PERMISSIONS.NOTIFICATIONS_SEND,
  ],
  'Фідбеки': [
    PERMISSIONS.FEEDBACK_VIEW,
    PERMISSIONS.FEEDBACK_CREATE,
    PERMISSIONS.FEEDBACK_MANAGE,
  ],
  'Ролі': [
    PERMISSIONS.ROLES_VIEW,
  ],
};
