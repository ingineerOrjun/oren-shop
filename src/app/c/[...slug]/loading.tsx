import { Container } from "@/components/ui/container";
import { Grid } from "@/components/ui/grid";
import { Skeleton } from "@/components/ui/skeleton";

/** PLP loading skeleton — reserves the grid layout to avoid CLS. */
export default function CategoryLoading() {
  return (
    <main className="py-6 md:py-8" aria-busy="true">
      <Container>
        <Skeleton className="h-4 w-48" />
        <Skeleton className="mt-4 h-8 w-56" />
        <div className="mt-6 flex gap-8">
          <div className="hidden w-60 shrink-0 flex-col gap-3 lg:flex">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-6 w-full" />
            ))}
          </div>
          <div className="min-w-0 flex-1">
            <Grid cols={2} md={3} lg={4} gap="lg">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-2">
                  <Skeleton className="aspect-[4/5] w-full rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-9 w-full rounded-[10px]" />
                </div>
              ))}
            </Grid>
          </div>
        </div>
      </Container>
    </main>
  );
}
