import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "@tanstack/react-router";
import { ShoppingCart, FileDown } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { Pagination } from "@shared/components/Pagination";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { orderListDoc } from "@orders/presentation/pdf/order-pdf";
import { Spinner } from "@shared/components/loading/Spinner";
import { EmptyState } from "@shared/components/loading/EmptyState";
import { isReady, isLoading, isError } from "@shared/types/fetch-state.types";
import { useOrders } from "@orders/application/useOrders.hook";
import { supabaseOrdersRepository } from "@orders/infrastructure/supabase-orders.repository";
import { OrdersFilters } from "@orders/presentation/list/OrdersFilters";
import { OrdersTable } from "@orders/presentation/list/OrdersTable";
import { OrdersMobileList } from "@orders/presentation/list/OrdersMobileList";
import type { OrderFilters, OrderStatus } from "@orders/domain/order.types";

export type OrdersSearch = { status?: string; from?: string; q?: string };

export function OrdersListPage({ search, onSearch }: { search: OrdersSearch; onSearch: (p: OrdersSearch) => void }) {
  const { t } = useI18n(); const { can } = useModuleAccess(); const nav = useNavigate();
  const { generating, exportPdf } = usePdfExport(); const brand = usePdfBrand();
  const filters: OrderFilters = useMemo(() => ({
    status: (search.status ? search.status.split(",") : []) as OrderStatus[], from: search.from ?? "", to: "", q: search.q ?? "",
  }), [search.status, search.from, search.q]);
  const { state, total, busy, hasMore, loadMore } = useOrders(supabaseOrdersRepository, filters);
  const [page, setPage] = useState(1);
  useEffect(() => { setPage(1); }, [search.status, search.from, search.q]);
  const rows = isReady(state) ? state.data : [];
  const visible = rows.slice((page - 1) * 12, page * 12);
  // Paginación visual (12/pág) sobre las filas cargadas; si la página pedida excede lo cargado, trae el siguiente lote.
  useEffect(() => {
    if (page * 12 > rows.length && hasMore && !busy) loadMore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, rows.length, hasMore, busy]);
  if (!can("orders", "view")) return <Navigate to="/dashboard" />;
  const open = (id: string) => void nav({ to: "/orders/$orderId", params: { orderId: id } });
  return (
    <div className="space-y-4 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("orders")}</h1>
        <div className="flex items-center gap-3">
          {isReady(state) && <span className="text-sm text-muted-foreground">{state.data.length} / {total}</span>}
          {isReady(state) && state.data.length > 0 && <button type="button" disabled={generating} onClick={() => void exportPdf(() => orderListDoc(state.data, filters.status.length ? filters.status.join(", ") : t("ordFilterAll"), brand, t))} className="flex items-center gap-1 rounded-lg bg-secondary px-3 py-1.5 text-sm font-bold disabled:opacity-50"><FileDown className="h-4 w-4" />{t("exportClientsPdf")}</button>}
        </div>
      </div>
      <p className="text-sm text-muted-foreground">{t("ordFromSite")}</p>
      <OrdersFilters filters={filters} setStatus={(s) => onSearch({ ...search, status: s.join(",") || undefined })}
        setFrom={(from) => onSearch({ ...search, from: from || undefined })} setQ={(q) => onSearch({ ...search, q: q || undefined })} />
      {isLoading(state) && <div className="py-12"><Spinner /></div>}
      {isError(state) && <p className="py-8 text-center text-sm text-destructive">{t("ordErrGeneric")}</p>}
      {isReady(state) && (rows.length ? (
        <>
          <OrdersTable orders={visible} onOpen={open} />
          <OrdersMobileList orders={visible} onOpen={open} />
          <Pagination total={total} page={page} onPageChange={setPage} />
        </>
      ) : <EmptyState icon={ShoppingCart} title={t("ordEmptyTitle")} description={t("ordEmptyDesc")} />)}
    </div>
  );
}
