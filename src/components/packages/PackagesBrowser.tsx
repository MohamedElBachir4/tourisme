"use client";

import Image from "next/image";
import Link from "next/link";
import { formatDays, formatPrice } from "@/i18n/format";
import { useI18n } from "@/i18n/LanguageProvider";
import { pageCopy } from "@/i18n/pages";
import { pickLocalized } from "@/lib/i18n-content";
import type { TourPackage } from "@/types/database";

type PackagesBrowserProps = {
  packages: TourPackage[];
};

export function PackagesBrowser({ packages }: PackagesBrowserProps) {
  const { locale, t } = useI18n();
  const copy = pageCopy[locale].packagesPage;

  return (
    <section className="bg-ivory px-5 py-16 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-3">
        {packages.map((pkg) => {
          const items = pkg.items ?? [];
          const fullPrice = items.reduce((sum, item) => sum + item.price_dzd, 0);
          const reviewCount = pkg.reviews?.length ?? 0;

          return (
            <article
              key={pkg.id}
              className="reveal flex flex-col overflow-hidden rounded-[1.75rem] border border-forest/10 bg-white"
            >
              <div className="relative aspect-[16/11]">
                <Image
                  src={pkg.image_url}
                  alt={pickLocalized(pkg.name, locale)}
                  fill
                  sizes="(min-width: 1024px) 30vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs uppercase tracking-[0.16em] text-pine">
                  {pickLocalized(pkg.region_label, locale)}
                </p>
                <h2 className="mt-2 font-display text-2xl text-forest">
                  {pickLocalized(pkg.name, locale)}
                </h2>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-charcoal/75">
                  {pickLocalized(pkg.description, locale)}
                </p>
                <div className="mt-5 flex flex-wrap gap-3 text-sm text-charcoal/70">
                  <span>{formatDays(locale, t.trips.days, pkg.duration_days)}</span>
                  <span>•</span>
                  <span>
                    {copy.from} {formatPrice(locale, fullPrice, "", t.trips.currency)}
                  </span>
                  <span>•</span>
                  <span>
                    {items.length} {copy.elements}
                  </span>
                </div>
                {reviewCount > 0 ? (
                  <p className="mt-2 text-xs text-pine">
                    {copy.reviewsCount.replace("{count}", String(reviewCount))}
                  </p>
                ) : null}
                <Link
                  href={`/packages/${pkg.slug}`}
                  className="mt-6 inline-flex items-center justify-center rounded-full bg-forest px-5 py-3 text-sm font-medium text-ivory transition hover:bg-pine"
                >
                  {copy.customizeCta}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
