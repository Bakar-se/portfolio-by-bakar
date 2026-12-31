import { Button } from "@/components/ui/button";
import Card from "@/components/ui/card";
import AUTHOR from "@/config/seo/author";
import { MailIcon, SendHorizonalIcon } from "lucide-react";
import { FC } from "react";

/** Shows the address as text too, for visitors without an email app set up. */
const EmailMe: FC = () => (
  <Card>
    <div className="flex flex-col items-center gap-4 px-4 py-6 text-center sm:flex-row sm:px-8 sm:text-left">
      <div className="border-border bg-accent/50 flex size-12 shrink-0 items-center justify-center rounded-xl border">
        <MailIcon className="text-foreground size-6" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="text-accent-foreground text-lg font-semibold">
          Email me
        </h2>
        <a
          href={`mailto:${AUTHOR.email}`}
          className="text-foreground text-sm break-all underline underline-offset-4"
        >
          {AUTHOR.email}
        </a>
      </div>
      <Button asChild>
        <a href={`mailto:${AUTHOR.email}`}>
          Send an email
          <SendHorizonalIcon className="size-4" aria-hidden="true" />
        </a>
      </Button>
    </div>
  </Card>
);

export default EmailMe;
