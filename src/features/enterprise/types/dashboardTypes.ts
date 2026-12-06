// Dashboard API response types

export interface DashboardResponse {
  userId: string;
  userName: string;
  zoneId: string;
  zoneName: string;
  totalMeters: number;

  primaryMeter: {
    id: string;
    tariffCategory: string;
    lastReading: number;
    lastReadingAt: string;
    status: string;
  };

  currentMonthBill: {
    billId: string;
    billingMonth: string;
    consumptionUnits: number;
    amount: number;
    dueDate: string;
    status: string;
  };

  outstandingBalance: number;

  lastPayment: {
    paymentId: string;
    amount: number;
    method: string;
    paidOn: string;
  };

  consumptionGraph: {
    total: number;
    average: number;
    max: number;
    min: number;
    labels: string[];
    current: number[];
    previous: number[];
  };
}