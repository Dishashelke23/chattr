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
];

function Bubble({ left, size, duration, delay }: BubbleConfig) {
  return (
    <div
      className="absolute bottom-0 rounded-full overflow-hidden"
      style={{
        left,
        width: size,
        height: size,
        animation: `bubble-float ${duration}s linear ${delay}s infinite`,
        border: "1px solid rgba(255,255,255,0.28)",
        background:
          "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.06) 22%, transparent 45%), conic-gradient(from 200deg at 50% 50%, rgba(255,90,160,0.22), rgba(255,220,90,0.22), rgba(120,255,180,0.22), rgba(90,190,255,0.22), rgba(190,110,255,0.22), rgba(255,90,160,0.22))",
        mixBlendMode: "screen",
        boxShadow: "inset 0 0 12px rgba(255,255,255,0.08)",
      }}
    >
      <div
        className="absolute rounded-full bg-white/70"
        style={{
          width: size * 0.18,
          height: size * 0.18,
          top: size * 0.16,
          left: size * 0.2,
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