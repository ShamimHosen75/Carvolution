import type { SVGProps } from "react";
type P = SVGProps<SVGSVGElement> & { size?: number };
const base = (size = 16): SVGProps<SVGSVGElement> => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" });
export const Arrow = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const Check = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>);
export const Close = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>);
export const Reset = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" /></svg>);
export const Expand = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>);
export const RotL = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" /></svg>);
export const RotR = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5" /></svg>);
export const ZoomIn = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5M8 11h6M11 8v6" /></svg>);
export const ZoomOut = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5M8 11h6" /></svg>);
export const Play = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M7 5l12 7-12 7z" /></svg>);
export const Pause = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M8 5v14M16 5v14" /></svg>);
export const Share = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>);
export const Pin = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>);
export const Clock = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>);
export const Info = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></svg>);
export const Menu = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M4 8h16M4 16h16" /></svg>);
export const Camera = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>);
export const ZoneIcon = ({ zone, size = 16 }: { zone: string; size?: number }) => {
  const b = base(size);
  switch (zone) {
    case "paint": return (<svg {...b}><path d="M4 15c2-5 5-8 9-9l5 5c-1 4-4 7-9 9z" /><path d="M13 6l5 5" /></svg>);
    case "rims": return (<svg {...b}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="2.5" /><path d="M12 3.5v6M12 14.5v6M3.5 12h6M14.5 12h6" /></svg>);
    case "calipers": return (<svg {...b}><path d="M6 17a8 8 0 0 1 0-10" /><path d="M9 15.5a5 5 0 0 1 0-7" /><circle cx="15" cy="12" r="5" /></svg>);
    case "interior": return (<svg {...b}><path d="M8 3h5l1 9H8zM6 12h11l1 5H7zM8 17v4M16 17v4" /></svg>);
    case "carbon": return (<svg {...b}><path d="M3 3h6v6H3zM15 3h6v6h-6zM9 9h6v6H9zM3 15h6v6H3zM15 15h6v6h-6z" /></svg>);
    default: return (<svg {...b}><path d="M3 8l9-4 9 4-9 12z" /><path d="M3 8h18" /></svg>);
  }
};
/* eslint-disable @next/next/no-img-element */
export const BrandMark = ({ className }: { className?: string }) => (
  <img src="/brand/carforge-mark.png" alt="" className={className} width={40} height={40} />
);
export const Wordmark = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <img src="/brand/carforge-wordmark.webp" alt="CarForge 3D — Build your own legend." className={className} style={style} width={1100} height={181} />
);
