import { PackagesBrowser } from "@/components/packages/PackagesBrowser";
import { PackagesPageShell } from "@/components/packages/PackagesPageShell";
import { getPackages } from "@/lib/data";

export const instant = false;

export const metadata = {
  title: "Customizable packages",
  description:
    "Three complete eco packages for North, East, and South Algeria — customize elements, price, and carbon.",
};

export default async function PackagesPage() {
  const packages = await getPackages();

  return (
    <PackagesPageShell>
      <PackagesBrowser packages={packages} />
    </PackagesPageShell>
  );
}
