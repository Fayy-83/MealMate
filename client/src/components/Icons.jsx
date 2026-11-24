// Small line icons used in the recipe chips. They're decorative
// (the text next to them says the same thing), so screen readers skip them.
function Icon({ children }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export function ClockIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </Icon>
  );
}

export function ServesIcon() {
  return (
    <Icon>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M15.8 14.1c2.5-.2 4.7 1.5 4.7 4.4" />
    </Icon>
  );
}

export function PlateIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4.5" />
    </Icon>
  );
}

// A bookmark, filled in once a recipe is saved
export function BookmarkIcon({ filled = false }) {
  return (
    <Icon>
      <path d="M6.5 4h11v16l-5.5-4-5.5 4z" fill={filled ? 'currentColor' : 'none'} />
    </Icon>
  );
}
