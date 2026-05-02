export default function Loading() {
  return (
    <div className="px-4 md:px-8 py-8">
      <div className="h-10 w-64 bg-border/60 rounded-md animate-pulse" />
      <div className="mt-3 h-4 w-48 bg-border/40 rounded-md animate-pulse" />
      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-32 bg-surface border border-border rounded-2xl animate-pulse"
          />
        ))}
      </div>
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
        <div className="h-56 bg-surface border border-border rounded-2xl animate-pulse" />
        <div className="h-80 bg-surface border border-border rounded-2xl animate-pulse" />
      </div>
    </div>
  );
}
