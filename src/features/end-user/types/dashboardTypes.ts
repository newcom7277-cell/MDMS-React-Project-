export interface DashboardResponse {
  userId: string;
  userName: string;
  zoneId: string;
  zoneName: string;
  totalMeters: number;

  primaryMeter?: {
    id: string;
    tariffCategory: string;
    lastReading: number;
    lastReadingAt: string;
    status: string;
  };

  currentMonthBill?: {
    billId: string;
    billingMonth: string;
    consumptionUnits: number;
    amount: number;
    dueDate: string;
    status: string;
  };

  outstandingBalance: number;

  lastPayment?: {
    paymentId: string;
    amount: number;
    method: string;
    paidOn: string;
  };

  consumptionGraph?: {
    total: number;
    average: number;
    max: number;
    min: number;
    labels: string[];
    current: number[];
    previous: number[];
  };

  recentBills: Array<{
    id: string;
    billingMonth: string;
    totalUnits: number;
    amount: number;
    dueDate?: string;
    status: string;
    paidDate?: string;
  }>;

  recentAlerts: Array<{
    id: string;
    type: string;
    severity: string;
    status?: string;
    message: string;
    createdAt?: string;
  }>;
}
