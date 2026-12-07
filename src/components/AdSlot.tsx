import { Link } from 'react-router-dom';

/**
 * AdSlot — a banner advertising space usable in three states:
 *  1. Sold: pass `imageUrl` + `linkUrl` (+ optional alt) → renders the client's banner.
 *  2. House ad: no props → renders a self-promo card inviting dealers/banks
 *     to buy the space (links to /advertise).
 *  3. Hidden: `hidden` prop → nothing rendered.
 *
 * Sizes: 'leaderboard' (728x90), 'billboard' (970x250), 'sidebar' (300x250),
 *         'mobile' (320x100). Defaults to billboard.
 */
export interface AdSlotProps {
  placement?: string;
  size?: 'leaderboard' | 'billboard' | 'sidebar' | 'mobile';
  imageUrl?: string;
  linkUrl?: string;
  alt?: string;
  hidden?: boolean;
}

const SIZE_STYLES: Record<NonNullable<AdSlotProps['size']>, { h: number; w: number; label: string }> = {
  leaderboard: { h: 90, w: 728, label: '728×90' },
  billboard: { h: 250, w: 970, label: '970×250' },
  sidebar: { h: 250, w: 300, label: '300×250' },
  mobile: { h: 100, w: 320, label: '320×100' },
};

const AdSlot = ({
  placement = 'homepage',
  size = 'billboard',
  imageUrl,
  linkUrl,
  alt = 'Advertisement',
  hidden = false,
}: AdSlotProps) => {
  if (hidden) return null;
  const dims = SIZE_STYLES[size];
  const isSold = Boolean(imageUrl);

  if (isSold) {
    const banner = (
      <img
        src={imageUrl}
        alt={alt}
        style={{
          width: '100%',
          maxWidth: `${dims.w}px`,
          height: 'auto',
          borderRadius: '14px',
          border: '1px solid #e5e5e5',
          display: 'block',
        }}
      />
    );
    return (
      <div
        data-ad-slot={placement}
        data-ad-size={dims.label}
        style={{ display: 'flex', justifyContent: 'center', margin: '28px 0' }}
      >
        {linkUrl ? (
          <a href={linkUrl} target="_blank" rel="noopener sponsored">{banner}</a>
        ) : (
          banner
        )}
      </div>
    );
  }

  // House ad — sell the space when unsold
  return (
    <div
      data-ad-slot={placement}
      data-ad-size={dims.label}
      style={{ display: 'flex', justifyContent: 'center', margin: '28px 0' }}
    >
      <Link
        to="/advertise"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          width: '100%',
          maxWidth: `${dims.w}px`,
          minHeight: size === 'billboard' ? 160 : 90,
          padding: '28px 24px',
          background: '#fafafa',
          border: '1.5px dashed #c7c7cc',
          borderRadius: '14px',
          textDecoration: 'none',
          textAlign: 'center',
          boxSizing: 'border-box',
        }}
      >
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#1d1d1f', letterSpacing: '0.01em' }}>
          Your dealership or bank banner could be here
        </span>
        <span style={{ fontSize: '13px', color: '#e8531a', fontWeight: 600 }}>
          Reach Nepali car buyers as they research prices →
        </span>
        <span style={{ fontSize: '11px', color: '#8e8e93' }}>Ad slot · {dims.label} · {placement}</span>
      </Link>
    </div>
  );
};

export default AdSlot;