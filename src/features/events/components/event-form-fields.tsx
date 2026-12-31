"use client";

import { type LucideIcon, Plus, X } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import type {
  FieldErrors,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ImageUpload } from "@/components/ui/image-upload";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  EVENT_BANNER_IMAGE_ASPECT,
  EVENT_BANNER_IMAGE_MAX_DIMENSION,
  EVENT_BANNER_IMAGE_MOBILE_PREVIEW_ASPECT,
  EVENT_COVER_IMAGE_ASPECT,
  EVENT_COVER_IMAGE_MAX_DIMENSION,
} from "../constants/events.constants";
import type { CreateEventSchema } from "../schemas";
import { EventSearch } from "./event-search";

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  isRequired?: boolean;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}

/** A label, its control, and the error or hint below. */
export function FormField({
  label,
  htmlFor,
  isRequired,
  error,
  hint,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("min-w-0 space-y-2", className)}>
      <Label htmlFor={htmlFor} className="gap-1">
        {label}
        {isRequired && (
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        )}
      </Label>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

interface OptionSelectProps {
  label: string;
  value: string | null | undefined;
  onChange: (value: string) => void;
  options: readonly { label: string; value: string }[];
  placeholder: string;
  isLoading?: boolean;
  disabled?: boolean;
}

export function OptionSelect({
  label,
  value,
  onChange,
  options,
  placeholder,
  isLoading,
  disabled,
}: OptionSelectProps) {
  if (isLoading) return <Skeleton className="h-10 w-full rounded-md" />;

  return (
    <Select
      value={value ?? ""}
      // Radix reports "" when the chosen option leaves the list.
      onValueChange={(next) => next && onChange(next)}
      disabled={disabled}
    >
      <SelectTrigger className="w-full" aria-label={label}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      {/* Short enough to fit below the field; a long list scrolls. */}
      <SelectContent className="max-h-[min(16rem,var(--radix-select-content-available-height))]">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

interface SwitchRowProps {
  icon: LucideIcon;
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function SwitchRow({
  icon: Icon,
  title,
  description,
  checked,
  onCheckedChange,
  disabled,
}: SwitchRowProps) {
  const id = useId();
  return (
    <div className="flex items-center gap-3 p-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <Label htmlFor={id} className="font-semibold">
          {title}
        </Label>
        <p id={`${id}-text`} className="mt-1 text-xs text-muted-foreground">
          {description}
        </p>
      </div>
      <Switch
        id={id}
        aria-describedby={`${id}-text`}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
      />
    </div>
  );
}

interface TagsFieldProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  /** Turns "open source" into "open-source". */
  hyphenate?: boolean;
}

export function TagsField({ tags, onChange, hyphenate }: TagsFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState("");

  const addTag = () => {
    const text = draft.trim().replace(/,$/, "").toLowerCase();
    const tag = hyphenate ? text.replace(/\s+/g, "-") : text;
    if (tag && !tags.includes(tag)) onChange([...tags, tag]);
    setDraft("");
  };

  return (
    <FormField label="Tags" htmlFor={id}>
      <div className="flex gap-2">
        <Input
          id={id}
          value={draft}
          maxLength={30}
          placeholder="Add a tag"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              addTag();
            }
          }}
        />
        <Button type="button" variant="outline" onClick={addTag}>
          <Plus className="size-4" aria-hidden="true" /> Add
        </Button>
      </div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="gap-1 pr-1">
              {tag}
              <button
                type="button"
                aria-label={`Remove tag ${tag}`}
                className="flex size-5 cursor-pointer items-center justify-center rounded-full outline-none hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => onChange(tags.filter((item) => item !== tag))}
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </FormField>
  );
}

interface EventMediaFieldsProps {
  cover: File | null;
  onCoverChange: (file: File | null) => void;
  coverUrl?: string | null;
  banner: File | null;
  onBannerChange: (file: File | null) => void;
  bannerUrl?: string | null;
}

export function EventMediaFields({
  cover,
  onCoverChange,
  coverUrl,
  banner,
  onBannerChange,
  bannerUrl,
}: EventMediaFieldsProps) {
  return (
    <div className="space-y-3">
      <ImageUpload
        title="Cover image"
        hint="1080 × 1350 (4:5), the size of an Instagram post"
        value={cover}
        onChange={onCoverChange}
        currentUrl={coverUrl}
        aspectRatio={EVENT_COVER_IMAGE_ASPECT}
        outputMaxDimension={EVENT_COVER_IMAGE_MAX_DIMENSION}
      />
      <ImageUpload
        title="Banner image"
        hint="1584 × 396 (4:1), the size of a LinkedIn banner"
        value={banner}
        onChange={onBannerChange}
        currentUrl={bannerUrl}
        aspectRatio={EVENT_BANNER_IMAGE_ASPECT}
        outputMaxDimension={EVENT_BANNER_IMAGE_MAX_DIMENSION}
        previewAspect={EVENT_BANNER_IMAGE_MOBILE_PREVIEW_ASPECT}
      />
    </div>
  );
}

const TARGETS = {
  campus: {
    field: "target_campus_id",
    label: "Target Campus",
    placeholder: "Search campus",
  },
  ig: {
    field: "target_ig_id",
    label: "Target Interest Group",
    placeholder: "Search IG",
  },
  campus_ig: {
    field: "target_campus_ig_id",
    label: "Target Campus IG",
    placeholder: "Search campus IG",
  },
} as const;

type TargetScope = keyof typeof TARGETS;
export type TargetNames = Record<TargetScope, string>;

interface ScopeTargetFieldProps {
  watch: UseFormWatch<CreateEventSchema>;
  setValue: UseFormSetValue<CreateEventSchema>;
  errors: FieldErrors<CreateEventSchema>;
  names: TargetNames;
  onNameChange: (scope: TargetScope, name: string) => void;
  /** Shown instead of the search when the organiser is the only choice. */
  lockedTo?: string | null;
  campusId?: string | null;
  campusContextLabel?: string | null;
}

/** Which campus or interest group the event is for. Global events have none. */
export function ScopeTargetField({
  watch,
  setValue,
  errors,
  names,
  onNameChange,
  lockedTo,
  campusId,
  campusContextLabel,
}: ScopeTargetFieldProps) {
  const scope = watch("scope");
  if (scope === "global") return null;
  const { field, label, placeholder } = TARGETS[scope];

  return (
    <FormField label={label} isRequired error={errors[field]?.message}>
      {lockedTo ? (
        <p className="flex min-h-10 items-center rounded-md border border-border bg-muted px-3 py-2 text-sm">
          {lockedTo}
        </p>
      ) : (
        <EventSearch
          mode="select"
          type={scope}
          value={watch(field) ?? null}
          selectedName={names[scope]}
          placeholder={placeholder}
          campusId={scope === "campus_ig" ? campusId : undefined}
          campusContextLabel={campusContextLabel}
          onChange={(id, name) => {
            setValue(field, id || null, {
              shouldValidate: true,
              shouldDirty: true,
            });
            onNameChange(scope, name);
          }}
        />
      )}
    </FormField>
  );
}
