import { Button } from "@/components/ui/button";
import Card from "@/components/ui/card";
import AUTHOR from "@/config/seo/author";
import { ArrowUpRightIcon } from "lucide-react";
import Link from "next/link";
import { FC } from "react";
import { FaWhatsapp } from "react-icons/fa6";

/** wa.me links take the number as digits only, with the country code. */
const WHATSAPP_URL = `https://wa.me/${AUTHOR.whatsapp.replace(/\D/g, "")}`;

const WhatsAppMe: FC = () => (
  <Card>
    <div className="flex flex-col items-center gap-4 px-4 py-6 text-center sm:flex-row sm:px-8 sm:text-left">
      <div className="border-border bg-accent/50 flex size-12 shrink-0 items-center justify-center rounded-xl border">
        <FaWhatsapp className="text-foreground size-6" aria-hidden="true" />
      </div>
      <div className="flex-1">
        <h2 className="text-accent-foreground text-lg font-semibold">
          WhatsApp me
        </h2>
        <p className="text-foreground text-sm">{AUTHOR.whatsapp}</p>
      </div>
      <Button asChild>
        <Link href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
          Open WhatsApp
          <ArrowUpRightIcon className="size-4" aria-hidden="true" />
        </Link>
      </Button>
    </div>
  </Card>
);

export default WhatsAppMe;
