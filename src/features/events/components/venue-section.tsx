"use client";

import {
  type Control,
  Controller,
  type FieldErrors,
  type UseFormWatch,
} from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CreateEventSchema } from "../schemas";
import { FormField } from "./event-form-fields";

const VENUE_TYPES = [
  { label: "Physical", value: "physical" },
  { label: "Online", value: "online" },
  { label: "Hybrid", value: "hybrid" },
];

interface VenueSectionProps {
  control: Control<CreateEventSchema>;
  watch: UseFormWatch<CreateEventSchema>;
  errors?: FieldErrors<CreateEventSchema>;
  /** New events need a map link; events being edited don't. */
  isMapRequired?: boolean;
}

export function VenueSection({
  control,
  watch,
  errors,
  isMapRequired,
}: VenueSectionProps) {
  const venueType = watch("venue_type");

  const renderInput = (
    name: "maps_url" | "address" | "city" | "online_link" | "platform",
    label: string,
    placeholder: string,
    isRequired = true,
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <FormField
          label={isRequired ? label : `${label} (optional)`}
          htmlFor={`venue_${name}`}
          isRequired={isRequired}
          error={errors?.[name]?.message}
        >
          <Input
            id={`venue_${name}`}
            {...field}
            value={field.value ?? ""}
            placeholder={placeholder}
          />
        </FormField>
      )}
    />
  );

  return (
    <div className="space-y-4">
      <Controller
        control={control}
        name="venue_type"
        render={({ field }) => (
          <FormField
            label="Venue type"
            isRequired
            error={errors?.venue_type?.message}
          >
            <div className="grid grid-cols-3 gap-2">
              {VENUE_TYPES.map((item) => {
                const isActive = field.value === item.value;
                return (
                  <Button
                    key={item.value}
                    type="button"
                    variant={isActive ? "default" : "outline"}
                    aria-pressed={isActive}
                    onClick={() => field.onChange(item.value)}
                  >
                    {item.label}
                  </Button>
                );
              })}
            </div>
          </FormField>
        )}
      />

      {venueType !== "online" && (
        <div className="grid gap-4 md:grid-cols-2">
          {renderInput("address", "Address", "Seminar Hall 2, main block")}
          {renderInput("city", "City", "Kochi")}
          <div className="md:col-span-2">
            {renderInput(
              "maps_url",
              "Maps URL",
              "https://maps.google.com/...",
              isMapRequired,
            )}
          </div>
        </div>
      )}

      {venueType !== "physical" && (
        <div className="grid gap-4 md:grid-cols-2">
          {renderInput(
            "online_link",
            "Online link",
            "https://meet.google.com/abc-defg-hij",
          )}
          {renderInput("platform", "Platform", "Google Meet")}
        </div>
      )}
    </div>
  );
}
