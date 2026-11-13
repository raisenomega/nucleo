import { Canvas } from "@react-three/fiber";
import { OrbitControls, Text, Billboard } from "@react-three/drei";
import type { ChartSpec } from "@cognition/domain/agent-artifacts";

const BARC = ["rgb(96,165,250)", "rgb(245,176,65)", "rgb(52,211,153)", "rgb(192,132,252)", "rgb(248,113,113)"];

// Escena 3D: barras de la 1ª serie del ChartSpec con etiqueta (mes + valor) sobre cada barra (Billboard
// = siempre mira a cámara, y se captura al PDF). Auto-rota. preserveDrawingBuffer para capturar. Client-only.
export function Agent3DChartScene({ spec }: { spec: ChartSpec }) {
  const key = spec.series[0]?.key ?? "value";
  const vals = spec.data.map((d) => Number(d[key]) || 0);
  const max = Math.max(1, ...vals);
  const n = Math.max(vals.length, 1);
  return (
    <Canvas camera={{ position: [n * 0.6, 5, n * 1.0 + 2], fov: 50 }} gl={{ preserveDrawingBuffer: true }}>
      <ambientLight intensity={0.7} /><directionalLight position={[5, 10, 6]} intensity={1.1} />
      {vals.map((v, i) => {
        const h = (v / max) * 4 + 0.05, px = (i - (n - 1) / 2) * 1.2;
        return (
          <group key={i}>
            <mesh position={[px, h / 2, 0]}><boxGeometry args={[0.8, h, 0.8]} /><meshStandardMaterial color={BARC[i % BARC.length]} metalness={0.4} roughness={0.3} /></mesh>
            <Billboard position={[px, h + 0.5, 0]}>
              <Text fontSize={0.28} color="rgb(31,41,55)" anchorX="center" textAlign="center">{`${String(spec.data[i]?.[spec.xKey] ?? "")}\n${vals[i]?.toLocaleString() ?? ""}`}</Text>
            </Billboard>
          </group>
        );
      })}
      <gridHelper args={[n * 1.8, n * 2]} />
      <OrbitControls enablePan={false} autoRotate autoRotateSpeed={1.2} minDistance={3} maxDistance={30} />
    </Canvas>
  );
}
