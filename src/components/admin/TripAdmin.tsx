"use client";

import { useState } from "react";
import { deleteTrip, upsertTrip } from "@/app/actions/admin";
import {
  AdminCreateModal,
  AdminEmptyState,
  AdminSectionToolbar,
} from "@/components/admin/AdminCreateModal";
import {
  DeleteButton,
  Field,
  LocalizedListFields,
  LocalizedTextFields,
  SubmitButton,
  ToggleField,
  inputClassName,
  useAdminFormCopy,
} from "@/components/admin/AdminFields";
import {
  localizedListToLines,
  localizedValue,
} from "@/lib/admin-form";
import { pickLocalized } from "@/lib/i18n-content";
import { useI18n } from "@/i18n/LanguageProvider";

type DestinationOption = { id: string; slug: string; name: unknown };
type TripItem = {
  id: string;
  slug: string;
  destinationId: string;
  durationDays: number;
  basePriceDzd: number | string;
  imageUrl: string;
  sortOrder: number;
  published: boolean;
  name: unknown;
  description: unknown;
  longDescription: unknown;
  accommodationLabel: unknown;
  category: unknown;
  activities: unknown;
  itinerary: unknown;
};

export function TripAdmin({
  items,
  destinations,
}: {
  items: TripItem[];
  destinations: DestinationOption[];
}) {
  const copy = useAdminFormCopy();
  const { locale } = useI18n();
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <div className="space-y-5">
      <AdminSectionToolbar
        countLabel={copy.itemsCount.replace("{count}", String(items.length))}
        createLabel={copy.createTrip}
        onCreate={() => setCreateOpen(true)}
      />

      {items.length === 0 ? <AdminEmptyState message={copy.emptyList} /> : null}

      {items.map((item) => (
        <article key={item.id} className="rounded-[1.35rem] border border-forest/10 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-2xl text-forest">
                {pickLocalized(item.name as never, locale)}
              </h3>
              <p className="mt-1 text-sm text-charcoal/65">
                {item.durationDays}d · {Number(item.basePriceDzd)} DZD
              </p>
            </div>
            <DeleteButton
              action={deleteTrip}
              id={item.id}
              label={copy.delete}
              confirmLabel={copy.confirmDelete}
            />
          </div>

          <details className="mt-5 rounded-2xl border border-forest/10 bg-beige/30 p-4">
            <summary className="cursor-pointer text-sm font-medium text-forest">
              {copy.editDetails}
            </summary>
            <form action={upsertTrip} className="mt-4 grid gap-4">
              <input type="hidden" name="id" value={item.id} />
              <input type="hidden" name="slug" value={item.slug} />
              <Field label={copy.destination}>
                <select
                  name="destinationId"
                  defaultValue={item.destinationId}
                  required
                  className={inputClassName}
                >
                  {destinations.map((destination) => (
                    <option key={destination.id} value={destination.id}>
                      {pickLocalized(destination.name as never, locale)}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label={copy.durationDays}>
                  <input
                    name="durationDays"
                    type="number"
                    defaultValue={item.durationDays}
                    min={1}
                    className={inputClassName}
                  />
                </Field>
                <Field label={copy.priceDzd}>
                  <input
                    name="basePriceDzd"
                    type="number"
                    defaultValue={Number(item.basePriceDzd)}
                    min={0}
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
              <Field label={copy.coverImage} hint={copy.coverImageHint}>
                <input
                  name="imageUrl"
                  defaultValue={item.imageUrl}
                  required
                  className={inputClassName}
                  dir="ltr"
                />
              </Field>
              <LocalizedTextFields
                prefix="name"
                label={copy.name}
                values={localizedValue(item.name)}
                required
              />
              <LocalizedTextFields
                prefix="category"
                label={copy.category}
                values={localizedValue(item.category)}
                required
              />
              <LocalizedTextFields
                prefix="accommodationLabel"
                label={copy.accommodationLabel}
                values={localizedValue(item.accommodationLabel)}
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
              <LocalizedTextFields
                prefix="longDescription"
                label={copy.longDescription}
                values={localizedValue(item.longDescription)}
                multiline
                rows={5}
                required
              />
              <LocalizedListFields
                prefix="activities"
                label={copy.activitiesList}
                values={localizedListToLines(item.activities)}
              />
              <LocalizedListFields
                prefix="itinerary"
                label={copy.itineraryList}
                values={localizedListToLines(item.itinerary)}
              />
              <ToggleField name="published" label={copy.published} defaultChecked={item.published} />
              <SubmitButton>{copy.save}</SubmitButton>
            </form>
          </details>
        </article>
      ))}

      <AdminCreateModal
        open={createOpen}
        title={copy.createTrip}
        onClose={() => setCreateOpen(false)}
      >
        <form
          className="grid gap-4"
          action={async (formData) => {
            await upsertTrip(formData);
            setCreateOpen(false);
          }}
        >
          <Field label={copy.destination}>
            <select name="destinationId" required className={inputClassName}>
              {destinations.map((destination) => (
                <option key={destination.id} value={destination.id}>
                  {pickLocalized(destination.name as never, locale)}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={copy.durationDays}>
              <input name="durationDays" type="number" defaultValue={3} min={1} className={inputClassName} />
            </Field>
            <Field label={copy.priceDzd}>
              <input name="basePriceDzd" type="number" defaultValue={0} min={0} className={inputClassName} />
            </Field>
            <Field label={copy.displayOrder}>
              <input name="sortOrder" type="number" defaultValue={0} className={inputClassName} />
            </Field>
          </div>
          <Field label={copy.coverImage} hint={copy.coverImageHint}>
            <input name="imageUrl" required placeholder="https://" className={inputClassName} dir="ltr" />
          </Field>
          <LocalizedTextFields prefix="name" label={copy.name} required />
          <LocalizedTextFields prefix="category" label={copy.category} required />
          <LocalizedTextFields
            prefix="accommodationLabel"
            label={copy.accommodationLabel}
            required
          />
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
          <LocalizedListFields prefix="activities" label={copy.activitiesList} />
          <LocalizedListFields prefix="itinerary" label={copy.itineraryList} />
          <ToggleField name="published" label={copy.published} defaultChecked />
          <SubmitButton>{copy.create}</SubmitButton>
        </form>
      </AdminCreateModal>
    </div>
  );
}
