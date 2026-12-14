import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { fieldControlClass } from "./input";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Textarea({ className, ...props }: TextareaProps) {
  return <textarea className={cn(fieldControlClass, "h-auto min-h-28 resize-y py-2.5", className)} {...props} />;
}
