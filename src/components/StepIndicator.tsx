import { cn } from "@/lib/utils";
import type { ReframingStep } from "@/types";

interface StepIndicatorProps {
  steps: ReframingStep[];
  currentStep: number;
  onStepClick?: (stepId: number) => void; // Optional: allow clicking to navigate (if implemented)
}

export default function StepIndicator({ steps, currentStep, onStepClick }: StepIndicatorProps) {
  return (
    <nav aria-label="Progress" className="mb-8">
      <ol role="list" className="flex items-center justify-center space-x-2 md:space-x-4">
        {steps.map((step, index) => (
          <li key={step.name} className="relative flex-1">
            <div className="flex items-center text-sm font-medium">
              <span
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full border-2",
                  currentStep > step.id ? "bg-primary border-primary text-primary-foreground" :
                  currentStep === step.id ? "border-primary text-primary scale-110 shadow-lg" :
                  "border-border text-muted-foreground bg-card",
                  onStepClick ? "cursor-pointer hover:border-primary/70" : ""
                )}
                onClick={() => onStepClick?.(step.id)}
                aria-current={currentStep === step.id ? "step" : undefined}
              >
                <step.icon className={cn(
                    "w-5 h-5",
                    currentStep === step.id && "text-primary",
                    currentStep > step.id && "text-primary-foreground"
                  )}
                 />
              </span>
              <span className={cn(
                "ml-2 hidden md:inline text-xs md:text-sm",
                currentStep === step.id ? "text-primary font-semibold" : "text-muted-foreground"
              )}>
                {step.name}
              </span>
            </div>
            {index !== steps.length - 1 && (
              <div className="absolute inset-0 top-5 left-auto right-0 hidden w-full md:block" aria-hidden="true">
                <svg
                  className="h-full w-full text-border"
                  viewBox="0 0 22 80"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0 -2L20 40L0 82"
                    vectorEffect="non-scaling-stroke"
                    stroke="currentcolor"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
