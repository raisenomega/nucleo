import { useEffect, useState } from "react";

// Anima el primer número del valor contando desde 0 (count-up), preservando prefijo/sufijo ("$", "%").
export function AgentCountUp({ value }: { value: string | number }) {
  const str = String(value);
  const m = str.match(/-?[\d,]+(\.\d+)?/);
  const target = m ? Number(m[0].replace(/,/g, "")) : NaN;
  const [n, setN] = useState(0);
  useEffect(() => {
    if (Number.isNaN(target)) return;
    let raf = 0; const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min((t - start) / 900, 1);
      setN(target * (1 - (1 - p) ** 3));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  if (!m || Number.isNaN(target)) return <>{str}</>;
  return <>{str.replace(m[0], Math.round(n).toLocaleString())}</>;
}
