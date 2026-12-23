/** Eleven controls in five unlabelled sections was one undifferentiated wall. */
export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-card shadow-card grid gap-5 rounded-xl border p-5 sm:p-6">
      <h2 className="font-display text-[0.9375rem]">{title}</h2>
      {children}
    </section>
  );
}
