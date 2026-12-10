import { X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  message: string;
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-4 md:left-[88px] lg:left-[216px] z-[60] flex flex-col gap-2 pointer-events-none max-w-sm">
      {toasts.map((toast) => {
        let style = 'bg-[#FFFFFF] text-[#211814] border-[#E3DAD0]';
        let badgeStyle = 'bg-[#F7ECEE] text-[#7A262E]';

        if (toast.type === 'success') {
          style = 'bg-[#E9F4EE] text-[#245C42] border-[#245C42]/20';
          badgeStyle = 'bg-[#245C42] text-[#FFFFFF]';
        } else if (toast.type === 'warning') {
          style = 'bg-[#FDF0D5] text-[#8A5600] border-[#8A5600]/20';
          badgeStyle = 'bg-[#8A5600] text-[#FFFFFF]';
        } else if (toast.type === 'error') {
          style = 'bg-[#FCEBEB] text-[#A82D2D] border-[#A82D2D]/20';
          badgeStyle = 'bg-[#A82D2D] text-[#FFFFFF]';
        }

        return (
          <div
            key={toast.id}
            role="alert"
            className={`pointer-events-auto flex items-start gap-3 p-3 rounded-lg border shadow-lg text-[14px] leading-[20px] transition-all duration-150 ${style}`}
          >
            <span className={`text-[11px] font-semibold px-1.5 py-0.5 rounded uppercase tracking-wider ${badgeStyle}`}>
              {toast.type}
            </span>
            <p className="flex-1 font-medium">{toast.message}</p>
            <button
              onClick={() => onDismiss(toast.id)}
              className="text-current opacity-70 hover:opacity-100 p-1.5 rounded hover:bg-black/5"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export const Toast = ToastContainer;
