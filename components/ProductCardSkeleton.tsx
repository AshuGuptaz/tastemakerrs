/** Loading placeholder that mirrors ProductCard, so the grid doesn't jump. */
export default function ProductCardSkeleton() {
  return (
    <div>
      <div className="skeleton aspect-[4/5] w-full rounded-2xl" />
      <div className="skeleton mt-3.5 h-5 w-2/3 rounded-md" />
      <div className="skeleton mt-2 h-4 w-1/2 rounded-md" />
    </div>
  );
}
