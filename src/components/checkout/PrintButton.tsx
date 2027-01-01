"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function PrintButton({ label }: { label: string }) {
  return (
    <Button
      type="button"
      variant="gold"
      onClick={() => window.print()}
      className="shrink-0"
    >
      <Printer className="w-4 h-4" />
      <span>{label}</span>
    </Button>
  );
}
