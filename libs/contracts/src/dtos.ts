import { LeadStatus, UserRole } from './enums';

// ============ Lead DTOs ============

export interface CreateLeadDto {
    fullName: string;
    email: string;
    phone: string;
    notes?: string;
    consent: boolean;
    honeypot?: string; // Spam protection - should be empty
}

export interface UpdateLeadDto {
    fullName?: string;
    email?: string;
    phone?: string;
    notes?: string;
    status?: LeadStatus;
    tags?: string[];
    assignedTo?: string | null;
}

export interface LeadDto {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    notes: string | null;
    consent: boolean;
    status: LeadStatus;
    tags: string[];
    assignedTo: string | null;
    assignedToName: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface LeadFilterDto {
    search?: string;
    status?: LeadStatus[];
    assignedTo?: string;
    tags?: string[];
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
    sortBy?: 'createdAt' | 'updatedAt' | 'fullName' | 'status';
    sortOrder?: 'asc' | 'desc';
}

// ============ Auth DTOs ============

export interface LoginDto {
    email: string;
    password: string;
}

export interface TokensDto {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}

export interface RefreshTokenDto {
    refreshToken: string;
}

// ============ User DTOs ============

export interface UserDto {
    id: string;
    email: string;
    fullName: string;
    role: UserRole;
    createdAt: string;
    updatedAt: string;
}

export interface CreateUserDto {
    email: string;
    password: string;
    fullName: string;
    role: UserRole;
}

export interface UpdateUserDto {
    fullName?: string;
    role?: UserRole;
    password?: string;
}

// ============ Audit DTOs ============

export interface AuditLogDto {
    id: string;
    leadId: string;
    leadName: string;
    userId: string;
    userName: string;
    action: string;
    previousValue: Record<string, unknown> | null;
    newValue: Record<string, unknown> | null;
    createdAt: string;
}

export interface AuditFilterDto {
    leadId?: string;
    userId?: string;
    action?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
}

// ============ Common DTOs ============

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    message?: string;
    errors?: string[];
}
