import { useEffect, useState } from "react";
import { listMyCategoryProposals, proposeCategory } from "@shared/directorio/directorio-category-proposals";
import type { CategoryProposal } from "@shared/directorio/professional.types";

// DIR-R23b · Estado del bloque "proponer categoría propia" del editor: lista propia (con estado) + envío.
export function useProCategoryProposal() {
  const [rows, setRows] = useState<CategoryProposal[]>([]);
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const reload = () => listMyCategoryProposals().then(setRows);
  useEffect(() => { void reload(); }, []);
  const send = async () => {
    if (!label.trim()) return;
    setBusy(true);
    await proposeCategory(label.trim());
    setBusy(false); setLabel("");
    void reload();
  };
  return { rows, label, setLabel, send, busy };
}
