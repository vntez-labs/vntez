"use client"

import { IconCheck as Check } from "@workspace/ui/icons"

export type EditorStep = 1 | 2 | 3

const STEPS: { id: EditorStep; title: string }[] = [
  { id: 1, title: "App details" },
  { id: 2, title: "Authentication" },
  { id: 3, title: "Add SDK" },
]

export function AppsEditorStepper({
  activeStep,
  onSelectStep,
}: {
  activeStep: EditorStep
  onSelectStep: (step: EditorStep) => void
}) {
  return (
    <nav aria-label="Application setup steps" className="w-full shrink-0 lg:w-52">
      <ol className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
        {STEPS.map((step) => {
          const isComplete = step.id < activeStep
          const isCurrent = step.id === activeStep
          const canClick = step.id < activeStep && activeStep < 3

          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!canClick}
                onClick={() => canClick && onSelectStep(step.id)}
                aria-current={isCurrent ? "step" : undefined}
                className={`flex w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  isCurrent
                    ? "bg-primary/10 font-semibold text-primary"
                    : isComplete
                      ? "font-medium text-foreground hover:bg-secondary"
                      : "text-muted-foreground"
                } ${canClick ? "cursor-pointer" : "cursor-default"}`}
              >
                <span
                  className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                    isComplete || isCurrent
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {isComplete ? <Check className="size-3" aria-hidden="true" /> : step.id}
                </span>
                <span>{step.title}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
