import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { ChartSpec } from "@cognition/domain/agent-artifacts";

const BARC = ["rgb(96,165,250)", "rgb(245,176,65)", "rgb(52,211,153)", "rgb(192,132,252)", "rgb(248,113,113)"];

// Escena 3D: barras futuristas de la primera serie del ChartSpec. Auto-rota; preserveDrawingBuffer
// para poder capturarla al PDF. Se carga solo en cliente (lazy) desde Agent3DChart.
export function Agent3DChartScene({ spec }: { spec: ChartSpec }) {
  const key = spec.series[0]?.key ?? "value";
  const vals = spec.data.map((d) => Number(d[key]) || 0);
  const max = Math.max(1, ...vals);
  const n = Math.max(vals.length, 1);
  return (
    <Canvas camera={{ position: [n * 0.6, 5, n * 1.0 + 2], fov: 50 }} gl={{ preserveDrawingBuffer: true }}>
      <ambientLight intensity={0.7} /><directionalLight position={[5, 10, 6]} intensity={1.1} />
      {vals.map((v, i) => {
        const h = (v / max) * 4 + 0.05;
        return (
          <mesh key={i} position={[(i - (n - 1) / 2) * 1.2, h / 2, 0]}>
            <boxGeometry args={[0.8, h, 0.8]} />
            <meshStandardMaterial color={BARC[i % BARC.length]} metalness={0.4} roughness={0.3} />
          </mesh>
        );
      })}
      <gridHelper args={[n * 1.8, n * 2]} />
      <OrbitControls enablePan={false} autoRotate autoRotateSpeed={1.2} minDistance={3} maxDistance={30} />
    </Canvas>
  );
}
