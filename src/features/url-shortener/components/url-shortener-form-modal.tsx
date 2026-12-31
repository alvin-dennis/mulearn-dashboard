"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateShortUrl, useUpdateShortUrl } from "../hooks/use-short-urls";
import {
  copyShortLink,
  SHORT_LINK_HOST,
  trimProtocol,
} from "../lib/short-link";
import {
  ShortUrlFormSchema,
  type ShortUrlFormValues,
  type ShortUrlItem,
} from "../schemas/shortener.schema";

const EMPTY: ShortUrlFormValues = { title: "", long_url: "", short_url: "" };

const FIELDS = [
  {
    name: "title",
    label: "Title",
    type: "text",
    placeholder: "Title for your link",
  },
  {
    name: "long_url",
    label: "Destination URL",
    type: "url",
    placeholder: "https://example.com/very/long/url",
  },
  {
    name: "short_url",
    label: "Short alias",
    type: "text",
    placeholder: "short-name",
  },
] as const;

interface UrlShortenerFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item?: ShortUrlItem | null;
}

export function UrlShortenerFormModal({
  open,
  onOpenChange,
  item,
}: UrlShortenerFormModalProps) {
  const createMutation = useCreateShortUrl();
  const updateMutation = useUpdateShortUrl();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ShortUrlFormValues>({
    resolver: zodResolver(ShortUrlFormSchema),
    defaultValues: EMPTY,
  });
  const alias = watch("short_url")?.trim();
  const destination = watch("long_url")?.trim();

  useEffect(() => {
    reset(
      item
        ? {
            title: item.title ?? "",
            long_url: item.long_url ?? "",
            short_url: item.short_url ?? "",
          }
        : EMPTY,
    );
  }, [item, reset]);

  const onSubmit = async (values: ShortUrlFormValues) => {
    try {
      if (item) {
        await updateMutation.mutateAsync({ id: item.id, payload: values });
        toast.success("Short link updated");
      } else {
        await createMutation.mutateAsync(values);
        const created = values.short_url;
        toast.success(
          "Short link created",
          created
            ? {
                action: {
                  label: "Copy",
                  onClick: () => copyShortLink(created),
                },
              }
            : undefined,
        );
      }
      onOpenChange(false);
      reset(EMPTY);
    } catch {
      // The hooks show the error themselves.
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {item ? "Edit Short URL" : "Create New URL"}
          </DialogTitle>
          <DialogDescription>
            {item
              ? "Update the details of your short link."
              : "Make a short link for any long URL."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {FIELDS.map(({ name, label, type, placeholder }) => {
            const error = errors[name]?.message;
            return (
              <div key={name} className="space-y-1.5">
                <Label htmlFor={name}>{label}</Label>
                <Input
                  id={name}
                  type={type}
                  placeholder={placeholder}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? `${name}-error` : undefined}
                  {...register(name)}
                />
                {error && (
                  <p id={`${name}-error`} className="text-sm text-destructive">
                    {error}
                  </p>
                )}
              </div>
            );
          })}

          <div className="flex flex-col items-stretch gap-2 text-sm sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1 rounded-2xl border border-border p-3">
              <p className="text-xs text-muted-foreground">Your short link</p>
              <p className="font-semibold text-foreground wrap-anywhere">
                {SHORT_LINK_HOST}
                {alias || "…"}
              </p>
            </div>
            <ArrowRight
              className="size-5 shrink-0 rotate-90 self-center text-brand-blue sm:rotate-0"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 rounded-2xl border border-brand-blue bg-brand-blue/10 p-3">
              <p className="text-xs text-muted-foreground">Opens</p>
              <p className="line-clamp-2 font-semibold text-foreground wrap-anywhere">
                {destination ? trimProtocol(destination) : "…"}
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {item
                ? isPending
                  ? "Saving…"
                  : "Save changes"
                : isPending
                  ? "Creating…"
                  : "Create link"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
