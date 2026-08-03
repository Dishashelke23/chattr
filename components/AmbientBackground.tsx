type BubbleConfig = {
  left: string;
  size: number;
  duration: number;
  delay: number;
};

const BUBBLES: BubbleConfig[] = [
  { left: "4%", size: 60, duration: 26, delay: 0 },
  { left: "14%", size: 34, duration: 20, delay: 4 },
  { left: "24%", size: 90, duration: 32, delay: 2 },
  { left: "35%", size: 46, duration: 24, delay: 9 },
  { left: "46%", size: 70, duration: 29, delay: 1 },
  { left: "56%", size: 30, duration: 19, delay: 12 },
  { left: "65%", size: 100, duration: 34, delay: 5 },
  { left: "74%", size: 42, duration: 22, delay: 15 },
  { left: "83%", size: 64, duration: 27, delay: 7 },
  { left: "91%", size: 50, duration: 23, delay: 3 },
  { left: "50%", size: 120, duration: 36, delay: 10 },
  { left: "10%", size: 78, duration: 30, delay: 17 },
  { left: "4%", size: 60, duration: 26, delay: 0 },
  { left: "14%", size: 34, duration: 20, delay: 4 },
  { left: "24%", size: 90, duration: 32, delay: 2 },
  { left: "35%", size: 46, duration: 24, delay: 9 },
  { left: "46%", size: 70, duration: 29, delay: 1 },
  { left: "56%", size: 30, duration: 19, delay: 12 },
  { left: "65%", size: 100, duration: 34, delay: 5 },
  { left: "74%", size: 42, duration: 22, delay: 15 },
  { left: "83%", size: 64, duration: 27, delay: 7 },
  { left: "91%", size: 50, duration: 23, delay: 3 },
  { left: "50%", size: 120, duration: 36, delay: 10 },
  { left: "10%", size: 78, duration: 30, delay: 17 },
  { left: "29%", size: 38, duration: 21, delay: 6 },
  { left: "60%", size: 56, duration: 25, delay: 14 },
  { left: "88%", size: 32, duration: 18, delay: 8 },
];

function Bubble({ left, size, duration, delay }: BubbleConfig) {
  return (
    <div
      className="absolute bottom-0 rounded-full"
      style={{
        left,
        width: size,
        height: size,
        animation: `bubble-float ${duration}s linear ${delay}s infinite`,
      }}
    >
      {/* Clear glass body */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          border: "1.5px solid rgba(255,255,255,0.35)",
          background:
            "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.02) 30%, transparent 55%)",
        }}
      />

      {/* Rainbow rim only — masked so color only shows near the edge */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "conic-gradient(from 180deg, rgba(255,80,150,0.65), rgba(255,210,80,0.65), rgba(110,255,170,0.65), rgba(90,180,255,0.65), rgba(190,110,255,0.65), rgba(255,80,150,0.65))",
          WebkitMaskImage:
            "radial-gradient(circle, transparent 62%, black 72%, black 84%, transparent 92%)",
          maskImage:
            "radial-gradient(circle, transparent 62%, black 72%, black 84%, transparent 92%)",
          mixBlendMode: "screen",
        }}
      />

      {/* Sharp glare highlight */}
      <div
        className="absolute rounded-full bg-white"
        style={{
          width: size * 0.14,
          height: size * 0.14,
          top: size * 0.18,
          left: size * 0.22,
          opacity: 0.85,
        }}
      />
      {/* Secondary soft highlight */}
      <div
        className="absolute rounded-full bg-white"
        style={{
          width: size * 0.08,
          height: size * 0.08,
          bottom: size * 0.24,
          right: size * 0.28,
          opacity: 0.35,
        }}
      />
    </div>
  );
}

export default function AmbientBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-black">
      {BUBBLES.map((bubble, i) => (
        <Bubble key={i} {...bubble} />
      ))}
    </div>
  );
}