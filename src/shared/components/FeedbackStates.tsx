import { AlertCircle, Loader2 } from "lucide-react";

export const LoadingSpinner = ({ label = "Loading data..." }: { label?: string }) => (
  <div className="flex flex-col items-center justify-center py-12 text-slate-500">
    <Loader2 className="w-7 h-7 animate-spin text-indigo-600 mb-2" />
    <p className="text-sm font-medium">{label}</p>
  </div>
);

export const ErrorState = ({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) => (
  <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-center max-w-lg mx-auto my-6">
    <AlertCircle className="w-8 h-8 text-rose-600 mx-auto mb-2" />
    <p className="text-sm font-medium text-rose-900 mb-3">{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="px-4 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 transition-colors cursor-pointer"
      >
        Try Again
      </button>
    )}
  </div>
);
