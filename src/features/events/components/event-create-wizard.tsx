"use client";

import { Star, Users } from "lucide-react";
import { useState } from "react";
import { Controller } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CustomDateTimePicker } from "@/components/ui/custom-datetime-picker";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Textarea } from "@/components/ui/textarea";
import { useNavigationGuard } from "@/hooks/use-navigation-guard";
import { cn } from "@/lib/utils";
import {
  EVENT_CREATE_WIZARD_STEPS,
  EVENT_SCOPE_OPTIONS,
} from "../constants/events.constants";
import {
  formatEventDateTime,
  useEventCategories,
  useEventTypeScope,
  useIGClusters,
} from "../hooks";
import {
  LAST_STEP,
  organiserKey,
  useEventWizard,
} from "../hooks/use-event-wizard";
import { findEventCategory } from "../lib/event-category";
import { formatScopeLabel } from "../lib/event-display";
import type { EventCreateWizardProps } from "../types";
import {
  EventMediaFields,
  FormField,
  OptionSelect,
  ScopeTargetField,
  SwitchRow,
  TagsField,
  type TargetNames,
} from "./event-form-fields";
import { EventSteps } from "./event-steps";
import { VenueSection } from "./venue-section";

/** The Create Event page: six steps, with Save draft on each. */
export function EventCreateWizard({ onClose }: EventCreateWizardProps) {
  const { data: clusterOptions, isLoading: isLoadingClusters } =
    useIGClusters();
  const { isLoading: isLoadingCategories } = useEventCategories();
  const { data: typeScopeData, isLoading: isLoadingTypes } =
    useEventTypeScope();
  const wizard = useEventWizard(clusterOptions, onClose);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [names, setNames] = useState<TargetNames>({
    campus: "",
    ig: "",
    campus_ig: "",
  });

  const { form, step, organiser, organisers, campusContext, isSubmitting } =
    wizard;
  const {
    control,
    register,
    setValue,
    watch,
    formState: { errors },
  } = form;

  useNavigationGuard(
    wizard.hasChanges,
    "Discard new event? All entered information will be lost.",
  );

  const requestClose = () => {
    if (wizard.hasChanges) setIsConfirmOpen(true);
    else onClose();
  };

  const hasNoOrganiser = !wizard.isLoadingOrganisers && organisers.length === 0;
  const scopeOptions = EVENT_SCOPE_OPTIONS.filter((item) =>
    wizard.allowedScopes.includes(item.value),
  );
  const startsAt = watch("start_datetime");

  const review: [label: string, value: string, isRequired?: boolean][] = [
    ["Title", watch("title"), true],
    ["Description", watch("description"), true],
    ["Organizer", organiser?.label ?? "", true],
    ["Scope", formatScopeLabel(watch("scope"))],
    ["Start", formatEventDateTime(startsAt), true],
    ["End", formatEventDateTime(watch("end_datetime")), true],
    ["Venue", formatScopeLabel(watch("venue_type")), true],
    ["Tags", (watch("tags") ?? []).join(", ")],
    ["Cover image", wizard.cover?.name ?? ""],
    ["Banner image", wizard.banner?.name ?? ""],
    ["Collaboration", watch("is_collaboration") ? "Yes" : "No"],
    ["Featured", watch("is_featured") ? "Yes" : "No"],
    ["Min karma", watch("min_karma")?.toString() ?? ""],
    ["Registration URL", watch("registration_url") ?? ""],
    [
      "Registration deadline",
      watch("registration_deadline")
        ? formatEventDateTime(watch("registration_deadline"))
        : "",
    ],
  ];

  return (
    <div className="w-full space-y-6">
      <div className="space-y-2">
        <BackLink
          href="/dashboard/manage-events"
          onClick={(e) => {
            e.preventDefault();
            requestClose();
          }}
        >
          Edit Events
        </BackLink>
        <PageHeader
          title={
            <>
              Create <span className="text-brand-blue">Event</span>
            </>
          }
          description={`Step ${step} of ${LAST_STEP}`}
        />
      </div>

      {hasNoOrganiser && (
        <Alert>
          <AlertTitle>You can&apos;t create events yet</AlertTitle>
          <AlertDescription>
            Contact your admin to get an organiser role (IG Lead, Campus Lead,
            Company, or Mentor).
          </AlertDescription>
        </Alert>
      )}

      <EventSteps
        label="Create event steps"
        steps={EVENT_CREATE_WIZARD_STEPS.map((label) => ({ label }))}
        current={step - 1}
        onStepClick={(index) => wizard.goToStep(index + 1)}
      />

      <div className="mx-auto max-w-4xl space-y-5 rounded-2xl border border-border bg-card p-4 sm:p-6">
        {step === 1 && (
          <>
            {wizard.templates.length > 0 && (
              <FormField
                label="Start from a template (optional)"
                hint="Fills the title, description, type and duration. You can change anything afterwards."
              >
                <OptionSelect
                  label="Start from a template"
                  value={wizard.templateId}
                  onChange={wizard.applyTemplate}
                  options={wizard.templates.map(({ id, title }) => ({
                    value: id,
                    label: title,
                  }))}
                  placeholder="Choose a saved template"
                />
              </FormField>
            )}

            <FormField
              label="Title"
              htmlFor="event_title"
              isRequired
              error={errors.title?.message}
            >
              <Input id="event_title" {...register("title")} />
            </FormField>

            <div className="grid gap-5 md:grid-cols-2">
              <FormField
                label="Event Type"
                isRequired
                error={errors.event_type?.message}
              >
                <OptionSelect
                  label="Event Type"
                  value={watch("event_type")}
                  isLoading={isLoadingCategories || isLoadingTypes}
                  options={typeScopeData?.event_type ?? []}
                  placeholder="Select event type"
                  onChange={(value) => {
                    setValue("event_type", value, { shouldDirty: true });
                    const category = findEventCategory(
                      wizard.categoryOptions,
                      value,
                    );
                    if (category) {
                      setValue("category", category.id, { shouldDirty: true });
                    }
                  }}
                />
              </FormField>

              <FormField
                label="Event Cluster / Category"
                isRequired
                error={errors.event_scope?.message}
              >
                <OptionSelect
                  label="Event Cluster / Category"
                  value={watch("event_scope")}
                  isLoading={isLoadingClusters}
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

              <FormField
                label="Organiser"
                isRequired
                error={wizard.organiserError}
              >
                <OptionSelect
                  label="Organiser"
                  value={wizard.organiserId}
                  isLoading={wizard.isLoadingOrganisers}
                  disabled={organisers.length <= 1}
                  options={organisers.map((item) => ({
                    value: organiserKey(item),
                    label: item.label,
                  }))}
                  placeholder="Select organiser"
                  onChange={wizard.chooseOrganiser}
                />
              </FormField>

              <FormField label="Scope" isRequired error={errors.scope?.message}>
                <OptionSelect
                  label="Scope"
                  value={scopeOptions.length > 0 ? watch("scope") : ""}
                  disabled={scopeOptions.length <= 1}
                  options={scopeOptions}
                  placeholder="Select scope"
                  onChange={(value) =>
                    setValue("scope", value as "global", { shouldDirty: true })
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
              lockedTo={
                wizard.isTargetLocked && organiser
                  ? organiser.type === "campus_ig" && campusContext
                    ? `${organiser.label} · ${campusContext.title}`
                    : organiser.label
                  : null
              }
              campusId={campusContext?.id}
              campusContextLabel={campusContext?.title}
            />

            <TagsField
              tags={watch("tags") ?? []}
              onChange={(tags) => setValue("tags", tags, { shouldDirty: true })}
            />

            <FormField
              label="Description"
              htmlFor="event_description"
              isRequired
              error={errors.description?.message}
            >
              <Textarea
                id="event_description"
                rows={5}
                maxLength={5000}
                {...register("description")}
              />
            </FormField>
          </>
        )}

        {step === 2 && (
          <div className="grid gap-5 md:grid-cols-2">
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
        )}

        {step === 3 && (
          <VenueSection
            control={control}
            watch={watch}
            errors={errors}
            isMapRequired
          />
        )}

        {step === 4 && (
          <>
            <EventMediaFields
              cover={wizard.cover}
              onCoverChange={wizard.setCover}
              banner={wizard.banner}
              onBannerChange={wizard.setBanner}
            />
            <p className="text-sm text-muted-foreground">
              You can add or change images at any time after creating the event.
            </p>
          </>
        )}

        {step === 5 && (
          <>
            <FormField
              label="Registration URL (optional)"
              htmlFor="event_registration_url"
              error={errors.registration_url?.message}
              hint="Include https:// at the start, or the link will not open."
            >
              <Input
                id="event_registration_url"
                placeholder="https://example.com/register"
                {...register("registration_url")}
              />
            </FormField>
            <div className="grid gap-5 md:grid-cols-2">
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
                htmlFor="event_min_karma"
                error={errors.min_karma?.message}
              >
                <Controller
                  control={control}
                  name="min_karma"
                  render={({ field }) => (
                    <Input
                      id="event_min_karma"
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
            <div className="divide-y divide-border rounded-2xl border border-border">
              <SwitchRow
                icon={Users}
                title="Enable collaboration"
                description="Others can ask to co-host"
                checked={Boolean(watch("is_collaboration"))}
                onCheckedChange={(checked) =>
                  setValue("is_collaboration", checked, { shouldDirty: true })
                }
              />
              <SwitchRow
                icon={Star}
                title="Featured event"
                description="Shown in the featured carousel"
                checked={Boolean(watch("is_featured"))}
                onCheckedChange={(checked) =>
                  setValue("is_featured", checked, { shouldDirty: true })
                }
              />
            </div>
          </>
        )}

        {step === LAST_STEP && (
          <>
            <h2 className="text-lg font-bold text-foreground">
              Review your event
            </h2>
            <dl className="divide-y divide-border">
              {review.map(([label, value, isRequired]) => (
                <div
                  key={label}
                  className="grid gap-1 py-3 text-sm sm:grid-cols-[180px_minmax(0,1fr)]"
                >
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd
                    className={cn(
                      "line-clamp-4 whitespace-pre-wrap wrap-anywhere",
                      value
                        ? "font-medium text-foreground"
                        : isRequired
                          ? "text-destructive"
                          : "text-muted-foreground",
                    )}
                  >
                    {value || "Not set"}
                  </dd>
                </div>
              ))}
            </dl>
          </>
        )}

        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          <Button type="button" variant="outline" onClick={requestClose}>
            Cancel
          </Button>
          {step > 1 && (
            <Button
              type="button"
              variant="outline"
              onClick={() => wizard.goToStep(step - 1)}
            >
              Back
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => wizard.save("draft")}
          >
            Save draft
          </Button>
          {step < LAST_STEP ? (
            <Button type="button" onClick={() => wizard.goToStep(step + 1)}>
              Next
            </Button>
          ) : (
            <Button
              type="button"
              disabled={isSubmitting}
              onClick={() => wizard.save("publish")}
            >
              {wizard.canPublishDirectly ? "Publish" : "Send for approval"}
            </Button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        variant="destructive"
        title="Discard new event?"
        description="All entered information will be lost."
        cancelLabel="Keep editing"
        confirmLabel="Discard"
        onConfirm={onClose}
      />
    </div>
  );
}
