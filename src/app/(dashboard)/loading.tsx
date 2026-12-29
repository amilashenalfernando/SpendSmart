export default function DashboardLoading() {
  return (
    <div className="p-6 md:p-10 max-w-[1500px] mx-auto w-full min-h-screen bg-[#FAF9FD] animate-pulse">
      {/* Header skeleton */}
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-3">
          <div className="w-48 h-6 bg-purple-100/70 rounded-full" />
          <div className="w-80 h-10 bg-slate-200/80 rounded-2xl" />
          <div className="w-96 h-4 bg-slate-200/60 rounded-lg" />
        </div>
        <div className="w-52 h-10 bg-white rounded-full border border-violet-100 shadow-sm" />
      </div>

      {/* Main Midnight Hero Banner skeleton */}
      <div className="h-56 w-full rounded-[32px] bg-[#0C0D1E]/90 mb-8 p-8 flex flex-col justify-between shadow-xl">
        <div className="w-40 h-6 bg-white/10 rounded-full" />
        <div className="w-64 h-12 bg-white/20 rounded-2xl" />
        <div className="w-80 h-4 bg-white/10 rounded-lg" />
      </div>

      {/* 2-column cards skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-72 rounded-[32px] bg-white border border-violet-100 shadow-sm" />
        <div className="h-72 rounded-[32px] bg-[#0C0D1E]/90 shadow-xl" />
      </div>
    </div>
  );
}
