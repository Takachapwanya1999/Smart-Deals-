export const socialProfiles = [
  {
    key: "tiktok",
    name: "TikTok",
    url: "https://www.tiktok.com/@smartdeals73",
  },
  {
    key: "facebook",
    name: "Facebook",
    url: "https://www.facebook.com/Smartdeals",
  },
  {
    key: "instagram",
    name: "Instagram",
    url: "https://www.instagram.com/Smartdeals55/",
  },
] as const;

export function socialHandle(href: string) {
  try {
    const url = new URL(href);
    const path = url.pathname.replace(/^\/@?|\/$/g, "");
    return /^[\w.-]+$/.test(path) && path !== "profile.php" ? "@" + path : "";
  } catch {
    return "";
  }
}
