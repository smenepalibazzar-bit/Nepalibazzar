
export interface DashboardMetrics {
  totalSales: number;
  totalOrders: number;
  totalCustomers: number;
  revenueAnalytics: { date: string; revenue: number; orders: number }[];
  topCategories: { name: string; value: number }[];
}

export async function fetchDashboardMetrics(): Promise<DashboardMetrics> {
  const response = await fetch('/api/admin/analytics');
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.error || `Failed to fetch dashboard metrics (${response.status})`);
  }
  return response.json();
}
