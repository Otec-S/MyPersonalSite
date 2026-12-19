export const SUPPORTED_LNGS = ["en", "ru"] as const;

export type Route =
  | { page: "home" }
  | { page: "post"; slug: string }
  | { page: "not-found" };

const isLanguage = (segment: string | undefined): segment is string =>
  SUPPORTED_LNGS.includes(segment as (typeof SUPPORTED_LNGS)[number]);

const splitPath = (pathname: string, base: string): string[] => {
  const rest = pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  return rest.split("/").filter(Boolean);
};

export const parseRoute = (
  pathname: string,
  base: string
): { lng: string | null; route: Route } => {
  const segments = splitPath(pathname, base);
  const lng = isLanguage(segments[0]) ? segments[0] : null;
  const rest = lng ? segments.slice(1) : segments;

  if (rest.length === 0) return { lng, route: { page: "home" } };
  if (rest.length === 2 && rest[0] === "posts") {
    return { lng, route: { page: "post", slug: rest[1] } };
  }
  return { lng, route: { page: "not-found" } };
};

export const buildPath = (base: string, lng: string, route: Route): string => {
  if (route.page === "post") return `${base}${lng}/posts/${route.slug}/`;
  return `${base}${lng}/`;
};

export const switchLanguagePath = (pathname: string, base: string, lng: string): string => {
  const segments = splitPath(pathname, base);
  const rest = isLanguage(segments[0]) ? segments.slice(1) : segments;
  return `${base}${[lng, ...rest].join("/")}/`;
};

// siteUrl already ends with the base path, so drop the base from the path.
export const toAbsoluteUrl = (path: string, base: string, siteUrl: string): string =>
  new URL(path.startsWith(base) ? path.slice(base.length) : path.replace(/^\//, ""), siteUrl).href;
