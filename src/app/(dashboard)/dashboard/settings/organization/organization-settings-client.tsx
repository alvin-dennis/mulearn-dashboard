"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { CollegeChangeWarning } from "@/features/profile";
import {
  type ChangeOrganizationFormValues,
  ChangeOrganizationRequestSchema,
  useChangeOrganization,
  useCollegeSearch,
  useDepartmentSearch,
} from "@/features/settings";

export function ChangeOrganizationPageClient() {
  const changeOrganizationMutation = useChangeOrganization();
  const [collegeSearch, setCollegeSearch] = useState("");
  const [departmentSearch, setDepartmentSearch] = useState("");
  const collegeSearchQuery = useCollegeSearch(collegeSearch);
  const departmentSearchQuery = useDepartmentSearch(departmentSearch);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ChangeOrganizationFormValues>({
    resolver: zodResolver(ChangeOrganizationRequestSchema),
    defaultValues: {
      organization: "",
      department: "",
      graduation_year: undefined as unknown as number,
    },
  });

  async function onSubmit(values: ChangeOrganizationFormValues) {
    const res = await changeOrganizationMutation.mutateAsync(values);
    if (!res.hasError) reset();
  }

  const colleges = collegeSearchQuery.data ?? [];
  const departments = departmentSearchQuery.data ?? [];

  const isLoading = changeOrganizationMutation.isPending;

  return (
    <section className="flex justify-center">
      <div className="w-full max-w-xl rounded-2xl border bg-card px-6 py-10 shadow-sm">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-semibold">Change Organization</h1>
          <p className="text-muted-foreground mt-2">
            Please select your college details
          </p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <CollegeChangeWarning />
          <div className="space-y-2">
            <Label htmlFor="organization">College</Label>
            <Controller
              control={control}
              name="organization"
              render={({ field }) => (
                <Combobox
                  id="organization"
                  aria-invalid={!!errors.organization}
                  aria-describedby={
                    errors.organization ? "organization-error" : undefined
                  }
                  options={colleges}
                  value={field.value}
                  onValueChange={field.onChange}
                  onSearchChange={setCollegeSearch}
                  loading={collegeSearchQuery.isFetching}
                  placeholder="Search for your college"
                />
              )}
            />
            {errors.organization?.message && (
              <p id="organization-error" className="text-sm text-destructive">
                {errors.organization.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="department">Department</Label>
            <Controller
              control={control}
              name="department"
              render={({ field }) => (
                <Combobox
                  id="department"
                  aria-invalid={!!errors.department}
                  aria-describedby={
                    errors.department ? "department-error" : undefined
                  }
                  options={departments}
                  value={field.value}
                  onValueChange={field.onChange}
                  onSearchChange={setDepartmentSearch}
                  loading={departmentSearchQuery.isFetching}
                  placeholder="Search for your department"
                />
              )}
            />
            {errors.department?.message && (
              <p id="department-error" className="text-sm text-destructive">
                {errors.department.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="graduation-year">Graduation year</Label>
            <Controller
              control={control}
              name="graduation_year"
              render={({ field }) => (
                <Input
                  id="graduation-year"
                  type="number"
                  placeholder="e.g. 2028"
                  aria-invalid={!!errors.graduation_year}
                  aria-describedby={
                    errors.graduation_year ? "graduation-year-error" : undefined
                  }
                  value={field.value ?? ""}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value ? Number(e.target.value) : undefined,
                    )
                  }
                  required
                />
              )}
            />
            {errors.graduation_year?.message && (
              <p
                id="graduation-year-error"
                className="text-sm text-destructive"
              >
                {errors.graduation_year.message}
              </p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Spinner className="mr-2 h-4 w-4" />}
            Change Organization
          </Button>
        </form>
      </div>
    </section>
  );
}
