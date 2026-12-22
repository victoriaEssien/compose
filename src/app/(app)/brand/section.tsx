import { Hint } from "@/components/hint";

/** Eleven controls in five unlabelled sections was one undifferentiated wall. */
export function Section({
  title,
  hint,
  children,
}: {
  title: string;
  /** Background, not instruction. Anything the user must act on stays inline. */
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="bg-card shadow-card grid gap-5 rounded-xl border p-5 sm:p-6">
      <h2 className="font-display flex items-center gap-1.5 text-[0.9375rem]">
        {title}
        {hint && <Hint label={`About ${title.toLowerCase()}`}>{hint}</Hint>}
      </h2>
      {children}
    </section>
  );
}
