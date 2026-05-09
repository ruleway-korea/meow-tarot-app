const EXPO_PREFIX = "/--/";
const AUTH_URL_BASE = "https://auth.meow-tarot.invalid";

function stripLeadingSlash(value: string): string {
  return value.startsWith("/") ? value.slice(1) : value;
}

function normalizePathname(pathname: string): string {
  if (!pathname || pathname === "/") {
    return "/";
  }

  if (pathname.startsWith(EXPO_PREFIX)) {
    return `/${stripLeadingSlash(pathname.slice(EXPO_PREFIX.length))}`;
  }

  return pathname.startsWith("/") ? pathname : `/${pathname}`;
}

export function normalizeAuthCallbackUrl(input: string | URL): string {
  const url = typeof input === "string" ? new URL(input, AUTH_URL_BASE) : input;
  const pathname = normalizePathname(url.pathname);
  const search = url.search;
  const hash = url.hash;

  return `${pathname}${search}${hash}`;
}
