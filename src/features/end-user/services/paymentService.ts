import http from "../../auth/services/http";
import type { Payment } from "../types/paymentTypes";

export interface PayBillResponse {
  message: string;
  payment: Payment;
}

// Fetch payments for the logged-in user (sorted newest first)
export const getUserPayments = async (userId: string): Promise<Payment[]> => {
  const response = await http.get<Payment[]>("/Payments", {
    params: { userId },
  });

  return [...response.data].sort(
    (a, b) => new Date(b.paidOn).getTime() - new Date(a.paidOn).getTime()
  );
};

// Call POST /api/Payments/pay to process a bill payment
export const payBill = async (
  billId: string,
  method: string,
  simulateFailure = false
): Promise<PayBillResponse> => {
  const response = await http.post<PayBillResponse>("/Payments/pay", {
    billId,
    method,
    simulateFailure,
  });
  return response.data;
};

// Download PDF receipt from GET /api/Payments/{id}/receipt
export const downloadReceiptPdf = async (paymentId: string): Promise<void> => {
  const res = await http.get(`/Payments/${paymentId}/receipt`, {
    responseType: "blob",
  });
  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `${paymentId}-receipt.pdf`);
  document.body.appendChild(link);
  link.click();
  link.remove();
};
