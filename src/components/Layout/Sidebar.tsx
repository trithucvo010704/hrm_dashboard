'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Briefcase, FileText, Share2, Inbox, Settings, CalendarDays } from 'lucide-react';
import { useAuth } from '@/lib/contexts/AuthContext';

interface SidebarProps {
  mobile?: boolean;
  onNavigate?: () => void;
}

export function Sidebar({ mobile = false, onNavigate }: SidebarProps) {
  const pathname = usePathname() || '';
  const { user } = useAuth();

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: Home, exact: true },
    { href: '/dashboard/jobs', label: 'Jobs', icon: Briefcase },
    { href: '/dashboard/applications', label: 'Applications', icon: FileText },
    { href: '/dashboard/calendar', label: 'Lịch phỏng vấn', icon: CalendarDays },
    { href: '/dashboard/social-rpa', label: 'Social RPA', icon: Share2 },
    { href: '/dashboard/inbox', label: 'Inbox', icon: Inbox },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className={`${mobile ? 'h-[calc(100vh-64px)] w-full' : 'w-64 h-screen fixed left-0 top-0 z-20'} border-r bg-background flex flex-col`}>
      {!mobile && (
        <div className="p-6">
          <h1 className="text-xl font-bold text-orange-500">VTT Careers</h1>
        </div>
      )}
      <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = item.exact 
            ? pathname === item.href 
            : pathname.startsWith(item.href);
            
          const Icon = item.icon;
          
          return (
            <Link 
              key={item.href}
              href={item.href} 
              onClick={onNavigate}
              className={`flex items-center space-x-3 px-3 py-2 rounded-xl transition-colors ${
                isActive 
                  ? 'bg-orange-500/10 text-orange-500 font-medium' 
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-muted"></div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user?.companyName || 'Doanh nghiệp'}</p>
            <p className="truncate text-xs text-muted-foreground">{user?.email || ''}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
