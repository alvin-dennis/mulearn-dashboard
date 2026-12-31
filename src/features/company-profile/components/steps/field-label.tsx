import { Label } from "@/components/ui/label";

interface FieldLabelProps {
  htmlFor: string;
  /** Required is the default, so only optional fields are marked. */
  optional?: boolean;
  children: React.ReactNode;
}

export function FieldLabel({ htmlFor, optional, children }: FieldLabelProps) {
  return (
    <Label htmlFor={htmlFor} className="mb-2">
      {children}
      {optional && <OptionalMark />}
    </Label>
  );
}

export function OptionalMark() {
  return <span className="font-normal text-muted-foreground"> (optional)</span>;
}
