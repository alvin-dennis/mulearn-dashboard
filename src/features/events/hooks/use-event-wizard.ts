"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { type Resolver, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useEventTemplates } from "@/features/company-jobs/hooks/use-company-templates";
import { getApiResponseError } from "@/hooks/use-get-error";
import { usePermissions } from "@/hooks/use-permissions";
import { eventsApi } from "../api";
import { EVENT_FORM_DEFAULT_VALUES } from "../constants/events.constants";
import { applyEventTemplate } from "../lib/apply-event-template";
import { compressImageForUpload } from "../lib/compress-image";
import { getAllowedScopes } from "../lib/events.policy";
import { type CreateEventSchema, createEventSchema } from "../schemas";
import type { EventScope, SelectedOrganiser } from "../types";
import {
  toEventFormData,
  toISOWithOffset,
  useCreateEvent,
  useEventCategories,
  useOrganizerOptions,
} from ".";

const MAX_WIZARD_UPLOAD_BYTES = 900 * 1024;
const MAX_SINGLE_IMAGE_BYTES = 450 * 1024;
export const LAST_STEP = 6;

/** What actually happened, per the status the publish endpoint returned.
 *  An event whose dates have passed is recorded rather than published, and
 *  one that needs a reviewer is submitted rather than live. */
function describePublishOutcome(status: string | undefined): string {
  switch (status) {
    case "completed":
      return "Past event recorded";
    case "ongoing":
      return "Event published. It's happening now";
    case "pending_campus_approval":
      return "Event sent to your campus lead for approval";
    case "pending_mentor_approval":
      return "Event sent to your mentor for approval";
    case "pending_approval":
      return "Event submitted for approval";
    default:
      return "Event published";
  }
}

const toLocalInput = (date: Date) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);

export const organiserKey = ({ type, id }: SelectedOrganiser) =>
  `${type}:${id}`;

