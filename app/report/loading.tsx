export default function Loading() {
  return (
    <div className="max-w-2xl mx-auto px-4 md:px-6 py-12">
      <div className="text-center mb-8">
        <div className="h-10 w-64 mx-auto bg-border/60 rounded-md animate-pulse" />
        <div className="mt-3 h-4 w-80 mx-auto bg-border/40 rounded-md animate-pulse" />
      </div>
      <div className="flex items-center gap-3 mb-8">
        {[0, 1, 2].map((i) => (
          <div key={i} className="w-8 h-8 rounded-full bg-border/50 animate-pulse" />
        ))}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-border/30 rounded-2xl animate-pulse" />
        ))}
      </div>
    </div>
  );
}
