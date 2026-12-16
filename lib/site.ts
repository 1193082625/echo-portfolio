export const SITE_NAME = "ECHO";
export const SITE_URL = new URL("https://echo.echocanoe.com");
export const SITE_DESCRIPTION = "Echo — 前端开发 & 内容创作。做产品，也写字。作品集与文字都在这里。";
export const DEFAULT_OG_IMAGE = "/assets/img/folder-bg.jpg";
export const AUTHOR_NAME = "ECHO";

export function absoluteUrl(pathname: string) {
  return new URL(pathname, SITE_URL).toString();
}
