import {
  Facebook,
  Github,
  Globe,
  Instagram,
  Link2,
  Linkedin,
  MessageSquare,
  Twitter,
  Youtube,
} from "lucide-react";

export const SOCIAL_PLATFORMS = [
  { id: "instagram", label: "Instagram", icon: Instagram },
  { id: "linkedin", label: "LinkedIn", icon: Linkedin },
  { id: "twitter", label: "Twitter", icon: Twitter },
  { id: "facebook", label: "Facebook", icon: Facebook },
  { id: "youtube", label: "YouTube", icon: Youtube },
  { id: "discord", label: "Discord", icon: MessageSquare },
  { id: "github", label: "GitHub", icon: Github },
  { id: "website", label: "Website", icon: Globe },
  { id: "other", label: "Other", icon: Link2 },
] as const;

/**
 * Authoritative hostname suffixes for each constrained platform.
 * `website` and `other` are intentionally absent — they accept any URL.
 */
const SOCIAL_PLATFORM_DOMAINS: Partial<Record<string, readonly string[]>> = {
  instagram: ["instagram.com"],
  linkedin: ["linkedin.com"],
  twitter: ["twitter.com", "x.com"],
  facebook: ["facebook.com", "fb.com", "fb.me"],
  youtube: ["youtube.com", "youtu.be"],
  discord: ["discord.gg", "discord.com"],
  github: ["github.com"],
};

/**
 * Normalises raw user input (handle, slug, or full URL) into an absolute URL
 * for the given platform.
 */
export const normalizeSocialUrl = (
  platformId: string,
  input: string,
): string => {
  const value = input.trim();
  if (!value) return "";

  // If it already looks like a URL (starts with http:// or https://)
  // return it unchanged to avoid double-wrapping.
  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  // Treat domain-like inputs without a scheme as full URLs.
  if (
    /^[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+(?:\/|$)/.test(value) &&
    !value.startsWith("@")
  ) {
    return `https://${value}`;
  }

  // Generate URL based on platform rules.
  switch (platformId) {
    case "instagram":
      return `https://instagram.com/${value.replace(/^@/, "")}`;
    case "linkedin":
      if (value.startsWith("in/") || value.startsWith("company/")) {
        return `https://linkedin.com/${value}`;
      }
      return `https://linkedin.com/in/${value.replace(/^\//, "")}`;
    case "twitter":
      return `https://x.com/${value.replace(/^@/, "")}`;
    case "facebook":
      return `https://facebook.com/${value.replace(/^\//, "")}`;
    case "youtube":
      return `https://youtube.com/${value.startsWith("@") ? value : `@${value}`}`;
    case "discord":
      return `https://discord.gg/${value}`;
    case "github":
      return `https://github.com/${value.replace(/^\//, "")}`;
    default:
      return value;
  }
};

/**
 * Returns an error message when the normalised URL's domain does not belong
 * to the selected platform, or `null` when the URL is valid / unconstrained.
 */
export const validateSocialUrl = (
  platformId: string,
  rawInput: string,
): string | null => {
  const allowedDomains = SOCIAL_PLATFORM_DOMAINS[platformId];
  // Platforms without a domain list (website, other) accept anything.
  if (!allowedDomains) return null;

  const normalized = normalizeSocialUrl(platformId, rawInput);
  if (!normalized) return null;

  try {
    const { hostname } = new URL(normalized);
    // Strip leading "www." for comparison.
    const bare = hostname.replace(/^www\./, "");
    const matches = allowedDomains.some(
      (domain) => bare === domain || bare.endsWith(`.${domain}`),
    );
    if (!matches) {
      const platformLabel =
        SOCIAL_PLATFORMS.find((p) => p.id === platformId)?.label ?? platformId;
      return `This URL doesn't look like a ${platformLabel} link. Please enter a valid ${platformLabel} URL.`;
    }
  } catch {
    // Malformed URLs are left for the server to reject.
  }
  return null;
};

/** Derives a clean, human-readable display label from a full social URL. */
export const getSocialDisplayLabel = (
  platformId: string,
  url: string,
): string => {
  if (!url) return "";
  try {
    const u = new URL(url);
    // Strip leading/trailing slashes from the path.
    const path = u.pathname.replace(/^\//, "").replace(/\/$/, "");
    switch (platformId) {
      case "instagram":
      case "twitter":
        return `@${path}`;
      case "youtube":
        return path.startsWith("@") ? path : `@${path}`;
      case "linkedin":
        return path.replace(/^(in|company)\//, "");
      case "github":
      case "facebook":
        return path;
      case "discord": {
        // Strip redundant "invite/" segment that discord.com URLs include.
        const cleanPath = path.replace(/^invite\//, "");
        return cleanPath ? `discord.gg/${cleanPath}` : u.hostname;
      }
      default:
        return u.hostname + (path ? `/${path}` : "");
    }
  } catch {
    return url;
  }
};
