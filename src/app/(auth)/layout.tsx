import { Logo } from "@/components/logo";
import { pictures } from "@/components/marketing/pictures";
import { SlideFan } from "@/components/marketing/slide-fan";

const fan = [pictures.sideBySide, pictures.recapCover, pictures.pinBoard] as const;

/**
 * Sign-in: a quiet white column with the one button, and the work itself on the desk beside it.
 * On a phone the desk folds away to a small fan above the button.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-card min-h-dvh lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="flex min-h-dvh flex-col px-5 py-5 sm:px-10 lg:py-8">
        <Logo size="md" />
        <main className="flex flex-1 flex-col justify-center py-10">
          <div className="mx-auto w-full max-w-sm">
            <SlideFan
              slides={[...fan]}
              sizes="7rem"
              className="mx-auto mb-8 max-w-[16rem] lg:hidden"
            />
            {children}
          </div>
        </main>
      </div>

      <aside className="bg-background relative hidden overflow-hidden border-l lg:flex lg:flex-col lg:justify-between">
        <div className="flex flex-1 items-center justify-center px-6 pt-16">
          <SlideFan slides={[...fan]} priority sizes="300px" className="max-w-[44rem]" />
        </div>
        <p className="display-lg max-w-md p-12 text-[2rem] text-balance">
          Your words, placed. Never rewritten.
        </p>
      </aside>
    </div>
  );
}
