import { notFound } from "next/navigation";
import { PackageCustomizer } from "@/components/packages/PackageCustomizer";
import { getPackageBySlug, getPackages } from "@/lib/data";

export const instant = false;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const packages = await getPackages();
  return packages.map((pkg) => ({ slug: pkg.slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const pkg = await getPackageBySlug(slug);
  if (!pkg) return { title: "Package" };
  return {
    title: pkg.name.en,
    description: pkg.description.en,
  };
}

export default async function PackageSlugPage({ params }: PageProps) {
  const { slug } = await params;
  const pkg = await getPackageBySlug(slug);
  if (!pkg) notFound();
  return <PackageCustomizer pkg={pkg} />;
}
