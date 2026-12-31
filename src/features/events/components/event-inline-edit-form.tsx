"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Star, Users } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Controller, type Resolver, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CustomDateTimePicker } from "@/components/ui/custom-datetime-picker";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  EVENT_FORM_DEFAULT_VALUES,
  EVENT_SCOPE_OPTIONS,
} from "../constants/events.constants";
import {
  buildChangedPatchPayload,
  buildEventPatchPayload,
  toDatetimeLocal,
  toEventFormData,
  useEventCategories,
  useEventTypeScope,
  useIGClusters,
  usePatchEvent,
} from "../hooks";
import { findEventCategory } from "../lib/event-category";
import { getOrganizerName } from "../lib/event-display";
import { type CreateEventSchema, updateEventSchema } from "../schemas";
import type { EventInlineEditFormProps, EventWriteBody } from "../types";
import {
  EventMediaFields,
  FormField,
  OptionSelect,
  ScopeTargetField,
  SwitchRow,
  TagsField,
  type TargetNames,
} from "./event-form-fields";
import { VenueSection } from "./venue-section";

function FormCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle className="text-base">
          <h2>{title}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  );
}

const SCOPES = EVENT_SCOPE_OPTIONS.map(({ value }) => value as string);

export function EventInlineEditForm({
  event,
  onSave,
  onDiscard,
  onDirtyChange,
  featureSwitch,
  renderAside,
}: EventInlineEditFormProps) {
  const patchEvent = usePatchEvent(event.id);
  const [cover, setCover] = useState<File | null>(null);
  const [banner, setBanner] = useState<File | null>(null);
  const [names, setNames] = useState<TargetNames>({
    campus: "",
    ig: "",
    campus_ig: "",
  });

  const { data: clusterOptions, isLoading: isLoadingClusters } =
    useIGClusters();
  const { data: categoryOptions, isLoading: isLoadingCategories } =
    useEventCategories();
  const { data: typeScopeData, isLoading: isLoadingTypes } =
    useEventTypeScope();
  const typeOptions = typeScopeData?.event_type ?? [];

  const {
    control,
    register,
    reset,
    resetField,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors, dirtyFields },
  } = useForm<CreateEventSchema>({
    resolver: zodResolver(updateEventSchema) as Resolver<CreateEventSchema>,
    defaultValues: EVENT_FORM_DEFAULT_VALUES,
  });

  const changeCount =
    Object.keys(dirtyFields).length + (cover ? 1 : 0) + (banner ? 1 : 0);
  const hasChanges = changeCount > 0;
  const hasChangesRef = useRef(false);

  useEffect(() => {
    hasChangesRef.current = hasChanges;
    onDirtyChange(hasChanges);
  }, [hasChanges, onDirtyChange]);

  useEffect(() => {
    // The event is fetched again after things like adding a co-owner. That
    // must not wipe what someone is typing.
    if (hasChangesRef.current) return;

    // category_id/event_scope/event_type come straight off the API response.
    // No inference/fuzzy-matching fallback.
    const cluster = event.event_scope?.toLowerCase() ?? "";
    reset({
      ...EVENT_FORM_DEFAULT_VALUES,
      title: event.title ?? "",
      description: event.description ?? "",
      scope: (SCOPES.includes(event.scope)
        ? event.scope
        : "global") as CreateEventSchema["scope"],
      category:
        categoryOptions?.find(({ id }) => id === event.category_id)?.id ?? "",
      event_type: event.event_type ?? "",
      event_scope: clusterOptions?.some(
        ({ value }) => value.toLowerCase() === cluster,
      )
        ? cluster
        : "",
      start_datetime: toDatetimeLocal(event.start_datetime),
      end_datetime: toDatetimeLocal(event.end_datetime),
      venue_type: event.venue?.type ?? "online",
      address: event.venue?.address ?? "",
      city: event.venue?.city ?? "",
      maps_url: event.venue?.maps_url ?? "",
      online_link: event.venue?.online_link ?? "",
      platform: event.venue?.platform ?? "",
      cover_image: event.cover_image ?? "",
      banner_image: event.banner_image ?? "",
      registration_url: event.registration_url ?? "",
      registration_deadline:
        toDatetimeLocal(event.registration_deadline ?? "") || "",
      min_karma: event.min_karma ?? null,
      target_campus_id: event.scope_org?.id ?? null,
      target_ig_id: event.scope_ig?.id ?? null,
      target_campus_ig_id: event.scope_ci_id ?? null,
      tags: event.tags
        ? Array.isArray(event.tags)
          ? event.tags
          : Object.keys(event.tags)
        : [],
      is_collaboration: event.is_collaboration ?? false,
      is_featured: event.is_featured ?? false,
    });
    setNames({
      campus: event.scope_org?.title ?? event.target_campus?.name ?? "",
      ig: event.scope_ig?.name ?? event.target_ig?.name ?? "",
      campus_ig: event.target_campus_ig?.name ?? "",
    });
  }, [event, reset, categoryOptions, clusterOptions]);

  // Admins feature an event straight away, outside this form. Follow it, or
  // the next save would undo it.
  const isAdminFeatured = featureSwitch ? event.is_featured : undefined;
  useEffect(() => {
    if (isAdminFeatured === undefined) return;
    resetField("is_featured", { defaultValue: isAdminFeatured });
  }, [isAdminFeatured, resetField]);

  const startsAt = watch("start_datetime");

  const handleValidSubmit = async (values: CreateEventSchema) => {
    let hasRequiredError = false;
    const fail = (field: keyof CreateEventSchema, message: string) => {
      setError(field, { type: "manual", message });
      hasRequiredError = true;
    };

    if (!values.title?.trim()) fail("title", "Title is required");
    if (!values.description?.trim()) {
      fail("description", "Description is required");
    }
    if (!values.event_scope) fail("event_scope", "Please select a cluster");
    // event_type is the required field; category is a nullable FK the API
    // declares optional, and its lookup table has no event rows.
    if (!values.event_type) fail("event_type", "Please select an event type");
    if (!values.start_datetime) {
      fail("start_datetime", "Start datetime is required");
    }
    if (!values.end_datetime) fail("end_datetime", "End datetime is required");
    if (!values.venue_type) fail("venue_type", "Venue type is required");

    if (
      values.start_datetime &&
      values.end_datetime &&
      new Date(values.end_datetime).getTime() <=
        new Date(values.start_datetime).getTime()
    ) {
      fail("end_datetime", "End datetime must be after start datetime");
    }

    if (hasRequiredError) return;

    const { start, end, patchPayload } = buildEventPatchPayload(values);
    if (!start) fail("start_datetime", "Invalid date format");
    if (!end) fail("end_datetime", "Invalid date format");
    if (!start || !end) return;

    const changedPayload = buildChangedPatchPayload(patchPayload, event);
    if (Object.keys(changedPayload).length === 0 && !cover && !banner) {
      toast.info("No changes to save");
      return;
    }

    const formData = toEventFormData(
      changedPayload as Record<string, unknown>,
      cover,
      banner,
    );
    try {
      await patchEvent.mutateAsync(formData as unknown as EventWriteBody);
    } catch {
      // usePatchEvent has already shown the error. Keep the changes.
      return;
    }
    onSave();
  };

  if (isLoadingClusters || isLoadingCategories || isLoadingTypes) {
    return (
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Skeleton className="h-128 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  const settings = (
    <Card className="gap-3 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle className="text-base">
          <h2>Settings</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="divide-y divide-border rounded-2xl border border-border">
          {featureSwitch ?? (
            <SwitchRow
              icon={Star}
              title="Featured event"
              description="Shown in the events banner"
              checked={Boolean(watch("is_featured"))}
              onCheckedChange={(checked) =>
                setValue("is_featured", checked, { shouldDirty: true })
              }
            />
          )}
          <SwitchRow
            icon={Users}
            title="Allow collaboration"
            description="Others can ask to co-host"
            checked={Boolean(watch("is_collaboration"))}
            onCheckedChange={(checked) =>
              setValue("is_collaboration", checked, { shouldDirty: true })
            }
          />
        </div>
      </CardContent>
    </Card>
  );

  return (
    <form
      id={`event-inline-edit-form-${event.id}`}
      className="space-y-5"
      onSubmit={handleSubmit(handleValidSubmit)}
    >
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <FormCard title="Basic Info">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                label="Title"
                htmlFor="inline_title"
                isRequired
                error={errors.title?.message}
              >
                <Input id="inline_title" {...register("title")} />
              </FormField>
              <FormField
                label="Event Type"
                isRequired
                error={errors.event_type?.message ?? errors.category?.message}
              >
                <OptionSelect
                  label="Event Type"
                  value={
                    typeOptions.some(
                      ({ value }) => value === watch("event_type"),
                    )
                      ? watch("event_type")
                      : "others"
                  }
                  options={typeOptions}
                  placeholder="Select event type"
                  onChange={(value) => {
                    const category = findEventCategory(categoryOptions, value);
                    if (category) {
                      setValue("category", category.id, {
                        shouldValidate: true,
                      });
                    } else {
                      clearErrors("category");
                    }
                    setValue("event_type", value, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }}
                />
              </FormField>
              <FormField
                label="Start datetime"
                isRequired
                error={errors.start_datetime?.message}
              >
                <Controller
                  control={control}
                  name="start_datetime"
                  render={({ field }) => (
                    <CustomDateTimePicker
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </FormField>
              <FormField
                label="End datetime"
                isRequired
                error={errors.end_datetime?.message}
              >
                <Controller
                  control={control}
                  name="end_datetime"
                  render={({ field }) => (
                    <CustomDateTimePicker
                      value={field.value}
                      onChange={field.onChange}
                      minDate={startsAt ? new Date(startsAt) : undefined}
                    />
                  )}
                />
              </FormField>
            </div>

            <VenueSection control={control} watch={watch} errors={errors} />

            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Registration deadline">
                <Controller
                  control={control}
                  name="registration_deadline"
                  render={({ field }) => (
                    <CustomDateTimePicker
                      value={field.value ?? undefined}
                      onChange={field.onChange}
                      clearable
                      aria-label="Registration deadline"
                    />
                  )}
                />
              </FormField>
              <FormField
                label="Minimum karma"
                htmlFor="inline_min_karma"
                error={errors.min_karma?.message}
              >
                <Controller
                  control={control}
                  name="min_karma"
                  render={({ field }) => (
                    <Input
                      id="inline_min_karma"
                      type="number"
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value === "" ? null : Number(e.target.value),
                        )
                      }
                    />
                  )}
                />
              </FormField>
            </div>

            <FormField
              label="Description"
              htmlFor="inline_description"
              isRequired
              error={errors.description?.message}
            >
              <Textarea
                id="inline_description"
                rows={5}
                maxLength={5000}
                {...register("description")}
              />
            </FormField>
          </FormCard>

          <FormCard title="Media">
            <EventMediaFields
              cover={cover}
              onCoverChange={setCover}
              coverUrl={event.cover_image}
              banner={banner}
              onBannerChange={setBanner}
              bannerUrl={event.banner_image}
            />
          </FormCard>
        </div>

        <aside className="min-w-0 space-y-5">
          {renderAside ? renderAside(settings) : settings}
        </aside>
      </div>

      <FormCard title="Type & Scope">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            label="Event Cluster / Category"
            isRequired
            error={errors.event_scope?.message}
          >
            <OptionSelect
              label="Event Cluster / Category"
              value={watch("event_scope")}
              options={(clusterOptions ?? []).filter(
                ({ value }) => value !== "all",
              )}
              placeholder="Select cluster"
              onChange={(value) =>
                setValue("event_scope", value, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />
          </FormField>
          <FormField label="Scope" error={errors.scope?.message}>
            <OptionSelect
              label="Scope"
              value={watch("scope")}
              options={EVENT_SCOPE_OPTIONS}
              placeholder="Select scope"
              onChange={(value) =>
                setValue("scope", value as CreateEventSchema["scope"], {
                  shouldDirty: true,
                })
              }
            />
          </FormField>
        </div>

        <ScopeTargetField
          watch={watch}
          setValue={setValue}
          errors={errors}
          names={names}
          onNameChange={(scope, name) =>
            setNames((current) => ({ ...current, [scope]: name }))
          }
          campusId={event.scope_org?.id}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            label="Registration URL"
            htmlFor="inline_registration_url"
            error={errors.registration_url?.message}
            hint="Include https:// at the start, or the link will not open."
          >
            <Input
              id="inline_registration_url"
              placeholder="https://example.com/register"
              {...register("registration_url")}
            />
          </FormField>
          <TagsField
            tags={watch("tags") ?? []}
            onChange={(tags) => setValue("tags", tags, { shouldDirty: true })}
            hyphenate
          />
        </div>

        <p className="text-sm text-muted-foreground">
          <strong className="text-foreground">Organizer</strong>{" "}
          {getOrganizerName(event.organizer)} ·{" "}
          <strong className="text-foreground">User limit</strong>{" "}
          {event.user_limit ? event.user_limit.toLocaleString() : "Unlimited"}
        </p>
      </FormCard>

      {hasChanges && (
        <div
          role="status"
          className="sticky bottom-3 z-30 rounded-2xl bg-card shadow-lg"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-blue/10 p-3 sm:px-4">
            <p className="text-sm font-semibold text-brand-blue">
              You have {changeCount} unsaved{" "}
              {changeCount === 1 ? "change" : "changes"}
            </p>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={onDiscard}>
                Discard
              </Button>
              <Button type="submit" disabled={patchEvent.isPending}>
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
