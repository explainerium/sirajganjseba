export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <div className="h-9 w-2/3 max-w-md bg-border/60 rounded-md animate-pulse" />
      <div className="mt-3 h-4 w-48 bg-border/60 rounded-md animate-pulse" />
      <div className="mt-10 space-y-10">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i}>
            <div className="h-6 w-40 bg-border/60 rounded-md animate-pulse mb-4" />
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, j) => (
                <div
                  key={j}
                  className="h-44 bg-border/30 rounded-2xl animate-pulse"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
