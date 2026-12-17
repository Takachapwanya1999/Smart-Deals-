export const socialProfiles = [
  {
    key: "tiktok",
    name: "TikTok",
    url: "https://www.tiktok.com/@smartdeals73",
  },
  {
    key: "facebook",
    name: "Facebook",
    url: "https://www.facebook.com/people/Smart-Deals/pfbid09PmJ7qqg5NtLNzmY3e3mk3qiiWBNhc623a9QZuwHSCc9uN31xhHszusL3hqfiCz4l/",
  },
  {
    key: "instagram",
    name: "Instagram",
    url: "https://www.instagram.com/smartdealsglobal55/",
  },
  {
    key: "youtube",
    name: "YouTube",
    url: "https://youtube.com/@smartdealsglobal-k9c",
  },
  {
    key: "x",
    name: "X",
    url: "https://x.com/SmartDealsyb3g",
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
