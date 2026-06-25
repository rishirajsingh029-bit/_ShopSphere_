import { Check } from 'lucide-react';
import { STATUS_STEPS } from '../../utils/helpers';

export default function OrderTimeline({ status, statusHistory = [] }) {
  const currentIndex = STATUS_STEPS.findIndex((s) => s.key === status);

  return (
    <div className="relative">
      <div className="absolute left-4 top-0 h-full w-0.5 bg-gray-200 dark:bg-gray-700" />
      <div className="space-y-6">
        {STATUS_STEPS.map((step, index) => {
          const isCompleted = index <= currentIndex;
          const historyItem = statusHistory.find((h) => h.status === step.key);

          return (
            <div key={step.key} className="relative flex items-start gap-4 pl-0">
              <div
                className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full ${
                  isCompleted
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-400 dark:bg-gray-700'
                }`}
              >
                {isCompleted ? <Check className="h-4 w-4" /> : <span className="text-xs">{index + 1}</span>}
              </div>
              <div>
                <p className={`font-medium ${isCompleted ? 'text-primary-600' : 'text-gray-400'}`}>
                  {step.label}
                </p>
                {historyItem && (
                  <p className="text-xs text-gray-500">
                    {new Date(historyItem.timestamp).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
