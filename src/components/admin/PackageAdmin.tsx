"use client";

import { useState } from "react";
import {
  deletePackageItem,
  deletePackageReview,
  deleteTourPackage,
  upsertPackageItem,
  upsertTourPackage,
} from "@/app/actions/admin";
import {
  AdminCreateModal,
  AdminEmptyState,
  AdminSectionToolbar,
} from "@/components/admin/AdminCreateModal";
import {
  DeleteButton,
  Field,
  LocalizedTextFields,
  SubmitButton,
  ToggleField,
  inputClassName,
  useAdminFormCopy,
} from "@/components/admin/AdminFields";
import { localizedValue } from "@/lib/admin-form";
import { pickLocalized } from "@/lib/i18n-content";
import { useI18n } from "@/i18n/LanguageProvider";

type PackageItemRow = {
  id: string;
  code: string;
  kind: string;
  name: unknown;
  description: unknown;
  priceDzd: number | string;
  carbonKg: number | string;
  includedByDefault: boolean;
  removable: boolean;
  sortOrder: number;
};

type PackageReviewRow = {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: Date | string;
};

type PackageRow = {
  id: string;
  slug: string;
  region: string;
  regionLabel: unknown;
  name: unknown;
  description: unknown;
  longDescription: unknown;
  durationDays: number;
  imageUrl: string;
  distanceKm: number | string;
  published: boolean;
  sortOrder: number;
  items: PackageItemRow[];
  reviews: PackageReviewRow[];
};

const KIND_OPTIONS = [
  "lodging",
  "transport",
  "meals",
  "guide",
  "activity",
] as const;

