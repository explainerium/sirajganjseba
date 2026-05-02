export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <div className="h-9 w-72 max-w-md bg-border/60 rounded-md animate-pulse" />
      <div className="mt-3 h-4 w-96 max-w-full bg-border/40 rounded-md animate-pulse" />
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="h-32 bg-border/30 rounded-xl animate-pulse" />
        ))}
      </div>
    </div>
  );
}
