import { Suspense } from "react";
import { AdminFilters } from "@/components/admin/AdminFilters";
import { AdminPageTitle } from "@/components/admin/AdminPageTitle";
import { PackageAdmin } from "@/components/admin/PackageAdmin";
import { listPackagesAdmin } from "@/lib/admin-data";

type PageProps = {
  searchParams: Promise<{ q?: string; page?: string }>;
};

export default function AdminPackagesPage({ searchParams }: PageProps) {
  return (
    <Suspense fallback={<p className="text-sm text-charcoal/70">Loading…</p>}>
      <AdminPackagesContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminPackagesContent({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page || 1));
  const query = params.q || "";
  const { items, total, pageSize } = await listPackagesAdmin(query, page);

  return (
    <div className="space-y-6">
      <AdminPageTitle section="packages" />
      <AdminFilters
        action="/admin/packages"
        query={query}
        page={page}
        total={total}
        pageSize={pageSize}
      />
      <PackageAdmin
        items={items.map((item) => ({
          ...item,
          distanceKm: Number(item.distanceKm),
          items: item.items.map((packageItem) => ({
            ...packageItem,
            priceDzd: Number(packageItem.priceDzd),
            carbonKg: Number(packageItem.carbonKg),
          })),
        }))}
      />
    </div>
  );
}
