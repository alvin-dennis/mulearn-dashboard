"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, ChevronDown, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Combobox } from "@/components/ui/combobox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PageHeader } from "@/components/ui/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  CollegeChangeWarning,
  useEditableProfile,
  useUserProfile,
} from "@/features/profile";
import {
  type ChangeOrganizationFormValues,
  ChangeOrganizationRequestSchema,
  useChangeOrganization,
  useCollegeSearch,
  useDepartmentSearch,
} from "@/features/settings";
import { getApiResponseError } from "@/hooks/use-get-error";
import { cn } from "@/lib/utils";

const YEARS_AHEAD = 8;
const YEARS_LISTED = 70;

// The year stays required here: saving without one clears the year the server
// already has, and the page can't show people that it would.
const FormSchema = ChangeOrganizationRequestSchema.refine(
  (values) => values.graduation_year !== undefined,
  { path: ["graduation_year"], message: "Graduation year is required" },
);

export function ChangeOrganizationPageClient() {
  const changeOrganizationMutation = useChangeOrganization();
  const [collegeSearch, setCollegeSearch] = useState("");
  const [departmentSearch, setDepartmentSearch] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [departmentName, setDepartmentName] = useState("");
  const [pendingValues, setPendingValues] =
    useState<ChangeOrganizationFormValues | null>(null);
  const collegeSearchQuery = useCollegeSearch(collegeSearch);
  const departmentSearchQuery = useDepartmentSearch(departmentSearch);
  const profileQuery = useUserProfile();
  const editableQuery = useEditableProfile();

  const form = useForm<ChangeOrganizationFormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      organization: "",
      department: "",
      graduation_year: undefined,
    },
  });

  const colleges = collegeSearchQuery.data ?? [];
  const departments = departmentSearchQuery.data ?? [];
  const graduationYear = form.watch("graduation_year");

  const currentCollege = profileQuery.data?.college_code;
  const currentCollegeId = profileQuery.data?.college_id;
  const currentDepartment = editableQuery.data?.department;

  const { data: result, error, isPending } = changeOrganizationMutation;
  const failure = result?.hasError
    ? result.message?.general?.[0]
    : error &&
      getApiResponseError(error, {
        fallback: "Something went wrong. Please try again.",
      });

  const lastYear = new Date().getFullYear() + YEARS_AHEAD;
  const years = Array.from({ length: YEARS_LISTED }, (_, i) => lastYear - i);

  function save(values: ChangeOrganizationFormValues) {
    changeOrganizationMutation.mutate(values, {
      onSuccess: (res) => {
        if (res.hasError) return;
        form.reset();
        setCollegeName("");
        setDepartmentName("");
      },
      onSettled: () => setPendingValues(null),
    });
  }

  function onSubmit(values: ChangeOrganizationFormValues) {
    // Only a move to another college needs a second look.
    if (values.organization === currentCollegeId) save(values);
    else setPendingValues(values);
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <BackLink href="/dashboard/settings">Settings</BackLink>
        <PageHeader
          title={
            <>
              Change <span className="text-brand-blue">Organization</span>
            </>
          }
          description="Please select your college details."
        />
      </div>

      <div className="flex flex-col items-stretch lg:flex-row lg:items-center">
        <CampusCard
          label="Your campus now"
          college={currentCollege ?? "No campus yet"}
          details={currentDepartment?.title ?? currentDepartment?.name}
          isLoading={profileQuery.isLoading || editableQuery.isLoading}
          hasFailed={profileQuery.isError && !profileQuery.data}
        />
        <div
          aria-hidden="true"
          className="flex shrink-0 flex-col items-center self-center text-brand-blue/50 lg:flex-row lg:px-2"
        >
          <span className="h-6 border-l-4 border-dotted border-current lg:h-0 lg:w-14 lg:border-l-0 lg:border-t-4" />
          <ChevronDown className="-mt-2 size-6 lg:hidden" />
          <ChevronRight className="-ml-2 hidden size-6 lg:block" />
        </div>
        <CampusCard
          label="Your new campus"
          college={collegeName || "Choose a college below"}
          details={[departmentName, graduationYear].filter(Boolean).join(" · ")}
          isNew
        />
      </div>

      <Card className="rounded-2xl shadow-none">
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <CollegeChangeWarning />
              <FormField
                control={form.control}
                name="organization"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>College</FormLabel>
                    <FormControl>
                      <Combobox
                        options={colleges}
                        value={field.value}
                        selectedLabel={collegeName}
                        onValueChange={(id) => {
                          field.onChange(id);
                          setCollegeName(
                            colleges.find((c) => c.id === id)?.title ?? "",
                          );
                        }}
                        onSearchChange={setCollegeSearch}
                        loading={collegeSearchQuery.isFetching}
                        placeholder="Search for your college"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid items-start gap-5 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department</FormLabel>
                      <FormControl>
                        <Combobox
                          options={departments}
                          value={field.value}
                          selectedLabel={departmentName}
                          onValueChange={(id) => {
                            field.onChange(id);
                            setDepartmentName(
                              departments.find((d) => d.id === id)?.title ?? "",
                            );
                          }}
                          onSearchChange={setDepartmentSearch}
                          loading={departmentSearchQuery.isFetching}
                          placeholder="Search for your department"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="graduation_year"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Graduation year</FormLabel>
                      <Select
                        value={field.value ? String(field.value) : ""}
                        onValueChange={(year) =>
                          field.onChange(year ? Number(year) : undefined)
                        }
                      >
                        <FormControl>
                          <SelectTrigger className="w-full rounded-xl border-border bg-muted/50 px-4 data-[size=default]:h-12">
                            <SelectValue placeholder="Select a year" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="max-h-72">
                          {years.map((year) => (
                            <SelectItem key={year} value={String(year)}>
                              {year}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {failure && (
                <Alert variant="destructive">
                  <AlertTriangle />
                  <AlertTitle className="line-clamp-none">{failure}</AlertTitle>
                </Alert>
              )}

              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline">
                  <Link href="/dashboard/settings">Cancel</Link>
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending && <Spinner className="h-4 w-4" />}
                  Change Organization
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={pendingValues !== null}
        onOpenChange={(open) => !open && setPendingValues(null)}
        variant="warning"
        title={`Move to ${collegeName}?`}
        description={
          currentCollege
            ? `You'll leave the ${currentCollege} leaderboard. Your karma stays with you.`
            : "Your karma stays with you."
        }
        cancelLabel="Stay"
        confirmLabel="Change campus"
        isPending={isPending}
        onConfirm={() => pendingValues && save(pendingValues)}
      />
    </div>
  );
}

interface CampusCardProps {
  label: string;
  college: string;
  details?: string | null;
  isNew?: boolean;
  isLoading?: boolean;
  hasFailed?: boolean;
}

function CampusCard({
  label,
  college,
  details,
  isNew,
  isLoading,
  hasFailed,
}: CampusCardProps) {
  // Saying "No campus yet" would be wrong when we just don't know.
  if (hasFailed) return null;
  return (
    <div
      className={cn(
        "min-h-24 min-w-0 flex-1 rounded-2xl border p-4 sm:px-5",
        isNew ? "border-brand-blue bg-brand-blue/5" : "bg-card",
      )}
    >
      <p className="text-xs text-muted-foreground">{label}</p>
      {isLoading ? (
        <div className="mt-2 space-y-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-28" />
        </div>
      ) : (
        <>
          <p className="mt-1 font-display text-lg font-bold leading-tight wrap-anywhere">
            {college}
          </p>
          {details && (
            <p className="mt-1 text-xs text-muted-foreground">{details}</p>
          )}
        </>
      )}
    </div>
  );
}
