export function StepHeader({ title, hint }: { title: string; hint?: string }) {
  return (
    <header className="step-header">
      <h2>{title}</h2>
      {hint && <p className="hint">{hint}</p>}
    </header>
  );
}
