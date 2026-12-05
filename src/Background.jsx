import { useEffect, useRef } from "react";

// Drifting particles, colour blobs and a cursor spotlight behind the whole page.
export default function Background() {
  const cv = useRef(null);
  const spot = useRef(null);

  useEffect(() => {
    const c = cv.current;
    const x = c.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W, H, P = [], raf;

    const size = () => {
      W = c.width = innerWidth;
      H = c.height = innerHeight;
      P = Array.from({ length: Math.min(70, Math.floor(W / 18)) }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      }));
    };
    const draw = () => {
      x.clearRect(0, 0, W, H);
      P.forEach((p, i) => {
        if (!still) { p.x = (p.x + p.vx + W) % W; p.y = (p.y + p.vy + H) % H; }
        x.fillStyle = "rgba(255,255,255,0.55)";
        x.fillRect(p.x, p.y, 2, 2);
        for (let j = i + 1; j < P.length; j++) {
          const q = P[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 120) {
            x.strokeStyle = `rgba(196,181,253,${0.22 * (1 - d / 120)})`;
            x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke();
          }
        }
      });
      if (!still) raf = requestAnimationFrame(draw);
    };
    const move = (e) => {
      spot.current?.style.setProperty("--mx", e.clientX + "px");
      spot.current?.style.setProperty("--my", e.clientY + "px");
    };

    size(); draw();
    addEventListener("resize", size);
    addEventListener("mousemove", move);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("mousemove", move); };
  }, []);

  return (
    <>
      <canvas ref={cv} className="fx" aria-hidden="true" />
      <div className="blob b1" /><div className="blob b2" /><div className="blob b3" />
      <div ref={spot} className="spot" aria-hidden="true" />
    </>
  );
}
