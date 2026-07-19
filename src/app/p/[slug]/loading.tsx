import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";

/** PDP loading skeleton — reserves the gallery + buy-box layout (no CLS). */
export default function ProductLoading() {
  return (
    <main className="pt-6" aria-busy="true">
      <Container>
        <Skeleton className="h-4 w-64" />
        <div className="mt-4 grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-square w-full rounded-xl" />
          <div className="flex flex-col gap-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-9 w-40" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full rounded-[10px]" />
            <Skeleton className="h-11 w-full rounded-[10px]" />
          </div>
        </div>
      </Container>
    </main>
  );
}
