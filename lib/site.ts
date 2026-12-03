export const SITE_NAME = "ECHO";
export const SITE_URL = new URL("https://echo.echocanoe.com");
export const DEFAULT_OG_IMAGE = "/assets/img/folder-bg.jpg";

export function absoluteUrl(pathname: string) {
  return new URL(pathname, SITE_URL).toString();
}