export function PackageAdmin({ items }: { items: PackageRow[] }) {
  const copy = useAdminFormCopy();
  const { locale } = useI18n();
  const [createOpen, setCreateOpen] = useState(false);
  const [itemModalFor, setItemModalFor] = useState<string | null>(null);

  const kindLabel = (kind: string) => {
    switch (kind) {
      case "lodging":
        return copy.kindLodging;
      case "transport":
        return copy.kindTransport;
      case "meals":
        return copy.kindMeals;
      case "guide":
        return copy.kindGuide;
      default:
        return copy.kindActivity;
    }
  };

  const regionLabelText = (region: string) => {
    if (region === "east") return copy.regionEast;
    if (region === "south") return copy.regionSouth;
    return copy.regionNorth;
  };

  return (
    <div className="space-y-5">
      <AdminSectionToolbar
        countLabel={copy.itemsCount.replace("{count}", String(items.length))}
        createLabel={copy.createPackage}
        onCreate={() => setCreateOpen(true)}
      />

      {items.length === 0 ? <AdminEmptyState message={copy.emptyList} /> : null}

      {items.map((pkg) => {
        const totalPrice = pkg.items.reduce(
          (sum, item) => sum + Number(item.priceDzd),
          0,
        );
        return (
        <article key={pkg.id} className="rounded-[1.35rem] border border-forest/10 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-pine">
                {regionLabelText(pkg.region)} · {pkg.items.length} {copy.packageItems.toLowerCase()}
              </p>
              <h3 className="mt-1 font-display text-2xl text-forest">
                {pickLocalized(pkg.name as never, locale)}
              </h3>
              <p className="mt-1 text-sm text-charcoal/65">
                {pkg.durationDays}d · {Number(pkg.distanceKm)} km · {totalPrice.toLocaleString()} DZD
              </p>
            </div>
            <DeleteButton
              action={deleteTourPackage}
              id={pkg.id}
              label={copy.delete}
              confirmLabel={copy.confirmDelete}
            />
          </div>

          <details className="mt-5 rounded-2xl border border-forest/10 bg-beige/30 p-4">
            <summary className="cursor-pointer text-sm font-medium text-forest">
              {copy.editDetails}
            </summary>
            <form
              action={upsertTourPackage}
              className="mt-4 grid gap-4"
            >
              <input type="hidden" name="id" value={pkg.id} />
              <input type="hidden" name="slug" value={pkg.slug} />
              <Field label={copy.region}>
                <select name="region" defaultValue={pkg.region} className={inputClassName}>
                  <option value="north">{copy.regionNorth}</option>
                  <option value="east">{copy.regionEast}</option>
                  <option value="south">{copy.regionSouth}</option>
                </select>
              </Field>
              <LocalizedTextFields
                prefix="regionLabel"
                label={copy.regionLabel}
                values={localizedValue(pkg.regionLabel)}
                required
              />
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label={copy.durationDays}>
                  <input
                    name="durationDays"
                    type="number"
                    defaultValue={pkg.durationDays}
                    min={1}
                    className={inputClassName}
                  />
                </Field>
                <Field label={copy.distanceKm}>
                  <input
                    name="distanceKm"
                    type="number"
                    defaultValue={Number(pkg.distanceKm)}
                    min={0}
                    className={inputClassName}
                  />
                </Field>
                <Field label={copy.displayOrder}>
                  <input
                    name="sortOrder"
                    type="number"
                    defaultValue={pkg.sortOrder}
                    className={inputClassName}
                  />
                </Field>
              </div>
              <Field label={copy.coverImage} hint={copy.coverImageHint}>
                <input
                  name="imageUrl"
                  defaultValue={pkg.imageUrl}
                  required
                  className={inputClassName}
                  dir="ltr"
                />
              </Field>
              <LocalizedTextFields
                prefix="name"
                label={copy.name}
                values={localizedValue(pkg.name)}
                required
              />
              <LocalizedTextFields
                prefix="description"
                label={copy.shortDescription}
                values={localizedValue(pkg.description)}
                multiline
                rows={3}
                required
              />
              <LocalizedTextFields
                prefix="longDescription"
                label={copy.longDescription}
                values={localizedValue(pkg.longDescription)}
                multiline
                rows={5}
                required
              />
              <ToggleField name="published" label={copy.published} defaultChecked={pkg.published} />
              <SubmitButton>{copy.save}</SubmitButton>
            </form>
          </details>

          <div className="mt-6 border-t border-forest/10 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h4 className="font-display text-xl text-forest">{copy.packageItems}</h4>
              <button
                type="button"
                onClick={() => setItemModalFor(pkg.id)}
                className="inline-flex h-10 items-center justify-center rounded-full border border-forest/12 bg-white px-4 text-sm font-medium text-forest transition hover:bg-sage/40"
              >
                {copy.addPackageItem}
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {pkg.items.map((item) => (
                <details
                  key={item.id}
                  className="rounded-2xl border border-forest/10 bg-beige/30 p-4"
                >
                  <summary className="cursor-pointer text-sm font-medium text-forest">
                    {kindLabel(item.kind)} · {pickLocalized(item.name as never, locale)} ·{" "}
                    {Number(item.priceDzd)} DZD
                  </summary>
                  <form action={upsertPackageItem} className="mt-4 grid gap-4">
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="packageId" value={pkg.id} />
                    <input type="hidden" name="code" value={item.code} />
                    <Field label={copy.itemKind}>
                      <select name="kind" defaultValue={item.kind} className={inputClassName}>
                        {KIND_OPTIONS.map((kind) => (
                          <option key={kind} value={kind}>
                            {kindLabel(kind)}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <Field label={copy.priceDzd}>
                        <input
                          name="priceDzd"
                          type="number"
                          defaultValue={Number(item.priceDzd)}
                          min={0}
                          className={inputClassName}
                        />
                      </Field>
                      <Field label={copy.carbonKg}>
                        <input
                          name="carbonKg"
                          type="number"
                          defaultValue={Number(item.carbonKg)}
                          min={0}
                          step="0.1"
                          className={inputClassName}
                        />
                      </Field>
                      <Field label={copy.displayOrder}>
                        <input
                          name="sortOrder"
                          type="number"
                          defaultValue={item.sortOrder}
                          className={inputClassName}
                        />
                      </Field>
                    </div>
                    <LocalizedTextFields
                      prefix="name"
                      label={copy.name}
                      values={localizedValue(item.name)}
                      required
                    />
                    <LocalizedTextFields
                      prefix="description"
                      label={copy.shortDescription}
                      values={localizedValue(item.description)}
                      multiline
                      rows={3}
                      required
                    />
                    <div className="flex flex-wrap gap-3">
                      <ToggleField
                        name="includedByDefault"
                        label={copy.includedByDefault}
                        defaultChecked={item.includedByDefault}
                      />
                      <ToggleField
                        name="removable"
                        label={copy.removable}
                        defaultChecked={item.removable}
                      />
                    </div>
                    <SubmitButton>{copy.save}</SubmitButton>
                  </form>
                  <div className="mt-3">
                    <DeleteButton
                      action={deletePackageItem}
                      id={item.id}
                      label={copy.delete}
                      confirmLabel={copy.confirmDelete}
                    />
                  </div>
                </details>
              ))}
            </div>
          </div>

          <div className="mt-6 border-t border-forest/10 pt-5">
            <h4 className="font-display text-xl text-forest">{copy.packageReviews}</h4>
            {pkg.reviews.length === 0 ? (
              <p className="mt-3 text-sm text-charcoal/65">{copy.none}</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {pkg.reviews.map((review) => (
                  <li
                    key={review.id}
                    className="rounded-2xl border border-forest/10 bg-beige/30 px-4 py-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium text-forest">
                        {review.authorName} · {review.rating}/5
                      </p>
                      <DeleteButton
                        action={deletePackageReview}
                        id={review.id}
                        label={copy.deleteReview}
                        confirmLabel={copy.confirmDelete}
                      />
                    </div>
                    <p className="mt-2 text-sm text-charcoal/75">{review.comment}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </article>
        );
      })}

      <AdminCreateModal
        open={createOpen}
        title={copy.createPackage}
        onClose={() => setCreateOpen(false)}
      >
        <form
          className="grid gap-4"
          action={async (formData) => {
            await upsertTourPackage(formData);
            setCreateOpen(false);
          }}
        >
          <input type="hidden" name="withPricedLines" value="1" />
          <Field label={copy.region}>
            <select name="region" defaultValue="north" className={inputClassName}>
              <option value="north">{copy.regionNorth}</option>
              <option value="east">{copy.regionEast}</option>
              <option value="south">{copy.regionSouth}</option>
            </select>
          </Field>
          <LocalizedTextFields prefix="regionLabel" label={copy.regionLabel} required />
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={copy.durationDays}>
              <input name="durationDays" type="number" defaultValue={3} min={1} className={inputClassName} />
            </Field>
            <Field label={copy.distanceKm}>
              <input name="distanceKm" type="number" defaultValue={0} min={0} className={inputClassName} />
            </Field>
            <Field label={copy.displayOrder}>
              <input name="sortOrder" type="number" defaultValue={0} className={inputClassName} />
            </Field>
          </div>
          <Field label={copy.coverImage} hint={copy.coverImageHint}>
            <input
              name="imageUrl"
              required
              placeholder="/images/djurdjura.jpg"
              className={inputClassName}
              dir="ltr"
            />
          </Field>
          <LocalizedTextFields prefix="name" label={copy.name} required />
          <LocalizedTextFields
            prefix="description"
            label={copy.shortDescription}
            multiline
            rows={3}
            required
          />
          <LocalizedTextFields
            prefix="longDescription"
            label={copy.longDescription}
            multiline
            rows={5}
            required
          />

          <fieldset className="rounded-2xl border border-forest/10 bg-beige/40 p-4">
            <legend className="px-1 text-sm font-medium text-forest">
              {copy.pricedElementsTitle}
            </legend>
            <p className="mb-4 text-xs text-charcoal/65">{copy.pricedElementsHint}</p>
            <div className="space-y-4">
              {KIND_OPTIONS.map((kind) => (
                <div
                  key={kind}
                  className="rounded-2xl border border-forest/10 bg-white p-4"
                >
                  <p className="mb-3 text-sm font-medium text-pine">{kindLabel(kind)}</p>
                  <div className="mb-3">
                    <ToggleField
                      name={`line_${kind}_enabled`}
                      label={copy.enableElement}
                      defaultChecked
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label={copy.elementName}>
                      <input
                        name={`line_${kind}_name`}
                        defaultValue={kindLabel(kind)}
                        className={inputClassName}
                      />
                    </Field>
                    <Field label={copy.priceDzd}>
                      <input
                        name={`line_${kind}_priceDzd`}
                        type="number"
                        min={0}
                        defaultValue={0}
                        className={inputClassName}
                      />
                    </Field>
                    <Field label={copy.carbonKg}>
                      <input
                        name={`line_${kind}_carbonKg`}
                        type="number"
                        min={0}
                        step="0.1"
                        defaultValue={0}
                        className={inputClassName}
                      />
                    </Field>
                    <Field label={copy.shortDescription}>
                      <input
                        name={`line_${kind}_description`}
                        defaultValue={kindLabel(kind)}
                        className={inputClassName}
                      />
                    </Field>
                  </div>
                </div>
              ))}
            </div>
          </fieldset>

          <ToggleField name="published" label={copy.published} defaultChecked />
          <SubmitButton>{copy.create}</SubmitButton>
        </form>
      </AdminCreateModal>

      <AdminCreateModal
        open={Boolean(itemModalFor)}
        title={copy.addPackageItem}
        onClose={() => setItemModalFor(null)}
      >
        {itemModalFor ? (
          <form
            className="grid gap-4"
            action={async (formData) => {
              await upsertPackageItem(formData);
              setItemModalFor(null);
            }}
          >
            <input type="hidden" name="packageId" value={itemModalFor} />
            <Field label={copy.itemKind}>
              <select name="kind" defaultValue="lodging" className={inputClassName}>
                {KIND_OPTIONS.map((kind) => (
                  <option key={kind} value={kind}>
                    {kindLabel(kind)}
                  </option>
                ))}
              </select>
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label={copy.priceDzd}>
                <input name="priceDzd" type="number" defaultValue={0} min={0} className={inputClassName} />
              </Field>
              <Field label={copy.carbonKg}>
                <input name="carbonKg" type="number" defaultValue={0} min={0} step="0.1" className={inputClassName} />
              </Field>
              <Field label={copy.displayOrder}>
                <input name="sortOrder" type="number" defaultValue={1} className={inputClassName} />
              </Field>
            </div>
            <LocalizedTextFields prefix="name" label={copy.name} required />
            <LocalizedTextFields
              prefix="description"
              label={copy.shortDescription}
              multiline
              rows={3}
              required
            />
            <div className="flex flex-wrap gap-3">
              <ToggleField name="includedByDefault" label={copy.includedByDefault} defaultChecked />
              <ToggleField name="removable" label={copy.removable} defaultChecked />
            </div>
            <SubmitButton>{copy.create}</SubmitButton>
          </form>
        ) : null}
      </AdminCreateModal>
    </div>
  );
}
