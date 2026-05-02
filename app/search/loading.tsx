export default function Loading() {
  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-10">
      <div className="h-9 w-32 bg-border/60 rounded-md animate-pulse mb-4" />
      <div className="h-14 w-full max-w-[720px] bg-border/40 rounded-2xl animate-pulse" />
      <div className="mt-8 space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 bg-border/30 rounded-xl animate-pulse" />
        ))}
      </div>
    </div>
  );
}
