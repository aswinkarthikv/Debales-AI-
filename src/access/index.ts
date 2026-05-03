export interface UserContext {
  id: string;
  role: 'admin' | 'member';
  projectId: string;
}

export function canAccessProject(user: UserContext, projectId: string): boolean {
  return user.projectId === projectId;
}

export function canAccessAdminDashboard(user: UserContext, projectId: string): boolean {
  return canAccessProject(user, projectId) && user.role === 'admin';
}

export function canCreateConversation(user: UserContext, projectId: string): boolean {
  return canAccessProject(user, projectId);
}

/** Messages are only readable by the conversation owner within the same project. */
export function canReadConversationMessages(
  user: UserContext,
  conversationProjectId: string,
  conversationOwnerUserId: string,
): boolean {
  return user.projectId === conversationProjectId && user.id === conversationOwnerUserId;
}

export function canManageIntegrations(user: UserContext, projectId: string): boolean {
  return canAccessAdminDashboard(user, projectId);
}
