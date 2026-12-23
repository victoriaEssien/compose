import { Skeleton } from "@/components/ui/skeleton";

/** Roughly the editor's shape: its bar, then filmstrip, slide and panel. */
export default function Loading() {
  return (
    <div className="flex flex-col lg:h-[calc(100dvh-4rem)]">
      <div className="flex h-14 shrink-0 items-center gap-3 border-b px-4">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="ml-auto h-9 w-24" />
      </div>
      <div className="grid flex-1 gap-6 p-4 lg:grid-cols-[7rem_minmax(0,1fr)_22rem]">
        <div className="hidden flex-col gap-3 lg:flex">
          {[0, 1, 2, 3].map((at) => (
            <Skeleton key={at} className="aspect-4/5 w-full rounded-md" />
          ))}
        </div>
        <Skeleton className="mx-auto aspect-4/5 w-full max-w-[520px] rounded-lg" />
        <div className="flex flex-col gap-4">
          {[0, 1, 2].map((at) => (
            <Skeleton key={at} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
