"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatDays, formatPrice } from "@/i18n/format";
import { useI18n } from "@/i18n/LanguageProvider";
import { pickLocalized } from "@/lib/i18n-content";
import type { TourPackage } from "@/types/database";

type FeaturedPackagesViewProps = {
  packages: TourPackage[];
};

export function FeaturedPackagesView({ packages }: FeaturedPackagesViewProps) {
  const { locale, t } = useI18n();

  if (!packages.length) return null;

  return (
    <section id="packages" className="scroll-mt-20 bg-beige px-5 py-24 sm:px-8 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            id="packages-heading"
            eyebrow={t.packages.eyebrow}
            title={t.packages.title}
            description={t.packages.description}
          />
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {packages.map((pkg, index) => {
            const items = pkg.items ?? [];
            const fullPrice = items.reduce((sum, item) => sum + item.price_dzd, 0);

            return (
              <Reveal key={pkg.id} delay={index * 80} className="h-full">
                <article className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-forest/10 bg-white">
                  <div className="relative aspect-[16/11] overflow-hidden">
                    <Image
                      src={pkg.image_url}
                      alt={pickLocalized(pkg.name, locale)}
                      fill
                      sizes="(min-width: 1024px) 30vw, 100vw"
                      className="object-cover transition duration-700 ease-out motion-safe:group-hover:scale-[1.05]"
                    />
                    <p className="absolute start-4 top-4 rounded-full bg-ivory/95 px-3 py-1 text-xs font-medium text-forest">
                      {pickLocalized(pkg.region_label, locale)}
                    </p>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-2xl font-medium tracking-tight text-forest">
                      {pickLocalized(pkg.name, locale)}
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-charcoal/75">
                      {pickLocalized(pkg.description, locale)}
                    </p>
                    <div className="mt-5 space-y-1.5 text-sm text-charcoal/70">
                      <p>{formatDays(locale, t.trips.days, pkg.duration_days)}</p>
                      <p>
                        {t.packages.from}{" "}
                        {formatPrice(locale, fullPrice, "", t.trips.currency)}
                      </p>
                      <p>
                        {items.length} {t.packages.elements}
                      </p>
                    </div>
                    <Link
                      href={`/packages/${pkg.slug}`}
                      className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-pine transition hover:text-forest"
                    >
                      {t.packages.customize}
                      <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
                    </Link>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-12 flex justify-center">
          <Button href="/packages" variant="secondary">
            {t.packages.allCta}
          </Button>
        </Reveal>
      </div>
    </section>
  );
}

export function FeaturedPackagesFallback() {
  return (
    <section
      id="packages"
      className="scroll-mt-20 bg-beige px-5 py-24 sm:px-8 lg:py-32"
      aria-hidden
    >
      <div className="mx-auto max-w-7xl">
        <div className="h-24 max-w-2xl rounded-2xl bg-forest/5" />
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {[0, 1, 2].map((key) => (
            <div
              key={key}
              className="aspect-[4/5] rounded-[1.75rem] bg-white/70"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
