import { ArrowLeft } from "lucide-react";
import Link from "next/link";

type BackButtonProps = {
  text?: string;
  href?: string;
};

export default function BackButton({
  text = "Voltar",
  href = "/",
}: BackButtonProps) {
  return (
    <Link
      href={href}
      className="group/button mb-2 inline-flex min-h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-border bg-secondary px-4 text-sm font-semibold text-secondary-foreground transition-colors outline-none hover:bg-accent focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
    >
      <ArrowLeft size={14} />
      {text}
    </Link>
  );
}
