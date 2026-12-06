// src/features/end-user/services/paymentService.ts

import http from "../../auth/services/http";
import type { Payment } from "../types/paymentTypes";

// Fetch payments for the logged-in user
export const getUserPayments = async (
  userId: string
): Promise<Payment[]> => {
  // Send userId as a query parameter
  const response = await http.get<Payment[]>("/Payments", {
    params: { userId },
  });

  // Sort payments: latest payment first
  const sortedPayments = [...response.data].sort(
    (a, b) =>
      new Date(b.paidOn).getTime() - new Date(a.paidOn).getTime()
  );

  return sortedPayments;
};