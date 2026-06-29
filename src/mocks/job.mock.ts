import { JobListItem } from '@/lib/types';

export const mockJobList: JobListItem[] = [
  {
    id: '1',
    title: 'Senior AI Engineer',
    department: 'Công nghệ',
    location: 'Hà Nội',
    category: 'Artificial Intelligence',
    status: 'Hoạt động',
    statusColor: 'secondary',
    applications: 142,
    applicationTrend: '+12 hôm nay',
    applicationTrendColor: 'secondary',
    rounds: 4,
    icon: 'psychology',
    iconBgColor: 'bg-primary/10',
    iconTextColor: 'text-primary',
  },
  {
    id: '2',
    title: 'Data Scientist (Machine Learning)',
    department: 'Phân tích',
    location: 'Remote',
    category: 'Data & Analytics',
    status: 'Hoạt động',
    statusColor: 'secondary',
    applications: 89,
    applicationTrend: 'Ổn định',
    applicationTrendColor: 'text-muted',
    rounds: 3,
    icon: 'database',
    iconBgColor: 'bg-tertiary/10',
    iconTextColor: 'text-tertiary',
  },
  {
    id: '3',
    title: 'Lead UX Designer',
    department: 'Thiết kế sản phẩm',
    location: 'Hồ Chí Minh',
    category: 'Design',
    status: 'Bản nháp',
    statusColor: 'text-muted',
    applications: 0,
    applicationTrend: 'Chưa đăng',
    applicationTrendColor: 'text-muted',
    rounds: 5,
    icon: 'palette',
    iconBgColor: 'bg-primary-container/10',
    iconTextColor: 'text-primary-container',
  },
  {
    id: '4',
    title: 'Backend Developer (Go)',
    department: 'Kỹ thuật hệ thống',
    location: 'Hà Nội',
    category: 'Engineering',
    status: 'Đã đóng',
    statusColor: 'error',
    applications: 240,
    applicationTrend: 'Hoàn tất',
    applicationTrendColor: 'text-muted',
    rounds: 3,
    icon: 'terminal',
    iconBgColor: 'bg-error/10',
    iconTextColor: 'text-error',
  },
  {
    id: '5',
    title: 'Project Manager',
    department: 'Vận hành',
    location: 'Đà Nẵng',
    category: 'Management',
    status: 'Hoạt động',
    statusColor: 'secondary',
    applications: 54,
    applicationTrend: '+5 hôm nay',
    applicationTrendColor: 'primary',
    rounds: 2,
    icon: 'partner_reports',
    iconBgColor: 'bg-secondary/10',
    iconTextColor: 'text-secondary',
  }
];

export const mockJobStats = [
  {
    label: 'Tổng tin tuyển dụng',
    value: '124',
    trend: '+12%',
    trendIcon: 'trending_up',
    trendColor: 'text-secondary'
  },
  {
    label: 'Đang hoạt động',
    value: '48',
    trend: 'Nhu cầu cao',
    trendIcon: '',
    trendColor: 'text-primary'
  },
  {
    label: 'Hồ sơ mới',
    value: '1,204',
    badge: 'Hôm nay',
    badgeColor: 'bg-secondary-container/10 text-secondary-container'
  },
  {
    label: 'Thời gian tuyển trung bình',
    value: '18d',
    trend: '-2d',
    trendIcon: 'speed',
    trendColor: 'text-tertiary'
  }
];
