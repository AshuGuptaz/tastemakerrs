/**
 * Loading placeholder that mirrors the ProductCard layout so the grid doesn't
 * jump when real products arrive.
 */
export default function ProductCardSkeleton() {
  return (
    <div className="card flex flex-col overflow-hidden">
      <div className="skeleton aspect-square w-full" />
      <div className="flex flex-1 flex-col gap-2.5 p-3.5 sm:p-5">
        <div className="skeleton h-5 w-2/3 rounded-md" />
        <div className="skeleton h-3 w-1/2 rounded-md" />
        <div className="skeleton hidden h-3 w-full rounded-md sm:block" />
        <div className="skeleton hidden h-3 w-4/5 rounded-md sm:block" />
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <div className="skeleton h-6 w-14 rounded-md" />
          <div className="skeleton h-11 w-11 rounded-pill" />
        </div>
      </div>
    </div>
  );
}
