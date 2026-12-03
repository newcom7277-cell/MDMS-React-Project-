// Payment information returned by the Payments API
export interface Payment {
  id: string;
  billId: string;
  userId: string;

  amountPaid: number;
  method: string;
  transactionRef: string;
  status: string;
  paidOn: string;

  // Bill details associated with this payment
  bill: {
    id: string;
    userId: string;
    meterId: string;
    zoneId: string;
    billingMonth: string;

    generatedOn: string;
    dueDate: string;

    previousReading: number;
    currentReading: number;
    totalUnits: number;

    energyCharge: number;
    fixedCharge: number;
    taxAmount: number;

    amount: number;
    status: string;
    paidOn: string;
  };
}