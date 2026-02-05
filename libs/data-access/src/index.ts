// Adapters
export { LocalStorageAdapter } from './adapters/local-storage.adapter';
export type { DbSchema } from './adapters/local-storage.adapter';

// Facades
export { LeadFacade } from './facades/lead.facade';
export type { Lead, CreateLeadDto, UpdateLeadDto, LeadFilter, PaginatedResponse } from './facades/lead.facade';

export { UserFacade } from './facades/user.facade';
export type { User, CreateUserDto, UpdateUserDto } from './facades/user.facade';

export { AuditFacade } from './facades/audit.facade';
export type { AuditLog, AuditFilter, PaginatedAuditResponse } from './facades/audit.facade';

export { AuthFacade } from './facades/auth.facade';
