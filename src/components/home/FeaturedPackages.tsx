import { Suspense } from "react";
import {
  FeaturedPackagesFallback,
  FeaturedPackagesView,
} from "@/components/home/FeaturedPackagesView";
import { getPackages } from "@/lib/data";

async function FeaturedPackagesLoader() {
  const packages = await getPackages();
  return <FeaturedPackagesView packages={packages.slice(0, 3)} />;
}

export function FeaturedPackages() {
  return (
    <Suspense fallback={<FeaturedPackagesFallback />}>
      <FeaturedPackagesLoader />
    </Suspense>
  );
}
