export default function RequestSkeleton() {
  return (
    <div className="mt-5 space-y-3 motion-safe:animate-pulse">
      <p className="font-bold text-slate-600">Loading requests...</p>
      {[1, 2, 3, 4, 5].map(row => (
        <div key={row} className="flex items-center gap-5 rounded-xl bg-white p-4 shadow-sm">
          <div className="h-10 w-2 rounded bg-blue-100" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/3 rounded bg-slate-200" />
            <div className="h-3 w-2/3 rounded bg-slate-100" />
          </div>
          <div className="h-6 w-20 rounded-full bg-blue-50" />
        </div>
      ))}
    </div>
  );
}
