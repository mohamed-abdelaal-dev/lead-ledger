// Lead Status Enum
export enum LeadStatus {
    New = 'New',
    Contacted = 'Contacted',
    Qualified = 'Qualified',
    Disqualified = 'Disqualified'
}

// User Role Enum
export enum UserRole {
    Admin = 'Admin',
    Agent = 'Agent',
    Viewer = 'Viewer'
}

// Permission Enum
export enum Permission {
    LeadsRead = 'leads:read',
    LeadsWrite = 'leads:write',
    LeadsDelete = 'leads:delete',
    LeadsExport = 'leads:export',
    UsersRead = 'users:read',
    UsersWrite = 'users:write',
    AuditRead = 'audit:read'
}

// Role-Permission Mapping
export const RolePermissions: Record<UserRole, Permission[]> = {
    [UserRole.Admin]: Object.values(Permission),
    [UserRole.Agent]: [
        Permission.LeadsRead,
        Permission.LeadsWrite,
        Permission.LeadsExport,
        Permission.AuditRead
    ],
    [UserRole.Viewer]: [Permission.LeadsRead]
};
