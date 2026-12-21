// Inline SVG icons: no icon font to download. 24px grid, 2px strokes.

const base = (size) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: "false",
});

export const SearchIcon = ({ size = 16 }) => (
  <svg {...base(size)} strokeWidth={3}>
    <circle cx="10.5" cy="10.5" r="7" />
    <path d="m20 20-4.5-4.5" />
  </svg>
);

export const CartIcon = ({ size = 22 }) => (
  <svg {...base(size)}>
    <path d="M3 3h2.2l2.3 11.2a2 2 0 0 0 2 1.6h8.1a2 2 0 0 0 2-1.5L21 7H6" />
    <circle cx="10" cy="20" r="1.4" />
    <circle cx="18" cy="20" r="1.4" />
  </svg>
);

export const MenuIcon = ({ size = 18 }) => (
  <svg {...base(size)} strokeWidth={2.5}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

export const CloseIcon = ({ size = 18 }) => (
  <svg {...base(size)} strokeWidth={2.5}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const ChevronRight = ({ size = 16 }) => (
  <svg {...base(size)} strokeWidth={2.5}>
    <path d="m9 5 7 7-7 7" />
  </svg>
);

export const ChevronLeft = ({ size = 16 }) => (
  <svg {...base(size)} strokeWidth={2.5}>
    <path d="m15 5-7 7 7 7" />
  </svg>
);

export const ArrowRight = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const PlusIcon = ({ size = 16 }) => (
  <svg {...base(size)} strokeWidth={2.5}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const MinusIcon = ({ size = 16 }) => (
  <svg {...base(size)} strokeWidth={2.5}>
    <path d="M5 12h14" />
  </svg>
);

export const TrashIcon = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
  </svg>
);

export const CheckIcon = ({ size = 16 }) => (
  <svg {...base(size)} strokeWidth={2.5}>
    <path d="m5 12 5 5L20 7" />
  </svg>
);

export const StarIcon = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      fill="currentColor"
      d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"
    />
  </svg>
);

export const ClockIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

export const PinIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

export const TruckIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" />
    <circle cx="7" cy="18" r="1.8" />
    <circle cx="17" cy="18" r="1.8" />
  </svg>
);

export const StoreIcon = ({ size = 22 }) => (
  <svg {...base(size)}>
    <path d="M4 10v10h16V10M3 4h18l-1.5 6a3 3 0 0 1-5.5 0 3 3 0 0 1-4 0 3 3 0 0 1-5.5 0z" />
    <path d="M10 20v-5h4v5" />
  </svg>
);

export const BagIcon = ({ size = 22 }) => (
  <svg {...base(size)}>
    <path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
);

export const PhoneIcon = ({ size = 22 }) => (
  <svg {...base(size)}>
    <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
    <path d="M11 18h2" />
  </svg>
);

export const ShieldIcon = ({ size = 22 }) => (
  <svg {...base(size)}>
    <path d="M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

export const ChartIcon = ({ size = 22 }) => (
  <svg {...base(size)}>
    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
  </svg>
);

export const LinkIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </svg>
);

export const WhatsAppIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      fill="currentColor"
      d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"
    />
  </svg>
);

export const InstagramIcon = ({ size = 20 }) => (
  <svg {...base(size)}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
  </svg>
);

export const SnapchatIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      fill="currentColor"
      d="M12 2.5c2.9 0 5.2 2.2 5.2 5.3v2.3c.5.2 1.2 0 1.7-.2.6-.2 1.1.5.6 1-.6.5-1.6.8-2.2 1 .4 1.5 1.8 3.2 3.6 3.7.5.1.5.7.1.9-.6.3-1.5.5-2.1.6-.2.3-.2.9-.5 1.1-.4.2-1.3-.2-2.4 0-1.2.3-1.8 1.8-4 1.8s-2.8-1.5-4-1.8c-1.1-.2-2 .2-2.4 0-.3-.2-.3-.8-.5-1.1-.6-.1-1.5-.3-2.1-.6-.4-.2-.4-.8.1-.9 1.8-.5 3.2-2.2 3.6-3.7-.6-.2-1.6-.5-2.2-1-.5-.5 0-1.2.6-1 .5.2 1.2.4 1.7.2V7.8c0-3.1 2.3-5.3 5.2-5.3z"
    />
  </svg>
);

export const AppleLogo = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      fill="currentColor"
      d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1zM13.9 5c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z"
    />
  </svg>
);

export const PlayLogo = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path fill="#00d7fe" d="M3.6 1.8 13.4 12l-9.8 10.2c-.4-.2-.6-.7-.6-1.2V3c0-.5.2-1 .6-1.2z" />
    <path fill="#ffce00" d="M16.7 8.6 13.4 12l3.3 3.4 3.9-2.2c1.1-.6 1.1-1.8 0-2.4z" />
    <path fill="#ff3a44" d="m16.7 15.4-3.3-3.4-9.8 10.2c.4.2.9.2 1.4-.1z" />
    <path fill="#00f076" d="M16.7 8.6 5 1.9c-.5-.3-1-.3-1.4-.1L13.4 12z" />
  </svg>
);
