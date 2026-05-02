export default function Loading() {
  return (
    <div className="pb-8">
      <section className="bg-gradient-to-b from-primary-50 to-background py-16 md:py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="h-12 w-2/3 mx-auto bg-border/60 rounded-md animate-pulse" />
          <div className="mt-4 h-5 w-1/2 mx-auto bg-border/40 rounded-md animate-pulse" />
        </div>
      </section>
      <div className="max-w-2xl mx-auto px-4 py-16 space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-4 bg-border/40 rounded-md animate-pulse" />
        ))}
      </div>
    </div>
  );
}
