import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div>
      <Skeleton className="h-8 w-48" />
      <div className="mt-12 grid gap-12">
        {[0, 1].map((row) => (
          <div key={row}>
            <Skeleton className="h-6 w-40" />
            <Skeleton className="mt-2 h-4 w-72 max-w-full" />
            <div className="mt-5 flex gap-3 overflow-hidden">
              {[0, 1, 2, 3].map((at) => (
                <Skeleton
                  key={at}
                  className="aspect-4/5 w-[min(13.5rem,70vw)] shrink-0 rounded-lg sm:w-60"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
