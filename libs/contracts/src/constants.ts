// API Route Constants
export const API_ROUTES = {
    AUTH: {
        LOGIN: '/auth/login',
        REFRESH: '/auth/refresh',
        LOGOUT: '/auth/logout',
        ME: '/auth/me'
    },
    LEADS: {
        BASE: '/leads',
        BY_ID: (id: string) => `/leads/${id}`,
        EXPORT: '/leads/export',
        PUBLIC_SUBMIT: '/leads/public/submit'
    },
    USERS: {
        BASE: '/users',
        BY_ID: (id: string) => `/users/${id}`
    },
    AUDIT: {
        BASE: '/audit',
        BY_LEAD: (leadId: string) => `/audit/lead/${leadId}`
    }
} as const;

// Validation Constants
export const VALIDATION = {
    EMAIL_REGEX: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    PHONE_REGEX: /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
    PASSWORD_MIN_LENGTH: 8,
    NAME_MIN_LENGTH: 2,
    NAME_MAX_LENGTH: 100,
    NOTES_MAX_LENGTH: 2000
} as const;

// Pagination Defaults
export const PAGINATION = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100
} as const;

// Rate Limiting
export const RATE_LIMIT = {
    PUBLIC_LEAD_SUBMIT: {
        WINDOW_MS: 60 * 1000, // 1 minute
        MAX_REQUESTS: 3
    },
    AUTH_LOGIN: {
        WINDOW_MS: 15 * 60 * 1000, // 15 minutes
        MAX_REQUESTS: 5
    }
} as const;
