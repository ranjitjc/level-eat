export function ProgressSteps({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="le-steps">
      {steps.map((step, i) => (
        <li
          key={step}
          className={i < current ? 'le-steps--done' : undefined}
          aria-current={i === current ? 'step' : undefined}
        >
          {step}
        </li>
      ))}
    </ol>
  );
}
