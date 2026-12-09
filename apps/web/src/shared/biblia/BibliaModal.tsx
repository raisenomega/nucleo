import { useState } from "react";
import { BookMarked } from "lucide-react";
import { useI18n, type TranslationKey } from "@shared/i18n";
import { useSession } from "@shared/providers/SessionProvider";
import { CenteredModal } from "@shared/components/CenteredModal";
import { BibliaReader } from "@shared/biblia/BibliaReader";
import { BibliaFavoritos } from "@shared/biblia/BibliaFavoritos";
import { BibliaPeticiones } from "@shared/biblia/BibliaPeticiones";
import { BibliaDevocional } from "@shared/biblia/BibliaDevocional";
import { BibliaMensajeEditor } from "@shared/biblia/BibliaMensajeEditor";

type Tab = "read" | "favorites" | "petitions" | "devotional" | "mensaje";
const TABS: { id: Tab; label: TranslationKey }[] = [
  { id: "read", label: "bibliaTabRead" }, { id: "favorites", label: "bibliaTabFavorites" },
  { id: "petitions", label: "bibliaTabPetitions" }, { id: "devotional", label: "bibliaTabDevotional" },
];

// La Biblia: modal centrado (sobre cualquier página) con pestañas. Fase B1 = Leer funcional; Favoritos,
// Peticiones y Devocional llegan en B2-B4 (persisten en DB con RLS, patrón de los pins).
export function BibliaModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const { session } = useSession();
  const [tab, setTab] = useState<Tab>("read");
  const canEdit = session?.role === "ceo" || session?.role === "coo";
  const tabs = canEdit ? [...TABS, { id: "mensaje" as const, label: "bibliaTabMensaje" as TranslationKey }] : TABS;
  return (
    <CenteredModal title={t("bibliaTitle")} icon={<BookMarked className="h-4 w-4 text-primary" />} onClose={onClose} closeLabel={t("bibliaClose")}>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {tabs.map((x) => (
          <button key={x.id} type="button" onClick={() => setTab(x.id)}
            className={`rounded-lg border px-3 py-1.5 text-sm font-bold ${tab === x.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary text-foreground"}`}>
            {t(x.label)}
          </button>
        ))}
      </div>
      {tab === "read" && <BibliaReader />}
      {tab === "favorites" && <BibliaFavoritos />}
      {tab === "petitions" && <BibliaPeticiones />}
      {tab === "devotional" && <BibliaDevocional />}
      {tab === "mensaje" && canEdit && <BibliaMensajeEditor />}
    </CenteredModal>
  );
}
