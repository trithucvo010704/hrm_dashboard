import { CandidateFunnelStat, JobPosting } from '@/lib/types';

export const mockFunnelStats: CandidateFunnelStat[] = [
  {
    id: 'total',
    title: 'Tổng số ứng viên',
    value: '1,240',
    trendValue: '+12%',
    trendDirection: 'up',
    progressPercent: 70,
    colorClass: 'primary',
  },
  {
    id: 'interviewed',
    title: 'Đã phỏng vấn',
    value: '456',
    trendValue: '+5%',
    trendDirection: 'up',
    progressPercent: 45,
    colorClass: 'secondary',
  },
  {
    id: 'shortlisted',
    title: 'Sơ tuyển',
    value: '128',
    progressPercent: 30,
    colorClass: 'tertiary',
  },
  {
    id: 'hired',
    title: 'Đã tuyển (Tháng này)',
    value: '42',
    progressPercent: 85,
    colorClass: 'primary-container',
    isSuccessMetric: true,
  }
];

export const mockChartData = [
  { label: 'Th1', value: 120, heightPercent: 40 },
  { label: 'Th2', value: 180, heightPercent: 60 },
  { label: 'Th3', value: 165, heightPercent: 55 },
  { label: 'Th4', value: 240, heightPercent: 85 },
  { label: 'Th5', value: 210, heightPercent: 70, isHighlight: true },
  { label: 'Th6', value: 280, heightPercent: 95 },
];

export const mockAIAgents = [
  {
    id: 'agent-1',
    name: 'Trợ lý Tìm nguồn',
    icon: 'search_check',
    iconColor: 'tertiary',
    performance: 94,
    colorClass: 'primary-container',
  },
  {
    id: 'agent-2',
    name: 'Bot Phỏng vấn',
    icon: 'forum',
    iconColor: 'tertiary',
    performance: 88,
    colorClass: 'secondary',
  },
  {
    id: 'agent-3',
    name: 'Social RPA',
    icon: 'share',
    iconColor: 'tertiary',
    performance: 91,
    colorClass: 'tertiary-container',
  }
];

export const mockJobs: JobPosting[] = [
  {
    id: 'job-1',
    title: 'Kỹ sư AI Cao cấp',
    type: 'Từ xa • Toàn thời gian',
    salaryRange: '$160k - $220k',
    statusLabel: 'Hoạt động',
    statusColor: 'secondary',
    icon: 'code',
    iconColor: 'secondary',
    candidateAvatars: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB0WrVBW-gRY-oFgZndiHjnacjccGXwnDm9iueoXLqVTpqlpzz3Wp97kO9rehKajBwZSBSA1IDqHCobIrtOTJolnCQdDGr0fss3yOj9kn_d5nDMVByfvgpe_LT-CSDge6LYa-zFjcGQBprbJvu_IcngYdZrLedcJMubTCfGhGwFM00BLavx05TbV1EaY3S0uPdu3xdRh6wCDXtUi9gGUtWCaBUxoLkB2QwuyfAyXJxCN5C7g41MqUPlKgWzjUz_LD2lCKCyUFJd8TEf',
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCgk8hLCfaRNxAniR2MHwvV0QHOD4s8pMdQJ4OIoO0ocgZWhpeAxJE4PQRtc5CG7qL6vxodzm_yJvaJrTC6P-EuHssI0xU-N9yoEDt2_Hkl7CJgwDJVKOEzqx5s-XteloITqFW3sz395CpTl6bWJvkA5A7izKXvpA_41K0s8FJr-JEqhVgS0NkTFcZjsA5mN9UBIb1Mf-ml-D6bdw2ojzw7r-uDzrAqEsuPpn5v7r4UFaYKpzjBZwas62IpaxykxC2r57ajXmMWhVjp'
    ],
    extraCandidatesCount: 12
  },
  {
    id: 'job-2',
    title: 'Nhà thiết kế Sản phẩm',
    type: 'Hybrid • Hợp đồng',
    salaryRange: '$120k - $150k',
    statusLabel: 'Đang tuyển',
    statusColor: 'secondary',
    icon: 'palette',
    iconColor: 'primary',
    candidateAvatars: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBGW8Px7l1NXq1C33TSciKXQWEDsHIgvqwMfjYphkMfjsxnpjF3stE459-Hz4CbizlhqxX1D-krB4-4f6fQXaoOcFxee_ZZSxzXmrI-MWtxPMxPCIVqL8349kuIvHI2AimRuYvoDIHSGKv0IFpnbFd_MhTutVdZtVRQM6hP3X2nSEdSXAwp-xfEilgU0VknsGD2N6MoHN1nxIHlh8H7lZz3if0xNTRM_lKjSbTDly0uKIq4oA1pqaqFQLV1SklnygCCGMUX6MzgRnWj'
    ],
    extraCandidatesCount: 4
  },
  {
    id: 'job-3',
    title: 'Trưởng nhóm Chiến lược Dữ liệu',
    type: 'Hà Nội • Toàn thời gian',
    salaryRange: '$180k+',
    statusLabel: 'Khẩn cấp',
    statusColor: 'urgent',
    icon: 'insights',
    iconColor: 'tertiary',
    isAiSearching: true
  }
];
