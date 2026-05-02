export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <div className="h-9 w-2/3 max-w-md bg-border/60 rounded-md animate-pulse" />
      <div className="mt-3 h-4 w-40 bg-border/60 rounded-md animate-pulse" />
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8">
        <div className="h-96 bg-border/30 rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-56 bg-border/30 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
