import { describe, expect, it } from 'vitest';
import {
  canAccessAdminDashboard,
  canAccessProject,
  canCreateConversation,
  canManageIntegrations,
  canReadConversationMessages,
} from './index';

const admin = { id: 'u1', role: 'admin' as const, projectId: 'p1' };
const member = { id: 'u2', role: 'member' as const, projectId: 'p1' };

describe('access rules', () => {
  it('scopes project access', () => {
    expect(canAccessProject(admin, 'p1')).toBe(true);
    expect(canAccessProject(admin, 'p2')).toBe(false);
  });

  it('allows only admins to open admin dashboard', () => {
    expect(canAccessAdminDashboard(admin, 'p1')).toBe(true);
    expect(canAccessAdminDashboard(member, 'p1')).toBe(false);
    expect(canAccessAdminDashboard(admin, 'p2')).toBe(false);
  });

  it('allows conversation create within project', () => {
    expect(canCreateConversation(member, 'p1')).toBe(true);
    expect(canCreateConversation(member, 'p2')).toBe(false);
  });

  it('restricts message reads to conversation owner', () => {
    expect(canReadConversationMessages(member, 'p1', 'u2')).toBe(true);
    expect(canReadConversationMessages(member, 'p1', 'u1')).toBe(false);
    expect(canReadConversationMessages(member, 'p2', 'u2')).toBe(false);
  });

  it('ties integration management to admin', () => {
    expect(canManageIntegrations(admin, 'p1')).toBe(true);
    expect(canManageIntegrations(member, 'p1')).toBe(false);
  });
});
