"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  type ChangePasswordFormValues,
  ChangePasswordRequestSchema,
  useChangePassword,
} from "@/features/settings";

const PASSWORD_FIELDS = [
  {
    name: "current_password",
    label: "Current password",
    autoComplete: "current-password",
  },
  { name: "password", label: "New password", autoComplete: "new-password" },
  {
    name: "confirm_password",
    label: "Confirm new password",
    autoComplete: "new-password",
  },
] as const;

export function ChangePasswordForm() {
  const [visible, setVisible] = useState<
    Partial<Record<keyof ChangePasswordFormValues, boolean>>
  >({});

  const changePasswordMutation = useChangePassword();

  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(ChangePasswordRequestSchema),
    defaultValues: {
      current_password: "",
      password: "",
      confirm_password: "",
    },
  });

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
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-6">
        {PASSWORD_FIELDS.map(({ name, label, autoComplete }) => {
          const isVisible = visible[name] ?? false;
          return (
            <FormField
              key={name}
              control={form.control}
              name={name}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{label}</FormLabel>
                  <div className="relative">
                    <FormControl>
                      <Input
                        type={isVisible ? "text" : "password"}
                        autoComplete={autoComplete}
                        className="pr-10"
                        {...field}
                      />
                    </FormControl>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label={`${isVisible ? "Hide" : "Show"} ${label.toLowerCase()}`}
                      onClick={() =>
                        setVisible((current) => ({
                          ...current,
                          [name]: !isVisible,
                        }))
                      }
                      className="text-muted-foreground hover:text-foreground absolute right-1 top-1/2 -translate-y-1/2"
                    >
                      {isVisible ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          );
        })}
        <Button
          type="submit"
          className="w-full"
          disabled={changePasswordMutation.isPending}
        >
          {changePasswordMutation.isPending && (
            <Spinner className="mr-2 h-4 w-4" />
          )}
          Change Password
        </Button>
      </form>
    </Form>
  );
}