/** Everything behind the Create Event page except how it looks. */
export function useEventWizard(
  clusterOptions: { label: string; value: string }[] | undefined,
  onClose: () => void,
) {
  const createEvent = useCreateEvent();
  const organizerOptionsQuery = useOrganizerOptions();
  const { can } = usePermissions();
  const { data: categoryOptions } = useEventCategories();

  const [step, setStep] = useState(1);
  const [cover, setCover] = useState<File | null>(null);
  const [banner, setBanner] = useState<File | null>(null);
  const [organiserId, setOrganiserId] = useState("");
  const [organiserError, setOrganiserError] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<CreateEventSchema>({
    resolver: zodResolver(createEventSchema) as Resolver<CreateEventSchema>,
    defaultValues: EVENT_FORM_DEFAULT_VALUES,
  });
  const { setValue, watch, trigger, setError, clearErrors } = form;

  useEffect(() => {
    const start = new Date(Date.now() + 15 * 60 * 1000);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    setValue("start_datetime", toLocalInput(start));
    setValue("end_datetime", toLocalInput(end));
  }, [setValue]);

  // Start on the first available cluster.
  useEffect(() => {
    if (!watch("event_scope") && clusterOptions && clusterOptions.length > 1) {
      setValue("event_scope", clusterOptions[1].value, { shouldDirty: false });
    }
  }, [clusterOptions, watch, setValue]);

  // Default to "others", mirroring Event.event_type's server-side default.
  // This must not depend on categoryOptions — that table is empty, which used
  // to leave event_type unset and the form permanently invalid.
  useEffect(() => {
    if (!watch("event_type")) {
      setValue("event_type", "others", { shouldDirty: false });
    }
  }, [watch, setValue]);

  // Opportunistically mirror the choice onto the legacy category FK, for as
  // long as those rows exist. Absence is fine: the API allows a null category.
  useEffect(() => {
    const eventType = watch("event_type");
    if (!eventType || watch("category") || !categoryOptions?.length) return;

    const matching = categoryOptions.find((c) => {
      if (typeof c.name !== "string") return false;
      return c.name.trim().toLowerCase().replace(/\s+/g, "_") === eventType;
    });
    if (matching) setValue("category", matching.id, { shouldDirty: false });
  }, [categoryOptions, watch, setValue]);

  const organisers = useMemo<SelectedOrganiser[]>(() => {
    const data = organizerOptionsQuery.data;
    if (!data) return [];

    const list: SelectedOrganiser[] = [];
    for (const ig of data.can_create_as_ig ?? []) {
      list.push({ label: ig.name, type: "global_ig", id: ig.id });
    }
    for (const campusIg of data.can_create_as_campus_ig ?? []) {
      list.push({ label: campusIg.name, type: "campus_ig", id: campusIg.id });
    }
    for (const campus of data.can_create_as_campus ?? []) {
      list.push({
        label: campus.name ?? campus.title ?? "Campus",
        type: "campus",
        id: campus.id,
      });
    }
    for (const company of data.can_create_as_company ?? []) {
      list.push({
        label: company.name ?? company.title ?? "Company",
        type: "company",
        id: company.id,
      });
    }
    if (data.can_create_as_admin && can("events:create_as_admin")) {
      list.push({ label: "Admin", type: "admin", id: "" });
    }

    const context = data.campus_context;
    if (
      context &&
      can("events:create_as_enabler") &&
      !list.some(({ type, id }) => type === "campus" && id === context.id)
    ) {
      list.push({
        label: context.title ?? "Campus",
        type: "campus",
        id: context.id,
      });
    }
    return list;
  }, [organizerOptionsQuery.data, can]);

  // Company organisers can start from one of their saved event templates.
  const canUseTemplates = organisers.some((o) => o.type === "company");
  const { data: templates = [] } = useEventTemplates(canUseTemplates);
  const applyTemplate = (id: string) => {
    setTemplateId(id);
    const template = templates.find((t) => t.id === id);
    if (!template) return;
    const values = applyEventTemplate(template, new Date());
    for (const [field, value] of Object.entries(values)) {
      setValue(field as keyof CreateEventSchema, value as never, {
        shouldDirty: true,
        shouldValidate: false,
      });
    }
    toast.success(`Started from "${template.title}". Review and adjust.`);
  };

  const organiser = organisers.find(
    (item) => organiserKey(item) === organiserId,
  );
  const allowedScopes = useMemo(
    () => (organiser ? getAllowedScopes(organiser.type) : []),
    [organiser],
  );

  const chooseOrganiser = (id: string) => {
    setOrganiserId(id);
    setOrganiserError("");
  };

  useEffect(() => {
    if (organisers.length !== 1) return;
    setOrganiserId(organiserKey(organisers[0]));
    setOrganiserError("");
  }, [organisers]);

  const scope = watch("scope");

  // When the organiser IS the targeted entity, lock the target to it — an
  // organiser must not aim a scoped event at somebody else's campus/IG.
  const isTargetLocked =
    (organiser?.type === "campus" && scope === "campus") ||
    (organiser?.type === "global_ig" && scope === "ig") ||
    (organiser?.type === "campus_ig" && scope === "campus_ig");
  useEffect(() => {
    if (!organiser || !isTargetLocked) return;
    const field =
      scope === "campus"
        ? "target_campus_id"
        : scope === "ig"
          ? "target_ig_id"
          : "target_campus_ig_id";
    setValue(field, organiser.id, { shouldValidate: true });
  }, [organiser, scope, isTargetLocked, setValue]);

  const venueType = watch("venue_type");
  useEffect(() => {
    if (venueType === "online") setValue("maps_url", "");
  }, [venueType, setValue]);

  // Keep the selected scope valid when the organiser (and thus allowed scopes) changes.
  useEffect(() => {
    if (allowedScopes.length === 0) return;
    if (!allowedScopes.includes(scope as EventScope)) {
      setValue("scope", allowedScopes[0] as CreateEventSchema["scope"], {
        shouldValidate: false,
      });
    }
  }, [allowedScopes, scope, setValue]);

  /** Marks each empty field and says whether any was. */
  const requireFields = (
    fields: Partial<Record<keyof CreateEventSchema, string>>,
  ): boolean => {
    let hasError = false;
    for (const [name, message] of Object.entries(fields)) {
      const field = name as keyof CreateEventSchema;
      if (watch(field)) continue;
      setError(field, { type: "manual", message });
      hasError = true;
    }
    return hasError;
  };

  const validateStep = async (index: number): Promise<boolean> => {
    if (index === 1) {
      const fields: Array<keyof CreateEventSchema> = [
        "title",
        "description",
        "event_scope",
        "event_type",
        "scope",
      ];
      if (scope === "campus") fields.push("target_campus_id");
      if (scope === "ig") fields.push("target_ig_id");
      if (scope === "campus_ig") fields.push("target_campus_ig_id");
      const isValid = await trigger(fields);
      if (!organiser) {
        setOrganiserError("Select an organiser before proceeding");
        return false;
      }
      return isValid;
    }

    if (index === 2) {
      clearErrors(["start_datetime", "end_datetime"]);
      const isMissing = requireFields({
        start_datetime: "Start datetime is required",
        end_datetime: "End datetime is required",
      });
      if (isMissing) return false;
      const start = new Date(watch("start_datetime")).getTime();
      const end = new Date(watch("end_datetime")).getTime();
      if (end <= start) {
        setError("end_datetime", {
          type: "manual",
          message: "End datetime must be after start datetime",
        });
        return false;
      }
      return trigger(["start_datetime", "end_datetime"]);
    }

    if (index === 3) {
      const place = {
        address: "Address is required for physical venues",
        city: "City is required for physical venues",
        maps_url: `Maps URL is required for ${venueType} venues`,
      };
      const online = {
        online_link: "Online link is required for online venues",
        platform: "Platform is required for online venues",
      };
      const required = {
        ...(venueType !== "online" && place),
        ...(venueType !== "physical" && online),
      };
      clearErrors(["address", "city", "maps_url", "online_link", "platform"]);
      if (requireFields(required)) return false;
      return trigger([
        "venue_type",
        ...(Object.keys(required) as Array<keyof CreateEventSchema>),
      ]);
    }

    // A link without a scheme would be saved as a dead relative link.
    if (index === 5) return trigger(["registration_url"]);

    return true;
  };

  /** Goes back freely, but forward only past steps that are filled in. */
  const goToStep = async (target: number): Promise<boolean> => {
    for (let index = step; index < target; index++) {
      if (!(await validateStep(index))) {
        setStep(index);
        return false;
      }
    }
    setStep(target);
    return true;
  };

  const submit = async (action: "draft" | "publish") => {
    if (!organiser) {
      setOrganiserError("Select an organiser before saving");
      return;
    }

    const values = watch();
    const start = toISOWithOffset(values.start_datetime);
    const end = toISOWithOffset(values.end_datetime);
    const deadline = values.registration_deadline
      ? toISOWithOffset(values.registration_deadline as unknown as string)
      : null;

    if (!start || !end) {
      toast.error("Please provide valid start and end date/time");
      return;
    }

    const payload = {
      title: values.title,
      description: values.description,
      start_datetime: start,
      end_datetime: end,
      registration_url: values.registration_url,
      registration_deadline: deadline,
      min_karma: values.min_karma,
      venue_type: values.venue_type,
      venue_address: values.address,
      venue_city: values.city,
      venue_maps_url: values.maps_url,
      venue_online_link: values.online_link,
      venue_platform: values.platform,
      event_scope: values.event_scope,
      scope: values.scope,
      scope_org: values.scope === "campus" ? values.target_campus_id : null,
      scope_ig: values.scope === "ig" ? values.target_ig_id : null,
      scope_ci_id:
        values.scope === "campus_ig" ? values.target_campus_ig_id : null,
      organiser_type: organiser.type,
      organiser_ig: organiser.type === "global_ig" ? organiser.id : null,
      organiser_org:
        organiser.type === "campus" || organiser.type === "company"
          ? organiser.id
          : null,
      organiser_ci_id: organiser.type === "campus_ig" ? organiser.id : null,
      is_collaboration: values.is_collaboration,
      is_featured: values.is_featured,
      tags: values.tags && values.tags.length > 0 ? values.tags : null,
      category: values.category || null,
      event_type: values.event_type || null,
    };

    const smallCover = cover
      ? await compressImageForUpload(cover, MAX_SINGLE_IMAGE_BYTES)
      : null;
    const smallBanner = banner
      ? await compressImageForUpload(banner, MAX_SINGLE_IMAGE_BYTES)
      : null;

    const uploadBytes = (smallCover?.size ?? 0) + (smallBanner?.size ?? 0);
    if (uploadBytes > MAX_WIZARD_UPLOAD_BYTES) {
      const toMB = (bytes: number) => (bytes / (1024 * 1024)).toFixed(2);
      toast.error(
        `Total image upload is ${toMB(uploadBytes)}MB. Please keep cover + banner under ${toMB(MAX_WIZARD_UPLOAD_BYTES)}MB.`,
      );
      return;
    }

    let createdEventId: string | null = null;
    try {
      const requestBody =
        smallCover || smallBanner
          ? toEventFormData(payload, smallCover, smallBanner)
          : payload;

      const created = await createEvent.mutateAsync(requestBody as never);
      createdEventId = created.id;

      let publishedStatus: string | undefined;
      if (action === "publish") {
        const published = await eventsApi.publish(created.id);
        publishedStatus = published?.status;
      }

      toast.success(
        action === "draft"
          ? "Event saved as draft"
          : describePublishOutcome(publishedStatus),
      );
      onClose();
    } catch (err) {
      if (createdEventId) {
        const message = getApiResponseError(err, {
          fallback: "Failed to publish event",
        });
        toast.error(`Event saved as draft, but failed to publish: ${message}`);
        onClose();
      } else {
        toast.error(
          getApiResponseError(err, {
            fallback:
              action === "publish"
                ? "Failed to publish event"
                : "Failed to create event",
          }),
        );
      }
    }
  };

  /** Checks every step first, and opens the first one with a problem. */
  const save = async (action: "draft" | "publish") => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      for (let index = 1; index < LAST_STEP; index++) {
        if (await validateStep(index)) continue;
        setStep(index);
        toast.error("Fill in the marked fields to save this event");
        return;
      }
      await submit(action);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    form,
    step,
    goToStep,
    save,
    isSubmitting,
    hasChanges: form.formState.isDirty || !!cover || !!banner,
    canPublishDirectly: can("events:create_as_admin"),
    cover,
    setCover,
    banner,
    setBanner,
    categoryOptions,
    templates,
    templateId,
    applyTemplate,
    organisers,
    isLoadingOrganisers: organizerOptionsQuery.isLoading,
    organiser,
    organiserId,
    organiserError,
    chooseOrganiser,
    allowedScopes,
    isTargetLocked,
    campusContext: organizerOptionsQuery.data?.campus_context ?? null,
  };
}
