"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Check, Circle } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PasswordInput } from "@/components/ui/password-input";
import { Spinner } from "@/components/ui/spinner";
import {
  type ChangePasswordFormValues,
  ChangePasswordRequestSchema,
  useChangePassword,
} from "@/features/settings";
import { getApiResponseError } from "@/hooks/use-get-error";

const MIN_LENGTH = 8;

const PASSWORD_FIELDS = [
  {
    name: "current_password",
    label: "Current Password",
    autoComplete: "current-password",
  },
  { name: "password", label: "New Password", autoComplete: "new-password" },
  {
    name: "confirm_password",
    label: "Confirm New Password",
    autoComplete: "new-password",
  },
] as const;

export function ChangePasswordForm() {
  const changePasswordMutation = useChangePassword();

  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(ChangePasswordRequestSchema),
    defaultValues: {
      current_password: "",
      password: "",
      confirm_password: "",
    },
  });
  const [password, confirmation] = form.watch(["password", "confirm_password"]);

  const rules = {
    current_password: null,
    password: {
      text: `${MIN_LENGTH} characters or more`,
      isMet: password.length >= MIN_LENGTH,
    },
    confirm_password: {
      text: "Both match",
      isMet: password !== "" && password === confirmation,
    },
  };

  async function onSubmit(values: ChangePasswordFormValues) {
    try {
      await changePasswordMutation.mutateAsync({
        current_password: values.current_password,
        password: values.password,
      });
      form.reset();
    } catch {
      // Error handled by mutation onError
    }
  }

  return (
    <Card className="rounded-2xl shadow-none">
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            {PASSWORD_FIELDS.map(({ name, label, autoComplete }) => {
              const rule = rules[name];
              return (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{label}</FormLabel>
                      <FormControl>
                        <PasswordInput
                          fieldName={label.toLowerCase()}
                          autoComplete={autoComplete}
                          {...field}
                        />
                      </FormControl>
                      {rule && <PasswordRule {...rule} />}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              );
            })}

            {changePasswordMutation.isError && (
              <Alert variant="destructive">
                <AlertTriangle />
                <AlertTitle className="line-clamp-none">
                  {getApiResponseError(changePasswordMutation.error, {
                    fallback: "Something went wrong. Please try again.",
                  })}
                </AlertTitle>
              </Alert>
            )}

            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link href="/dashboard/settings">Cancel</Link>
              </Button>
              <Button type="submit" disabled={changePasswordMutation.isPending}>
                {changePasswordMutation.isPending && (
                  <Spinner className="h-4 w-4" />
                )}
                Change Password
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

/** A rule that ticks itself as the person types. */
function PasswordRule({ text, isMet }: { text: string; isMet: boolean }) {
  const Icon = isMet ? Check : Circle;
  return (
    <Badge variant={isMet ? "success" : "secondary"} className="w-fit gap-1">
      <Icon className="size-3" aria-hidden="true" />
      {text}
      <span className="sr-only">{isMet ? ": done" : ": not yet"}</span>
    </Badge>
  );
}
