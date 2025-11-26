"use client";

export default function Background() {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Enhanced gradient orbs with more vibrant colors and better positioning */}
      <div 
        className="absolute -top-40 -left-32 w-[60rem] h-[60rem] rounded-full blur-3xl opacity-25 animate-pulse-slow" 
        style={{ 
          background: "radial-gradient(circle at 30% 30%, #6366f1 0%, rgba(99,102,241,0.3) 40%, rgba(99,102,241,0.0) 70%)",
          filter: "blur(80px)"
        }} 
      />
      <div 
        className="absolute top-1/4 -right-32 w-[55rem] h-[55rem] rounded-full blur-3xl opacity-25 animate-pulse-slower" 
        style={{ 
          background: "radial-gradient(circle at 70% 30%, #8b5cf6 0%, rgba(139,92,246,0.3) 40%, rgba(139,92,246,0.0) 70%)",
          filter: "blur(80px)"
        }} 
      />
      <div 
        className="absolute bottom-[-10rem] left-1/3 w-[65rem] h-[65rem] rounded-full blur-3xl opacity-20 animate-float" 
        style={{ 
          background: "radial-gradient(circle at 50% 50%, #06b6d4 0%, rgba(6,182,212,0.3) 40%, rgba(6,182,212,0.0) 70%)",
          filter: "blur(80px)"
        }} 
      />
      <div 
        className="absolute top-1/2 right-1/3 w-[50rem] h-[50rem] rounded-full blur-3xl opacity-20 animate-pulse-slow" 
        style={{ 
          background: "radial-gradient(circle at 50% 50%, #ec4899 0%, rgba(236,72,153,0.3) 40%, rgba(236,72,153,0.0) 70%)",
          filter: "blur(80px)"
        }} 
      />
      {/* Additional smaller accent orbs for depth */}
      <div 
        className="absolute top-3/4 left-1/4 w-[35rem] h-[35rem] rounded-full blur-3xl opacity-15 animate-pulse-slower" 
        style={{ 
          background: "radial-gradient(circle, #f59e0b 0%, rgba(245,158,11,0.0) 60%)",
          filter: "blur(60px)"
        }} 
      />
      {/* Enhanced overlay for better depth and contrast */}
      <div 
        className="absolute inset-0" 
        style={{ 
          background: "linear-gradient(180deg, rgba(255,255,255,0.6) 0%, rgba(248,250,252,0.4) 50%, rgba(241,245,249,0.3) 100%)",
          backdropFilter: "blur(1px)"
        }} 
      />
      {/* Subtle grid pattern for texture */}
      <div 
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(99, 102, 241, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99, 102, 241, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: "50px 50px"
        }}
      />
    </div>
  );
}


