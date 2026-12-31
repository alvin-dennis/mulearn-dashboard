"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { type FieldPath, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { useNavigationGuard } from "@/hooks/use-navigation-guard";
import {
  useCreateSubmission,
  useSubmitSubmission,
  useUpdateSubmission,
} from "../hooks";
import { getFieldErrors } from "../lib/field-errors";
import { FIELD_LABELS, TYPE_INFO } from "../lib/labels";
import { toFormValues, toPayload } from "../lib/submission-form";
import {
  type Submission,
  type SubmissionFormValues,
  type SubmissionType,
  submissionFormSchema,
} from "../schemas";
import { TextField } from "./form-fields";
import { MembersField } from "./members-field";
import { LEAD_BASE } from "./submissions-view";
import {
  CvpFields,
  IpFields,
  IpPeopleFields,
  LcFields,
  LcPeopleFields,
  LcProofFields,
  MumentFields,
  MumentPeopleFields,
} from "./type-fields";

const PEOPLE_TITLES: Record<SubmissionType, string> = {
  LC: "When and who",
  MUMENT: "When and who",
  IP: "Who it involved",
  CVP: "Who volunteered",
};

function StepNumber({ children }: { children: ReactNode }) {
  return (
    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-blue text-sm font-bold text-on-brand">
      {children}
    </span>
  );
}

function FormGroup({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <Card className="gap-4 rounded-2xl shadow-none">
      <CardHeader className="flex items-center gap-3">
        <StepNumber>{number}</StepNumber>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="grid items-start gap-4 sm:grid-cols-2">
        {children}
      </CardContent>
    </Card>
  );
}

interface SubmissionFormProps {
  type: SubmissionType;
  /** Set when editing; a new submission has none until its first save. */
  submission?: Submission;
}

export function SubmissionForm({ type, submission }: SubmissionFormProps) {
  const router = useRouter();
  const create = useCreateSubmission();
  const update = useUpdateSubmission(submission?.id ?? "");
  const submit = useSubmitSubmission(submission?.id ?? "");
  const isPending = create.isPending || update.isPending || submit.isPending;

  const form = useForm<SubmissionFormValues>({
    resolver: zodResolver(submissionFormSchema(type)),
    defaultValues: toFormValues(submission),
  });
  useNavigationGuard(form.formState.isDirty && !isPending);

  // The hooks toast the failure; this marks the fields it names.
  const markFields = (error: unknown) => {
    for (const { path, message } of getFieldErrors(error)) {
      form.setError(path as FieldPath<SubmissionFormValues>, {
        type: "server",
        message,
      });
    }
  };

  const saveDraft = form.handleSubmit(async (values) => {
    const payload = toPayload(type, values);
    try {
      if (submission) {
        form.reset(toFormValues(await update.mutateAsync({ payload })));
      } else {
        const created = await create.mutateAsync({ type, payload });
        router.replace(`${LEAD_BASE}/${created.id}/edit`);
      }
    } catch (error) {
      markFields(error);
    }
  });

  const saveAndSubmit = form.handleSubmit(async (values) => {
    if (!submission) return;
    try {
      const payload = toPayload(type, values);
      const saved = await update.mutateAsync({ payload, silent: true });
      form.reset(toFormValues(saved));
      await submit.mutateAsync();
      router.replace(`${LEAD_BASE}/${submission.id}`);
    } catch (error) {
      markFields(error);
    }
  });

  const linked = submission?.linked_record ?? null;
  const { points } = TYPE_INFO[type];

  return (
    <Form {...form}>
      <form onSubmit={saveDraft} className="space-y-4" noValidate>
        <div className="grid items-start gap-4 xl:grid-cols-[2fr_1fr]">
          {/* Locked while saving: the reset afterwards would drop newer text. */}
          <fieldset disabled={isPending} className="min-w-0 space-y-4">
            <FormGroup number={1} title="About the work">
              {type === "LC" && <LcFields linked={linked} />}
              {type === "CVP" && <CvpFields linked={linked} />}
              <TextField name="title" className="sm:col-span-2" />
              <TextField
                name="description"
                rows={3}
                className="sm:col-span-2"
                description={
                  type === "IP"
                    ? "Optional, up to 500 characters."
                    : "Up to 500 characters."
                }
              />
              {type === "MUMENT" && <MumentFields />}
              {type === "IP" && <IpFields />}
            </FormGroup>

            <FormGroup number={2} title={PEOPLE_TITLES[type]}>
              {type === "LC" && <LcPeopleFields />}
              {type === "MUMENT" && <MumentPeopleFields />}
              {type === "IP" && <IpPeopleFields />}
              {type !== "LC" && (
                <div className="space-y-2 sm:col-span-2">
                  <h3 className="text-sm font-medium">
                    {FIELD_LABELS.members}
                  </h3>
                  <MembersField type={type} />
                </div>
              )}
            </FormGroup>

            <FormGroup number={3} title="Proof">
              {type === "LC" && <LcProofFields />}
              <TextField
                name="drive_url"
                type="url"
                className="sm:col-span-2"
                placeholder="https://drive.google.com/…"
                description={
                  type === "LC"
                    ? "A folder with your proof and the participant list. Make sure reviewers can open it."
                    : "A folder with your proof. Make sure reviewers can open it."
                }
              />
            </FormGroup>
          </fieldset>

          <aside className="rounded-2xl bg-brand-blue/10 p-5">
            <h2 className="font-display text-lg font-bold">
              What happens next
            </h2>
            <ol className="mt-3 space-y-3">
              {[
                ["Save a draft", "You can finish it later."],
                [
                  "Submit for review",
                  "We tell you if anything is missing. Then a reviewer checks your proof.",
                ],
                [`Get ${points} points`, "Added once it's approved."],
              ].map(([title, detail], index) => (
                <li key={title} className="flex gap-3">
                  <StepNumber>{index + 1}</StepNumber>
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="text-xs text-muted-foreground">{detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </aside>
        </div>

        <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-border bg-card p-3 max-sm:[&>button]:flex-1">
          <p className="mr-auto text-sm text-muted-foreground max-sm:w-full">
            {submission
              ? `Worth ${points} points once approved.`
              : "Save a draft first. You can finish it later and then submit."}
          </p>
          <Button
            type="submit"
            variant={submission ? "outline" : "default"}
            // After a create, stays off until the edit page has loaded.
            disabled={isPending || create.isSuccess}
          >
            {submission ? "Save" : "Save draft"}
          </Button>
          {submission?.allowed_actions.submit && (
            <Button type="button" onClick={saveAndSubmit} disabled={isPending}>
              {isPending ? "Working…" : "Submit for review"}
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
}
