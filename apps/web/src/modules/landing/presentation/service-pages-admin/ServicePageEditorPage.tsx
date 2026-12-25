import { Navigate, useNavigate } from "@tanstack/react-router";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { ServicePageEditor } from "@landing/presentation/service-pages-admin/ServicePageEditor";

// Ruta $id: cáscara de página (guard + padding) sobre ServicePageEditor. En la ruta, "volver" navega a la lista.
export function ServicePageEditorPage({ id }: { id: string }) {
  const { can } = useModuleAccess(); const nav = useNavigate();
  if (!can("settings", "edit")) return <Navigate to="/dashboard" />;
  return (
    <div className="space-y-4 p-4 md:p-8">
      <ServicePageEditor id={id} onBack={() => void nav({ to: "/settings/landing/service-pages" })} />
    </div>
  );
}
