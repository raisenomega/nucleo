import { useEffect, useState } from "react";
import { listMyProjects, addMyProject, deleteMyProject, type ProProject } from "@shared/directorio/directorio-projects";

// DIR-R21 · Estado del editor de proyectos del pro: lista propia + alta + baja.
export function useProProjects() {
  const [rows, setRows] = useState<ProProject[]>([]);
  const [name, setName] = useState("");
  const [year, setYear] = useState<number | null>(null);
  const [rating, setRating] = useState(5);
  const [busy, setBusy] = useState(false);
  const reload = () => listMyProjects().then(setRows);
  useEffect(() => { void reload(); }, []);
  const add = async () => {
    if (!name.trim()) return;
    setBusy(true);
    await addMyProject(name.trim(), year, rating);
    setBusy(false); setName(""); setYear(null); setRating(5);
    void reload();
  };
  const del = async (id: string) => { await deleteMyProject(id); void reload(); };
  return { rows, name, year, rating, setName, setYear, setRating, add, del, busy };
}
