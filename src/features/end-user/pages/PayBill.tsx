import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CheckCircle2, CreditCard, Download, Landmark, Smartphone, XCircle } from "lucide-react";
import { toast } from "react-toastify";
import http from "../../auth/services/http";
import { downloadReceiptPdf, payBill } from "../services/paymentService";
import type { Payment } from "../types/paymentTypes";
import { LoadingSpinner } from "../../../shared/components/FeedbackStates";

interface BillDetail {
  id: string;
  meterId: string;
  billingMonth: string;
  totalUnits: number;
  amount: number;
  dueDate: string;
  status: string;
}

export const PayBill = () => {
  const { billId } = useParams<{ billId: string }>();
  const navigate = useNavigate();

  const [bill, setBill] = useState<BillDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [method, setMethod] = useState<"UPI" | "Card" | "NetBanking">("UPI");
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [processing, setProcessing] = useState(false);

  const [paymentResult, setPaymentResult] = useState<Payment | null>(null);
  const [paymentError, setPaymentError] = useState("");

  useEffect(() => {
    if (!billId) return;
    setLoading(true);
    http
      .get<BillDetail>(`/Bills/${billId}`)
      .then((res) => setBill(res.data))
      .catch(() => toast.error("Failed to load bill details."))
      .finally(() => setLoading(false));
  }, [billId]);

  if (loading) return <LoadingSpinner label="Loading bill details..." />;

  if (!bill) {
    return (
      <div className="p-6 text-center text-sm text-slate-500">
        Bill not found.
      </div>
    );
  }

  const isOverdue = new Date() > new Date(bill.dueDate) && bill.status !== "Paid";
  const lateFee = isOverdue ? 25 : 0;
  const totalPayable = bill.amount + lateFee;

  const handlePayNow = async () => {
    if (processing || bill.status === "Paid") return;
    setProcessing(true);
    setPaymentError("");

    try {
      const res = await payBill(bill.id, method, simulateFailure);
      setPaymentResult(res.payment);
      setBill((prev) => (prev ? { ...prev, status: "Paid" } : prev));
      toast.success(res.message || "Payment successful!");
    } catch (err: any) {
      const msg = err?.response?.data?.message || "Payment failed. Please retry.";
      setPaymentError(msg);
      toast.error(msg);
    } finally {
      setProcessing(false);
    }
  };

  // Success Screen
  if (paymentResult) {
    return (
      <div className="max-w-lg mx-auto rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-white dark:bg-slate-900 p-6 shadow-sm text-center space-y-4">
        <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Payment Successful!
        </h1>
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4 text-sm space-y-2 text-left text-slate-900 dark:text-slate-100">
          <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Payment ID</span><span className="font-mono font-semibold text-slate-900 dark:text-slate-100">{paymentResult.id}</span></div>
          <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Transaction Ref</span><span className="font-mono font-semibold text-slate-900 dark:text-slate-100">{paymentResult.transactionRef}</span></div>
          <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Method</span><span className="font-semibold text-slate-900 dark:text-slate-100">{paymentResult.method}</span></div>
          <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Amount Paid</span><span className="font-bold text-emerald-600 dark:text-emerald-400">₹{paymentResult.amountPaid.toLocaleString("en-IN")}</span></div>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => downloadReceiptPdf(paymentResult.id)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Download Receipt
          </button>
          <button
            type="button"
            onClick={() => navigate("/end-user/bills")}
            className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold cursor-pointer"
          >
            Back to My Bills
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Pay Electricity Bill</h1>
        <p className="text-xs text-slate-500 mt-0.5">Review your bill and choose a payment method.</p>
      </div>

      {/* Bill Summary */}
      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2 text-sm">
        <div className="flex justify-between"><span className="text-slate-500">Bill ID</span><span className="font-mono font-semibold">{bill.id}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Billing Month</span><span className="font-semibold">{bill.billingMonth}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Meter ID</span><span>{bill.meterId}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Bill Amount</span><span>₹{bill.amount.toLocaleString("en-IN")}</span></div>
        {lateFee > 0 && (
          <div className="flex justify-between text-amber-600"><span>Late Fee (Overdue)</span><span>₹{lateFee}</span></div>
        )}
        <div className="border-t border-slate-200 dark:border-slate-700 pt-2 flex justify-between font-bold text-base">
          <span>Total Payable</span>
          <span className="text-indigo-600 dark:text-indigo-400">₹{totalPayable.toLocaleString("en-IN")}</span>
        </div>
      </div>

      {/* Failure Banner */}
      {paymentError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 flex items-center gap-2 text-xs font-medium text-red-700">
          <XCircle className="w-4 h-4 shrink-0" />
          <span>{paymentError}</span>
        </div>
      )}

      {/* Payment Methods */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Select Payment Method</p>
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { id: "UPI", label: "UPI", icon: Smartphone },
            { id: "Card", label: "Card", icon: CreditCard },
            { id: "NetBanking", label: "Net Banking", icon: Landmark },
          ].map((m) => {
            const Icon = m.icon;
            const selected = method === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMethod(m.id as "UPI" | "Card" | "NetBanking")}
                className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-semibold transition cursor-pointer ${
                  selected
                    ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300"
                    : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <Icon className="w-4 h-4" />
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Demo Failure Toggle */}
      <label className="flex items-center gap-2 text-xs text-slate-500 cursor-pointer">
        <input
          type="checkbox"
          checked={simulateFailure}
          onChange={(e) => setSimulateFailure(e.target.checked)}
        />
        Simulate gateway failure (for testing retry)
      </label>

      <div className="flex gap-3">
        <button
          type="button"
          disabled={processing || bill.status === "Paid"}
          onClick={handlePayNow}
          className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition disabled:opacity-50 cursor-pointer"
        >
          {processing
            ? "Processing Payment..."
            : paymentError
            ? "Retry Payment"
            : `Pay ₹${totalPayable.toLocaleString("en-IN")}`}
        </button>
        <button
          type="button"
          onClick={() => navigate("/user/bills")}
          className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
