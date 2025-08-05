import React from "react";

const AnimatedBackground = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden">
    {/* Top left blue/cyan gradient blur */}
    <div
      className="absolute top-[-120px] left-[-120px] w-[32rem] h-[30rem] rounded-full opacity-20 blur-3xl animated-blob-1"
      style={{
        background: "radial-gradient(circle at 40% 40%, #38bdf8 70%, #6366f1 100%)"
      }}
    />
    {/* Top right purple gradient blur */}
    <div
      className="absolute top-[-80px] right-[-100px] w-[24rem] h-[20rem] rounded-full opacity-15 blur-2xl animated-blob-2"
      style={{
        background: "radial-gradient(circle at 60% 60%, #a78bfa 70%, #e879f9 100%)"
      }}
    />
    {/* Bottom left green/teal gradient blur */}
    <div
      className="absolute bottom-[-90px] left-[-60px] w-[22rem] h-[19rem] rounded-full opacity-15 blur-2xl animated-blob-3"
      style={{
        background: "radial-gradient(circle at 60% 60%, #34d399 60%, #a7f3d0 100%)"
      }}
    />
    {/* Bottom right pink/orange gradient blur */}
    <div
      className="absolute bottom-[-100px] right-[-50px] w-[28rem] h-[16rem] rounded-full opacity-10 blur-xl animated-blob-4"
      style={{
        background: "radial-gradient(circle at 50% 60%, #f472b6 60%, #fbbf24 100%)"
      }}
    />
  </div>
);

export default AnimatedBackground;
