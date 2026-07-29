import type { AuthUserDto } from '@/lib/types';

export function isSuperAdminPrincipal(user: AuthUserDto | null) {
  return Boolean(user?.roles.includes('SUPER_ADMIN'));
}

export function isTenantAdminPrincipal(user: AuthUserDto | null) {
  return user?.principalType === 'TENANT' && user.roles.includes('ADMIN');
}

export function isTenantUserPrincipal(user: AuthUserDto | null) {
  return user?.principalType === 'TENANT' && user.roles.includes('USER');
}

export function hasTenantHrmAccess(user: AuthUserDto | null) {
  return Boolean(user?.businessId)
    && (isTenantAdminPrincipal(user) || isTenantUserPrincipal(user));
}

export function isPlatformOnlyPrincipal(user: AuthUserDto | null) {
  return isSuperAdminPrincipal(user) && !hasTenantHrmAccess(user);
}

export function canAccessDashboardPath(user: AuthUserDto | null, pathname: string) {
  if (!user) return false;

  const isSuperAdmin = isSuperAdminPrincipal(user);
  const isAdmin = isTenantAdminPrincipal(user);

  if (pathname === '/dashboard/management') {
    return isSuperAdmin || isAdmin;
  }
  if (pathname.startsWith('/dashboard/management/ai')) {
    return isSuperAdmin;
  }
  if (pathname.startsWith('/dashboard/management/platform-administrators')) {
    return isSuperAdmin;
  }
  if (
    pathname.startsWith('/dashboard/management/team-members')
    || pathname.startsWith('/dashboard/management/users')
  ) {
    return isSuperAdmin || isAdmin;
  }
  if (pathname.startsWith('/dashboard/management/')) {
    return false;
  }
  if (pathname.startsWith('/dashboard/settings')) {
    return isAdmin;
  }

  return hasTenantHrmAccess(user);
}

export function getPrincipalHome(user: AuthUserDto | null) {
  return isPlatformOnlyPrincipal(user) ? '/dashboard/management/ai' : '/dashboard';
}
