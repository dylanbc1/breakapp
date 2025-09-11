"use client";

export default function Background() {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <div className="absolute -top-32 -left-24 w-[45rem] h-[45rem] rounded-full blur-3xl opacity-40 animate-pulse-slow" style={{ background: "radial-gradient(closest-side, #7c3aed 0%, rgba(124,58,237,0.0) 70%)" }} />
      <div className="absolute top-1/3 -right-24 w-[40rem] h-[40rem] rounded-full blur-3xl opacity-40 animate-pulse-slower" style={{ background: "radial-gradient(closest-side, #06b6d4 0%, rgba(6,182,212,0.0) 70%)" }} />
      <div className="absolute bottom-[-10rem] left-1/3 w-[50rem] h-[50rem] rounded-full blur-3xl opacity-35 animate-pulse-slow" style={{ background: "radial-gradient(closest-side, #f97316 0%, rgba(249,115,22,0.0) 70%)" }} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(9,9,11,0.6) 0%, rgba(9,9,11,0.9) 100%)" }} />
    </div>
  );
}


