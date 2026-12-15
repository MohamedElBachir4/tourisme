"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { createPackageReview } from "@/app/actions/packages";
import { FormField, fieldClassName } from "@/components/forms/FormField";
import { PageHero } from "@/components/pages/PageHero";
import { formatDays, formatPrice } from "@/i18n/format";
import { useI18n } from "@/i18n/LanguageProvider";
import { pageCopy } from "@/i18n/pages";
import { pickLocalized } from "@/lib/i18n-content";
import type { TourPackage } from "@/types/database";

type PackageCustomizerProps = {
  pkg: TourPackage;
};

export function PackageCustomizer({ pkg }: PackageCustomizerProps) {
  const router = useRouter();
  const { locale, t } = useI18n();
  const copy = pageCopy[locale].packagesPage;
  const items = pkg.items ?? [];

  const [selected, setSelected] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(items.map((item) => [item.id, item.included_by_default])),
  );

  const activeItems = useMemo(
    () => items.filter((item) => selected[item.id]),
    [items, selected],
  );

  const totalPrice = useMemo(
    () => activeItems.reduce((sum, item) => sum + item.price_dzd, 0),
    [activeItems],
  );

  const totalCarbon = useMemo(
    () => activeItems.reduce((sum, item) => sum + item.carbon_kg, 0),
    [activeItems],
  );

  const fullPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.price_dzd, 0),
    [items],
  );

  const fullCarbon = useMemo(
    () => items.reduce((sum, item) => sum + item.carbon_kg, 0),
    [items],
  );

  const savings = Math.max(fullPrice - totalPrice, 0);
  const carbonSaved = Math.max(fullCarbon - totalCarbon, 0);

  const reviews = pkg.reviews ?? [];
  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const toggleItem = (itemId: string, removable: boolean) => {
    if (!removable) return;
    setSelected((current) => ({ ...current, [itemId]: !current[itemId] }));
  };

  const submitReview = () => {
    setFormMessage(null);
    startTransition(async () => {
      const result = await createPackageReview({
        packageId: pkg.id,
        authorName,
        rating,
        comment,
      });
      if (!result.ok) {
        setFormMessage(
          result.message === "database" ? copy.reviewNeedsDb : copy.reviewError,
        );
        return;
      }
      setAuthorName("");
      setComment("");
      setRating(5);
      setFormMessage(copy.reviewSuccess);
      router.refresh();
    });
  };

  return (
    <>
      <PageHero
        eyebrow={pickLocalized(pkg.region_label, locale)}
        title={pickLocalized(pkg.name, locale)}
        description={pickLocalized(pkg.long_description, locale)}
      />

      <section className="bg-ivory px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-[1.75rem]">
              <Image
                src={pkg.image_url}
                alt={pickLocalized(pkg.name, locale)}
                fill
                sizes="(min-width: 1024px) 55vw, 100vw"
                className="object-cover"
                priority
              />
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-forest/10 bg-white p-4">
                <p className="text-xs uppercase tracking-[0.16em] text-pine">
                  {copy.duration}
                </p>
                <p className="mt-2 font-medium text-forest">
                  {formatDays(locale, t.trips.days, pkg.duration_days)}
                </p>
              </div>
              <div className="rounded-2xl border border-forest/10 bg-white p-4">
                <p className="text-xs uppercase tracking-[0.16em] text-pine">
                  {copy.region}
                </p>
                <p className="mt-2 font-medium text-forest">
                  {pickLocalized(pkg.region_label, locale)}
                </p>
              </div>
              <div className="rounded-2xl border border-forest/10 bg-white p-4">
                <p className="text-xs uppercase tracking-[0.16em] text-pine">
                  {copy.fullPackage}
                </p>
                <p className="mt-2 font-medium text-forest">
                  {formatPrice(locale, fullPrice, "", t.trips.currency)}
                </p>
              </div>
            </div>

            <div className="mt-10">
              <h2 className="font-display text-2xl text-forest">{copy.customizeTitle}</h2>
              <p className="mt-2 max-w-2xl text-sm text-charcoal/70">
                {copy.customizeHint}
              </p>

              <ul className="mt-6 space-y-3">
                {items.map((item) => {
                  const checked = Boolean(selected[item.id]);
                  return (
                    <li key={item.id}>
                      <label
                        className={`flex cursor-pointer items-start gap-4 rounded-2xl border px-4 py-4 transition ${
                          checked
                            ? "border-pine/30 bg-white"
                            : "border-forest/10 bg-beige/60 opacity-80"
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="mt-1 size-4 accent-pine"
                          checked={checked}
                          disabled={!item.removable}
                          onChange={() => toggleItem(item.id, item.removable)}
                        />
                        <span className="flex-1">
                          <span className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="font-medium text-forest">
                              {pickLocalized(item.name, locale)}
                            </span>
                            <span className="text-sm text-pine">
                              {formatPrice(locale, item.price_dzd, "", t.trips.currency)}
                            </span>
                          </span>
                          <span className="mt-1 block text-sm text-charcoal/70">
                            {pickLocalized(item.description, locale)}
                          </span>
                          <span className="mt-2 block text-xs uppercase tracking-[0.14em] text-pine/80">
                            {copy.carbonItem}: {item.carbon_kg.toFixed(1)} {copy.carbonUnit}
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[1.75rem] border border-forest/10 bg-beige p-6">
              <h2 className="font-display text-2xl text-forest">{copy.liveTotal}</h2>
              <p className="mt-4 font-display text-4xl text-forest">
                {formatPrice(locale, totalPrice, "", t.trips.currency)}
              </p>
              <p className="mt-2 text-sm text-charcoal/70">
                {copy.selectedCount.replace("{count}", String(activeItems.length))}
              </p>
              {savings > 0 ? (
                <p className="mt-3 text-sm text-pine">
                  {copy.savedAmount.replace(
                    "{amount}",
                    formatPrice(locale, savings, "", t.trips.currency),
                  )}
                </p>
              ) : null}

              <div className="mt-6 rounded-2xl border border-forest/10 bg-white p-4">
                <p className="text-xs uppercase tracking-[0.16em] text-pine">
                  {copy.carbonTitle}
                </p>
                <p className="mt-2 text-2xl font-medium text-forest">
                  {totalCarbon.toFixed(1)}{" "}
                  <span className="text-base font-normal text-charcoal/70">
                    {copy.carbonUnit}
                  </span>
                </p>
                {carbonSaved > 0 ? (
                  <p className="mt-2 text-sm text-pine">
                    {copy.carbonSaved.replace("{value}", carbonSaved.toFixed(1))}
                  </p>
                ) : null}
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-sage/60">
                  <div
                    className="h-full rounded-full bg-pine transition-all duration-500"
                    style={{
                      width: `${fullCarbon ? Math.max((totalCarbon / fullCarbon) * 100, 8) : 8}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-t border-forest/10 bg-beige px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl text-forest">{copy.reviewsTitle}</h2>
              <p className="mt-2 max-w-2xl text-sm text-charcoal/70">
                {copy.reviewsDescription}
              </p>
            </div>
            <div className="rounded-2xl border border-forest/10 bg-white px-4 py-3 text-sm text-forest">
              {reviews.length
                ? copy.averageRating
                    .replace("{rating}", averageRating.toFixed(1))
                    .replace("{count}", String(reviews.length))
                : copy.noReviewsYet}
            </div>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <form
              className="rounded-[1.75rem] border border-forest/10 bg-white p-6"
              onSubmit={(event) => {
                event.preventDefault();
                submitReview();
              }}
            >
              <h3 className="font-display text-xl text-forest">{copy.leaveReview}</h3>
              <div className="mt-4 grid gap-4">
                <FormField label={copy.yourName}>
                  <input
                    value={authorName}
                    onChange={(event) => setAuthorName(event.target.value)}
                    className={fieldClassName}
                    required
                    minLength={2}
                    maxLength={80}
                  />
                </FormField>
                <FormField label={copy.rating}>
                  <select
                    value={rating}
                    onChange={(event) => setRating(Number(event.target.value))}
                    className={fieldClassName}
                  >
                    {[5, 4, 3, 2, 1].map((value) => (
                      <option key={value} value={value}>
                        {value} / 5
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField label={copy.comment}>
                  <textarea
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    className={`${fieldClassName} min-h-28`}
                    required
                    minLength={8}
                    maxLength={2000}
                  />
                </FormField>
                <button
                  type="submit"
                  disabled={pending}
                  className="rounded-full bg-forest px-5 py-3 text-sm font-medium text-ivory transition hover:bg-pine disabled:opacity-60"
                >
                  {pending ? copy.sending : copy.submitReview}
                </button>
                {formMessage ? (
                  <p className="text-sm text-pine" role="status">
                    {formMessage}
                  </p>
                ) : null}
              </div>
            </form>

            <div className="space-y-4">
              {reviews.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-forest/20 bg-white/70 px-5 py-8 text-sm text-charcoal/70">
                  {copy.noReviewsYet}
                </p>
              ) : (
                reviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-2xl border border-forest/10 bg-white px-5 py-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-medium text-forest">{review.author_name}</h3>
                      <p className="text-sm text-pine">
                        {"★".repeat(review.rating)}
                        {"☆".repeat(5 - review.rating)}
                      </p>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-charcoal/75">
                      {review.comment}
                    </p>
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
