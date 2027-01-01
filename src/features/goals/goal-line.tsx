import { useI18n } from "@/application/use-i18n";
import { Button, Meter } from "@/components/ui";
import type { Goal } from "@/domain/entities";
import { addToGoal, stepFor, toggleGoalStep, type GoalProgress } from "@/domain/goals";

/** A goal in a few lines, with the next thing to do for it at hand: a number to add to, or the following step. */
export function GoalLine({ goal, progress, onChange }: {
  goal: Goal;
  progress: GoalProgress;
  onChange: (change: (goal: Goal) => Goal) => void;
}) {
  const { t, f } = useI18n();
  const { measure } = goal;
  const byHand = measure.kind === "count" && measure.source.type === "manual";
  const step = stepFor(goal);
  const amount = f.number(step);
  const nextStep = measure.kind === "steps" ? measure.steps.find((s) => !s.done) : undefined;

  return (
    <>
      <div className="mb-1.5 flex items-baseline justify-between gap-4">
        <span className="min-w-0 font-semibold break-words">{goal.title}</span>
        <span className="shrink-0 text-sm text-soft">
          {t.common.of(f.number(progress.current), f.number(progress.target))}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <Meter value={progress.ratio} label={t.common.progress(goal.title)} />
        </div>
        {byHand && (
          <>
            <Button
              className="ml-2"
              data-track="goal_subtract"
              disabled={progress.current === 0}
              aria-label={t.goals.subtract(amount, goal.title)}
              onClick={() => onChange((g) => addToGoal(g, -step))}
            >
              −{amount}
            </Button>
            <Button
              data-track="goal_add"
              aria-label={t.goals.sum(amount, goal.title)}
              onClick={() => onChange((g) => addToGoal(g, step))}
            >
              +{amount}
            </Button>
          </>
        )}
      </div>
      {nextStep && (
        <label key={nextStep.id} className="flex min-h-11 w-fit max-w-full cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            className="size-5 shrink-0 accent-(--accent)"
            checked={false}
            onChange={() => onChange((g) => toggleGoalStep(g, nextStep.id))}
          />
          <span className="min-w-0 break-words">{nextStep.title}</span>
        </label>
      )}
    </>
  );
}
