import { useEffect, useState } from "react";
import { listMyCertifications, addMyCertification, deleteMyCertification, type ProCertification } from "@shared/directorio/directorio-certifications";

// DIR-R22 · Estado del editor de certificaciones del pro: lista propia + alta (nombre/emisor) + baja.
export function useProCertifications() {
  const [rows, setRows] = useState<ProCertification[]>([]);
  const [name, setName] = useState("");
  const [issuer, setIssuer] = useState("");
  const [busy, setBusy] = useState(false);
  const reload = () => listMyCertifications().then(setRows);
  useEffect(() => { void reload(); }, []);
  const add = async () => {
    if (!name.trim()) return;
    setBusy(true);
    await addMyCertification(name.trim(), issuer.trim());
    setBusy(false); setName(""); setIssuer("");
    void reload();
  };
  const del = async (id: string) => { await deleteMyCertification(id); void reload(); };
  return { rows, name, issuer, setName, setIssuer, add, del, busy };
}
