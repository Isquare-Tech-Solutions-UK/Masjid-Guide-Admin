import type { CSSProperties } from 'react';

interface MaskIconProps {
  /** Path under /public, e.g. "/icons/line/home.svg". */
  src: string;
  /** Rendered size in px (the design's icon frame). */
  size: number;
  className?: string;
}

/**
 * Shows a design SVG in the current text colour, so one file serves the
 * active and inactive states. The file is used as a CSS mask.
 */
export default function MaskIcon({ src, size, className = '' }: MaskIconProps) {
  const style = { '--icon': `url("${src}")`, width: size, height: size } as CSSProperties;
  return <span aria-hidden="true" className={`mask-icon ${className}`} style={style} />;
}
