"use client";

import { env } from "config/env";
import {
  Bot,
  CheckCircle2,
  Copy,
  Instagram,
  Link2,
  type LucideIcon,
  MailOpen,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useUserInfo } from "@/features/auth";
import { connectDiscord } from "@/features/connect";
import { getApiResponseError } from "@/hooks/use-get-error";
import { ConnectDiscordSkeleton } from "./connect-discord-skeleton";

const DISCORD_SERVER_URL =
  "https://discord.gg/gtech-mulearn-771670169691881483";

const GUIDELINES = [
  "Keep your Discord profile linked with your correct muid to automatically receive points.",
  "Access dedicated channels for technical assistance, discussions, and local meetups.",
  "Participate in weekly sessions, events and complete tasks to claim your Karma points.",
];

function DiscordIcon() {
  return (
    <svg
      className="size-5 fill-current"
      viewBox="0 0 127.14 96.36"
      aria-hidden="true"
    >
      <path d="M107.7,8.07A105.15,105.15,0,0,0,77.26,0a77.19,77.19,0,0,0-3.3,6.83A96.67,96.67,0,0,0,53.22,6.83,77.19,77.19,0,0,0,49.88,0,105.15,105.15,0,0,0,19.44,8.07C3.66,31.58-1.86,54.65,1,77.53A105.73,105.73,0,0,0,32,96.36a77.7,77.7,0,0,0,6.63-10.85,68.43,68.43,0,0,1-10.4-5c1.87-1.37,3.65-2.83,5.32-4.36a75.14,75.14,0,0,0,67.23,0c1.67,1.53,3.45,3,5.32,4.36a68.43,68.43,0,0,1-10.4,5,77.7,77.7,0,0,0,6.63,10.85,105.73,105.73,0,0,0,31-18.83C129,54.65,123.51,31.58,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53S36.18,40.36,42.45,40.36,53.83,46,53.83,53,48.72,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.24,60,73.24,53S78.41,40.36,84.69,40.36,96.07,46,96.07,53,91,65.69,84.69,65.69Z" />
    </svg>
  );
}

function OpenServerButton() {
  return (
    <Button asChild>
      <a href={DISCORD_SERVER_URL} target="_blank" rel="noopener noreferrer">
        <DiscordIcon />
        Open Discord Server
      </a>
    </Button>
  );
}

/** While linking, and how it went. */
function ResultCard({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <Card role="status" className="mx-auto max-w-md text-center">
      <CardHeader className="justify-items-center gap-3">
        {icon}
        <CardTitle asChild className="text-2xl">
          <h1>{title}</h1>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {children && (
        <CardFooter className="flex-wrap justify-center gap-3">
          {children}
        </CardFooter>
      )}
    </Card>
  );
}

interface Step {
  icon: LucideIcon;
  title: string;
  description: ReactNode;
  action?: ReactNode;
}

