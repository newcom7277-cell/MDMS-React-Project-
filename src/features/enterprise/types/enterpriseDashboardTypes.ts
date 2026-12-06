// Overall enterprise dashboard summary
export interface EnterpriseDashboard {
  totalZones: number;
  totalMeters: number;
  totalCustomers: number;

  totalElectricityConsumptionKwh: number;

  totalRevenueInr: number;
  totalPendingPaymentsInr: number;

  criticalAlertsCount: number;

  zoneWisePerformance: ZonePerformance[];

  recentCriticalAlerts: EnterpriseAlert[];
}

// Performance data for one zone
export interface ZonePerformance {
  zoneId: string;
  zoneName: string;

  metersCount: number;
  customersCount: number;

  consumptionKwh: number;

  revenueInr: number;
  pendingAmountInr: number;
}

// Critical alert information
export interface EnterpriseAlert {
  id: string;
  zoneId: string;
  zoneName: string;

  meterId: string;

  type: string;
  severity: string;
  status: string;

  message: string;
  createdAt: string;
}