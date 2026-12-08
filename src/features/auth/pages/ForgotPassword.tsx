import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Inbox, Mail, Zap } from "lucide-react";
import { forgotPassword, getDevMailbox } from "../services/authService";
import type { DevMailMessage } from "../types/authTypes";

export const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submittedMessage, setSubmittedMessage] = useState("");

  // Optional local DevMailbox previewer state
  const [showMailbox, setShowMailbox] = useState(false);
  const [mailboxLoading, setMailboxLoading] = useState(false);
  const [messages, setMessages] = useState<DevMailMessage[]>([]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);
      const res = await forgotPassword({ email: email.trim() });
      setSubmittedMessage(
        res.message ||
          "Check your email. If an account exists, a password reset link has been sent (valid for 30 minutes)."
      );
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Unable to process your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMailbox = async () => {
    setShowMailbox(true);
    setMailboxLoading(true);
    try {
      const data = await getDevMailbox(email.trim() || undefined);
      setMessages(data);
    } catch {
      setMessages([]);
    } finally {
      setMailboxLoading(false);
    }
  };

  const extractResetPath = (actionLink?: string): string | null => {
    if (!actionLink) return null;
    try {
      const url = new URL(actionLink);
      return `${url.pathname}${url.search}`;
    } catch {
      return actionLink.startsWith("/") ? actionLink : null;
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-slate-950 px-4 py-8">
      {/* Subtle Animated Smart Electricity Metering Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl animate-pulse" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl animate-pulse" />
        <svg className="absolute inset-0 h-full w-full opacity-20" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid-fp" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#6366f1" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-fp)" />
        </svg>
      </div>

      {/* Card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl border border-slate-200/80">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/30 mb-3">
            <Zap className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Forgot Password</h1>
          <p className="text-xs text-slate-500 mt-1">
            Enter your registered email to receive a 30-minute reset link
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {submittedMessage ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800 flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{submittedMessage}</span>
            </div>

            <button
              type="button"
              onClick={handleLoadMailbox}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              <Inbox className="h-4 w-4 text-indigo-600" />
              {mailboxLoading ? "Checking Dev Mailbox..." : "Check Local Dev Mailbox"}
            </button>

            {showMailbox && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2 max-h-48 overflow-y-auto">
                {mailboxLoading ? (
                  <p className="text-xs text-slate-500 text-center py-2">Loading messages...</p>
                ) : messages.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-2">
                    No dev emails found for {email || "this address"}.
                  </p>
                ) : (
                  messages.map((msg) => {
                    const resetPath = extractResetPath(msg.actionLink);
                    return (
                      <div key={msg.id} className="rounded-lg bg-white p-2.5 border border-slate-200 text-xs space-y-1">
                        <div className="font-semibold text-slate-800">{msg.subject}</div>
                        <div className="text-slate-500 truncate">To: {msg.toEmail}</div>
                        {resetPath && (
                          <Link
                            to={resetPath}
                            className="inline-block font-semibold text-indigo-600 hover:text-indigo-700 underline"
                          >
                            Open Reset Link →
                          </Link>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@mdms.com"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 transition disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Sending Reset Link..." : "Send Reset Link"}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
