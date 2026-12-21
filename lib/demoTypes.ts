export type DemoRole = 'admin' | 'user';
export type DemoAccount = { id: string; role: DemoRole; label: string; email: string };
export type InquiryStatus = 'New' | 'In progress' | 'Resolved';
export type DemoInquiry = { id: string; accountId: string; email: string; service: string; message: string; createdAt: string; status: InquiryStatus; reply?: string; repliedAt?: string };
export type DemoDashboardData = { account: DemoAccount; inquiries: DemoInquiry[]; accounts?: DemoAccount[]; activeUsers?: number };
