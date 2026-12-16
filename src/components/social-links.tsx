import { socialHandle, socialProfiles } from "@/lib/social";
import styles from "./social-links.module.css";

function AppIcon({
  platform,
}: {
  platform: (typeof socialProfiles)[number]["key"];
}) {
  return (
    <svg
      aria-hidden="true"
      width="32"
      height="32"
      viewBox="0 0 32 32"
      className={styles[platform]}
      fill="white"
    >
      {platform === "facebook" ? (
        <path d="M19 32V19h4.3l.7-5H19v-2.8c0-1.5.5-2.5 2.7-2.5H24V4.4A27 27 0 0 0 20.2 4C16 4 13.5 6.5 13.5 11v3H10v5h3.5v13Z" />
      ) : platform === "instagram" ? (
        <>
          <g fill="none" stroke="white" strokeWidth="2.2">
            <rect x="5.5" y="5.5" width="21" height="21" rx="6.2" />
            <circle cx="16" cy="16" r="5.1" />
          </g>
          <circle cx="22.4" cy="9.6" r="1.4" />
        </>
      ) : platform === "youtube" ? (
        <>
          <rect x="1" y="5.5" width="30" height="21" rx="5.5" fill="#f00" />
          <path d="M13 11.5v9l8-4.5Z" />
        </>
      ) : platform === "x" ? (
        <path
          fillRule="evenodd"
          d="M5 5h6.8l5.6 7.5L24 5h2.6l-8 9.1L27.8 27H21l-6.1-8.4L7.5 27H5l8.7-10L5 5Zm3.6 1.8 13.3 18.4h2.3L11 6.8Z"
        />
      ) : (
        <path d="M17 5h4a6 6 0 0 0 6 6v4a10 10 0 0 1-6-2v7a7 7 0 1 1-8-6.93v4.1A3 3 0 1 0 17 20Z" />
      )}
    </svg>
  );
}

export function SocialLinks({
  settings,
}: {
  settings: Record<string, string>;
}) {
  return (
    <nav
      className={styles.links}
      aria-label="Smart Deals Global on social media"
    >
      {socialProfiles.map(({ key, name, url }) => {
        const href = settings[key]?.trim() || url;
        return (
          <a key={key} href={href} target="_blank" rel="noopener noreferrer">
            <AppIcon platform={key} />
            <span>
              {name}
              <small>
                {key === "facebook" ? "Smart Deals" : socialHandle(href)}
              </small>
            </span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        );
      })}
    </nav>
  );
}
