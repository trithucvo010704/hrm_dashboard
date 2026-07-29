'use client';

import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Home, Briefcase, FileText, Share2, Inbox, Settings, CalendarDays, Bot, UsersRound, ChevronDown } from 'lucide-react';
import { useAuth } from '@/lib/contexts/AuthContext';

interface SidebarProps {
  mobile?: boolean;
  onNavigate?: () => void;
}

export function Sidebar({ mobile = false, onNavigate }: SidebarProps) {
  const pathname = usePathname() || '';
  const { user, isSuperAdmin, isAdmin, canAccessHrm } = useAuth();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const operationItems = [
    { href: '/dashboard', label: 'Dashboard', icon: Home, exact: true },
    { href: '/dashboard/jobs', label: 'Jobs', icon: Briefcase },
    { href: '/dashboard/applications', label: 'Applications', icon: FileText },
    { href: '/dashboard/calendar', label: 'Lịch phỏng vấn', icon: CalendarDays },
    { href: '/dashboard/social-rpa', label: 'Social RPA', icon: Share2 },
    { href: '/dashboard/inbox', label: 'Inbox', icon: Inbox },
  ];
  const managementItems = [
    ...(isSuperAdmin ? [{
      href: '/dashboard/management/ai',
      label: 'AI Management',
      icon: Bot,
      children: [
        { href: '/dashboard/management/ai#overview', label: 'Overview' },
        { href: '/dashboard/management/ai#providers-models', label: 'Providers & Models' },
        { href: '/dashboard/management/ai#brains-prompts', label: 'Brains & Prompts' },
        { href: '/dashboard/management/ai#agents-skills-tools', label: 'Agents, Skills & Tools' },
        { href: '/dashboard/management/ai#diagnostics', label: 'Runtime Diagnostics' },
        { href: '/dashboard/management/ai#logs', label: 'Response Logs' },
      ],
    }] : []),
    ...(isSuperAdmin || isAdmin ? [{
      href: '/dashboard/management/team-members',
      label: 'Team Members',
      icon: UsersRound,
      activePaths: [
        '/dashboard/management/team-members',
        '/dashboard/management/platform-administrators',
      ],
      children: [
        { href: '/dashboard/management/team-members#members', label: 'Danh sách thành viên' },
        { href: '/dashboard/management/team-members#add-member', label: 'Thêm thành viên' },
        { href: '/dashboard/management/team-members#scheduling', label: 'Lịch/phân công phỏng vấn' },
        ...(isSuperAdmin ? [{
          href: '/dashboard/management/platform-administrators',
          label: 'Platform Administrators',
        }] : []),
      ],
    }] : []),
    ...(isAdmin ? [{ href: '/dashboard/settings', label: 'Settings', icon: Settings }] : []),
  ];

  const renderItem = (item: { href: string; label: string; icon: React.ElementType; exact?: boolean }) => {
    const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
    const Icon = item.icon;

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        className={`flex items-center space-x-3 rounded-xl px-3 py-2 transition-colors ${
          isActive
            ? 'bg-orange-500/10 font-medium text-orange-500'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
        }`}
      >
        <Icon className="h-5 w-5" />
        <span>{item.label}</span>
      </Link>
    );
  };

  const renderManagementItem = (item: {
    href: string;
    label: string;
    icon: React.ElementType;
    activePaths?: string[];
    children?: Array<{ href: string; label: string }>;
  }) => {
    const isActive = (item.activePaths ?? [item.href]).some((path) => pathname.startsWith(path));
    const Icon = item.icon;
    if (item.children) {
      const isExpanded = expanded[item.href] ?? isActive;
      return (
        <div key={item.href}>
          <button
            type="button"
            aria-expanded={isExpanded}
            onClick={() => setExpanded((current) => ({ ...current, [item.href]: !isExpanded }))}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
              isActive
                ? 'bg-orange-500/10 font-medium text-orange-500'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className="flex-1">{item.label}</span>
            <ChevronDown className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          </button>
          {isExpanded && (
            <div className="ml-5 mt-1 space-y-0.5 border-l border-slate-200 pl-3">
              {item.children.map((child) => (
                <Link
                  key={child.href}
                  href={child.href}
                  onClick={onNavigate}
                  className={`block rounded-lg px-2 py-1.5 text-xs font-semibold leading-4 ${
                    !child.href.includes('#') && pathname === child.href
                      ? 'bg-orange-50 text-orange-600'
                      : 'text-slate-500 hover:bg-orange-50 hover:text-orange-600'
                  }`}
                >
                  {child.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      );
    }
    return (
      <div key={item.href}>
        <Link
          href={item.href}
          onClick={onNavigate}
          className={`flex items-center space-x-3 rounded-xl px-3 py-2 transition-colors ${
            isActive
              ? 'bg-orange-500/10 font-medium text-orange-500'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
          }`}
        >
          <Icon className="h-5 w-5" />
          <span>{item.label}</span>
        </Link>
      </div>
    );
  };

  return (
    <aside className={`${mobile ? 'h-[calc(100vh-64px)] w-full' : 'w-64 h-screen fixed left-0 top-0 z-20'} border-r bg-background flex flex-col`}>
      {!mobile && (
        <div className="p-6">
          <h1 className="text-xl font-bold text-orange-500">VTT Careers</h1>
        </div>
      )}
      <nav className="flex-1 space-y-5 overflow-y-auto px-4">
        {canAccessHrm && (
          <section>
            <p className="mb-2 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">Vận hành</p>
            <div className="space-y-2">{operationItems.map(renderItem)}</div>
          </section>
        )}
        {managementItems.length > 0 && (
          <section>
            <p className="mb-2 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">Management</p>
            <div className="space-y-2">{managementItems.map(renderManagementItem)}</div>
          </section>
        )}
      </nav>
      <div className="p-4 border-t">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-muted"></div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{canAccessHrm ? user?.companyName || 'Tổ chức' : 'System Administration'}</p>
            <p className="truncate text-xs text-muted-foreground">{user?.email || ''}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