function StepPath({ steps }: { steps: Step[] }) {
  return (
    <ol>
      {steps.map(({ icon: Icon, title, description, action }) => (
        <li
          key={title}
          className="group relative flex gap-3 pb-6 last:pb-0 sm:gap-4"
        >
          <span
            aria-hidden="true"
            className="absolute top-10 bottom-0 left-5 w-0.5 -translate-x-1/2 bg-brand-blue/20 group-last:hidden"
          />
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-3 gap-y-2">
            <div className="min-w-0 grow basis-52">
              <h3 className="text-base font-semibold text-foreground">
                {title}
              </h3>
              <p className="mt-0.5 text-sm text-muted-foreground wrap-anywhere">
                {description}
              </p>
            </div>
            {action}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ConnectDiscordClient() {
  const searchParams = useSearchParams();
  const token = searchParams.get("code");
  const firstFetch = useRef(true);

  const {
    data: userInfo,
    isLoading: isUserLoading,
    refetch: refetchUser,
  } = useUserInfo();
  const [discordStatus, setDiscordStatus] = useState<
    "idle" | "connecting" | "connected" | "failed"
  >(token ? "connecting" : "idle");
  const [isCopied, setIsCopied] = useState(false);

  // Exchanging code for token
  useEffect(() => {
    if (token && firstFetch.current) {
      firstFetch.current = false;
      connectDiscord(token)
        .then(() => {
          setDiscordStatus("connected");
          toast.success("Discord account connected successfully!");
          refetchUser();
          setTimeout(() => {
            const a = document.createElement("a");
            a.href = DISCORD_SERVER_URL;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            a.click();
          }, 3000);
        })
        .catch((error) => {
          setDiscordStatus("failed");
          toast.error(
            getApiResponseError(error, {
              fallback: "Failed to connect Discord account.",
            }),
          );
        });
    }
  }, [token, refetchUser]);

  const handleCopyMuid = () => {
    if (userInfo?.muid) {
      navigator.clipboard.writeText(userInfo.muid);
      setIsCopied(true);
      toast.success("muid copied");
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  if (isUserLoading && discordStatus === "idle") {
    return <ConnectDiscordSkeleton />;
  }

  if (discordStatus === "connecting") {
    return (
      <ResultCard
        icon={<Spinner className="size-12 text-brand-blue" />}
        title="Connecting to Discord"
        description="Please wait while we link your µLearn profile with Discord. This will only take a moment."
      />
    );
  }

  if (discordStatus === "connected") {
    return (
      <ResultCard
        icon={
          <CheckCircle2 className="size-14 text-success" aria-hidden="true" />
        }
        title="Connection Successful!"
        description="Your account has been connected. You will be redirected to the µLearn Discord server shortly. If not, please click below."
      >
        <OpenServerButton />
        <Button asChild variant="outline">
          <Link href="/dashboard/profile">Go to Profile</Link>
        </Button>
      </ResultCard>
    );
  }

  if (discordStatus === "failed") {
    return (
      <ResultCard
        icon={
          <XCircle className="size-14 text-destructive" aria-hidden="true" />
        }
        title="Connection Failed"
        description="We encountered an error while connecting your account to Discord. This can happen if the link has expired or there was a network glitch."
      >
        <Button onClick={() => setDiscordStatus("idle")}>Try Again</Button>
        <Button asChild variant="outline">
          <Link href="/dashboard/profile">Go to Profile</Link>
        </Button>
      </ResultCard>
    );
  }

  const isAlreadyConnected = userInfo?.exist_in_guild === true;

  const copyButton = userInfo?.muid ? (
    <Button variant="outline" size="sm" onClick={handleCopyMuid}>
      {isCopied ? (
        <CheckCircle2 className="size-4" aria-hidden="true" />
      ) : (
        <Copy className="size-4" aria-hidden="true" />
      )}
      <span aria-live="polite">{isCopied ? "Copied!" : "Copy muid"}</span>
    </Button>
  ) : undefined;

  const steps: Step[] = [
    {
      icon: MailOpen,
      title: "Accept the invite",
      description:
        "Click Join Community to open Discord and accept our server invitation.",
      action: <Badge>Now</Badge>,
    },
    {
      icon: Bot,
      title: "Message Aaronchettan, our Discord bot",
      description:
        'Look for our helper bot "Aaronchettan" on the server or in your DMs.',
    },
    {
      icon: Link2,
      title: "Link your muid",
      description:
        'Inside the DM chat with Aaronchettan, click the "Connect µID" button.',
    },
    {
      icon: ShieldCheck,
      title: "Verify and finish",
      description: (
        <>
          Paste{" "}
          <strong className="font-semibold text-foreground">
            {userInfo?.muid ?? "your muid (e.g., username@mulearn)"}
          </strong>{" "}
          in the prompt to complete the connection.
        </>
      ),
      action: copyButton,
    },
  ];

  const guidelines = (
    <Card>
      <CardHeader>
        <CardTitle>Community guidelines</CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="list-decimal space-y-3 pl-5 text-sm text-muted-foreground marker:font-semibold marker:text-brand-blue">
          {GUIDELINES.map((guideline) => (
            <li key={guideline} className="pl-1">
              {guideline}
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-4">
      <header className="flex flex-col gap-4 overflow-hidden rounded-3xl bg-brand-blue/10 px-5 pt-6 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:pt-0">
        <div className="max-w-xl sm:py-8">
          <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
            {isAlreadyConnected ? (
              <>
                <span className="text-brand-blue">Discord</span> connected
              </>
            ) : (
              <>
                Connect your <span className="text-brand-blue">Discord</span>
              </>
            )}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            {isAlreadyConnected
              ? "Your account is successfully linked with our Discord server. You have access to all channels, tasks, and discussions."
              : "To access our Discord server and submit tasks, you need to connect your µLearn account with Discord."}
          </p>
          {isAlreadyConnected && userInfo?.muid && (
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm font-semibold text-foreground">
              {userInfo.muid}
              {copyButton}
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            {isAlreadyConnected ? (
              <OpenServerButton />
            ) : (
              <Button
                onClick={() => {
                  window.location.href = env.NEXT_PUBLIC_DISCORD_AUTH_URL;
                }}
              >
                <DiscordIcon />
                Join Community
              </Button>
            )}
            <Button asChild variant="outline">
              <a
                href="https://www.instagram.com/mulearn.official/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Instagram className="size-4" aria-hidden="true" />
                Follow Us
              </a>
            </Button>
          </div>
        </div>
        <Image
          src="/images/illustrations/messages.svg"
          alt=""
          width={500}
          height={500}
          priority
          className="size-44 shrink-0 self-end sm:size-56 sm:self-center"
        />
      </header>

      {isAlreadyConnected ? (
        guidelines
      ) : (
        <div className="grid items-start gap-4 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle>Four steps</CardTitle>
            </CardHeader>
            <CardContent>
              <StepPath steps={steps} />
            </CardContent>
          </Card>
          {guidelines}
        </div>
      )}
    </div>
  );
}
