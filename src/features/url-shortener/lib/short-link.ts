import { toast } from "sonner";

/** Every short link starts with this. */
export const SHORT_LINK_HOST = "mulearn.org/r/";

export const getShortLink = (alias: string) =>
  `https://${SHORT_LINK_HOST}${alias}`;

export async function copyShortLink(alias: string) {
  try {
    await navigator.clipboard.writeText(getShortLink(alias));
    toast.success("Short link copied");
  } catch {
    toast.error("Couldn't copy the link");
  }
}

/** A web address without "https://", for reading. */
export const trimProtocol = (url: string) => url.replace(/^https?:\/\//i, "");
