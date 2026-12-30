# Remote images that crash a page

| | |
|---|---|
| **Applies to** | profile, company, interest groups, events, circles, projects |
| **Score today** | 2/10 |
| **How it was checked** | browser: learner and company |
| **Findings** | 2 critical, 1 high |

A single image from a host missing in `next.config.ts` replaces the whole page with an error. Three pages failed this way during the audit, one because of µLearn's own media server.

**What makes this page its own:** When a picture can't load, a rounded tile with an icon or initials takes its place, so no page breaks.

## Existing UI

**Interest group crash**

![Existing: Remote images that crash a page, interest group crash](../assets/existing/student_interest-groups_069325d2-a5a4-47fe-a5cc-e16569a9ea08.webp)

**Company analytics crash**

![Existing: Remote images that crash a page, company analytics crash](../assets/existing/company_company_analytics.webp)

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Remote images that crash a page](../assets/proposed/shared_images.light.webp)

### Dark theme

![Proposed, dark: Remote images that crash a page](../assets/proposed/shared_images.dark.webp)

```tsx
// components/ui/remote-image.tsx
export function RemoteImage({ src, alt, fallback, ...rest }: Props) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <>{fallback}</>;
  return <Image src={src} alt={alt} unoptimized={!isAllowedHost(src)}
                onError={() => setFailed(true)} {...rest} />;
}
```
Result when an image is bad:  [ KL ]  Kayalnet Labs   ← initials, page still works

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | `media-dev.mulearn.org` is not in the allowed hosts, so an interest group using it cannot be opened. | Seen; next.config.ts `images.remotePatterns` | Add the media hosts for every environment. |
| 2 | Critical | Companies can type any logo URL, and any unlisted host crashes their own Profile and Analytics. | Seen; [`company-profile-header.tsx:91`](../../../src/features/company-jobs/components/profile/company-profile-header.tsx#L91) and [`company-analytics-client.tsx:345`](../../../src/app/%28dashboard%29/dashboard/company/analytics/company-analytics-client.tsx#L345) | Accept uploads instead of URLs, and render through one safe image component. |
| 3 | High | The same pattern sits on about 20 image tags for events, circles, projects and people. | Search of `next/image` with API-supplied sources | Replace with the shared component below. |

[Back to the index](../README.md)
