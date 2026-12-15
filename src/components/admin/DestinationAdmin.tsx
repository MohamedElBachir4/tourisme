"use client";

import { useState } from "react";
import {
  deleteDestination,
  deleteDestinationImage,
  upsertDestination,
  upsertDestinationImage,
} from "@/app/actions/admin";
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

type DestinationItem = {
  id: string;
  slug: string;
  wilaya: string;
  coverImage: string;
  sortOrder: number;
  published: boolean;
  name: unknown;
  location: unknown;
  description: unknown;
  longDescription: unknown;
  activities: unknown;
  accommodations: unknown;
  images: Array<{
    id: string;
    url: string;
    alt: unknown;
    sortOrder: number;
  }>;
};

export function DestinationAdmin({ items }: { items: DestinationItem[] }) {
  const copy = useAdminFormCopy();
  const { locale } = useI18n();
  const [createOpen, setCreateOpen] = useState(false);
  const [imageModalFor, setImageModalFor] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      <AdminSectionToolbar
        countLabel={copy.itemsCount.replace("{count}", String(items.length))}
        createLabel={copy.createDestination}
        onCreate={() => setCreateOpen(true)}
      />

      {items.length === 0 ? <AdminEmptyState message={copy.emptyList} /> : null}

      {items.map((item) => {
        const name = localizedValue(item.name);
        const activities = localizedListToLines(item.activities);
        const accommodations = localizedListToLines(item.accommodations);
        return (
          <article key={item.id} className="rounded-[1.35rem] border border-forest/10 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl text-forest">
                  {pickLocalized(item.name as never, locale)}
                </h3>
                <p className="mt-1 text-sm text-charcoal/65">{item.wilaya}</p>
              </div>
              <DeleteButton
                action={deleteDestination}
                id={item.id}
                label={copy.delete}
                confirmLabel={copy.confirmDelete}
              />
            </div>

            <details className="mt-5 rounded-2xl border border-forest/10 bg-beige/30 p-4">
              <summary className="cursor-pointer text-sm font-medium text-forest">
                {copy.editDetails}
              </summary>
              <form action={upsertDestination} className="mt-4 grid gap-4">
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="slug" value={item.slug} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={copy.wilaya}>
                    <input name="wilaya" defaultValue={item.wilaya} required className={inputClassName} />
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
                    name="coverImage"
                    defaultValue={item.coverImage}
                    required
                    className={inputClassName}
                    dir="ltr"
                  />
                </Field>
                <LocalizedTextFields prefix="name" label={copy.name} values={name} required />
                <LocalizedTextFields
                  prefix="location"
                  label={copy.location}
                  values={localizedValue(item.location)}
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
                  values={activities}
                />
                <LocalizedListFields
                  prefix="accommodations"
                  label={copy.accommodationsList}
                  values={accommodations}
                />
                <ToggleField name="published" label={copy.published} defaultChecked={item.published} />
                <SubmitButton>{copy.save}</SubmitButton>
              </form>
            </details>

            <div className="mt-6 border-t border-forest/10 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h4 className="font-display text-xl text-forest">{copy.gallery}</h4>
                <button
                  type="button"
                  onClick={() => setImageModalFor(item.id)}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-forest/12 bg-white px-4 text-sm font-medium text-forest transition hover:bg-sage/40"
                >
                  {copy.addImage}
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {item.images.map((image) => (
                  <details key={image.id} className="rounded-2xl bg-beige/50 p-4">
                    <summary className="cursor-pointer truncate text-sm font-medium text-forest">
                      {image.url}
                    </summary>
                    <form action={upsertDestinationImage} className="mt-4 grid gap-3">
                      <input type="hidden" name="id" value={image.id} />
                      <input type="hidden" name="destinationId" value={item.id} />
                      <Field label={copy.imageUrl}>
                        <input
                          name="url"
                          defaultValue={image.url}
                          required
                          className={inputClassName}
                          dir="ltr"
                        />
                      </Field>
                      <LocalizedTextFields
                        prefix="alt"
                        label={copy.imageCaption}
                        values={localizedValue(image.alt)}
                        required
                      />
                      <Field label={copy.displayOrder}>
                        <input
                          name="sortOrder"
                          type="number"
                          defaultValue={image.sortOrder}
                          className={inputClassName}
                        />
                      </Field>
                      <SubmitButton>{copy.save}</SubmitButton>
                    </form>
                    <div className="mt-3">
                      <DeleteButton
                        action={deleteDestinationImage}
                        id={image.id}
                        label={copy.delete}
                        confirmLabel={copy.confirmDelete}
                      />
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </article>
        );
      })}

      <AdminCreateModal
        open={createOpen}
        title={copy.createDestination}
        onClose={() => setCreateOpen(false)}
      >
        <form
          className="grid gap-4"
          action={async (formData) => {
            await upsertDestination(formData);
            setCreateOpen(false);
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={copy.wilaya}>
              <input name="wilaya" required className={inputClassName} />
            </Field>
            <Field label={copy.displayOrder}>
              <input name="sortOrder" type="number" defaultValue={0} className={inputClassName} />
            </Field>
          </div>
          <Field label={copy.coverImage} hint={copy.coverImageHint}>
            <input name="coverImage" required placeholder="https://" className={inputClassName} dir="ltr" />
          </Field>
          <LocalizedTextFields prefix="name" label={copy.name} required />
          <LocalizedTextFields prefix="location" label={copy.location} required />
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
          <LocalizedListFields prefix="accommodations" label={copy.accommodationsList} />
          <ToggleField name="published" label={copy.published} defaultChecked />
          <SubmitButton>{copy.create}</SubmitButton>
        </form>
      </AdminCreateModal>

      <AdminCreateModal
        open={Boolean(imageModalFor)}
        title={copy.addImage}
        onClose={() => setImageModalFor(null)}
      >
        {imageModalFor ? (
          <form
            className="grid gap-3"
            action={async (formData) => {
              await upsertDestinationImage(formData);
              setImageModalFor(null);
            }}
          >
            <input type="hidden" name="destinationId" value={imageModalFor} />
            <Field label={copy.imageUrl}>
              <input name="url" required placeholder="https://" className={inputClassName} dir="ltr" />
            </Field>
            <LocalizedTextFields prefix="alt" label={copy.imageCaption} required />
            <Field label={copy.displayOrder}>
              <input name="sortOrder" type="number" defaultValue={0} className={inputClassName} />
            </Field>
            <SubmitButton>{copy.create}</SubmitButton>
          </form>
        ) : null}
      </AdminCreateModal>
    </div>
  );
}
