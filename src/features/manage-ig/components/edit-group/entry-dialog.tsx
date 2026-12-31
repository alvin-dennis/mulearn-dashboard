"use client";

import { type FormEvent, useId, useState } from "react";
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

interface EntryDialogProps<Field extends string> {
  title: string;
  fields: { name: Field; label: string; placeholder: string }[];
  initial: Record<Field, string>;
  onSave: (values: Record<Field, string>) => void;
  onClose: () => void;
}

/** Edits one row of a list, such as a blog. Mount it only while it is open. */
export function EntryDialog<Field extends string>({
  title,
  fields,
  initial,
  onSave,
  onClose,
}: EntryDialogProps<Field>) {
  const id = useId();
  const [values, setValues] = useState(initial);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSave(values);
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Learners see this after you save the page.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map(({ name, label, placeholder }) => (
            <div key={name} className="space-y-1.5">
              <Label htmlFor={`${id}-${name}`}>{label}</Label>
              <Input
                id={`${id}-${name}`}
                value={values[name]}
                placeholder={placeholder}
                onChange={(event) =>
                  setValues({ ...values, [name]: event.target.value })
                }
              />
            </div>
          ))}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Done</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
