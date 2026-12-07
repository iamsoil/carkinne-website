/**
 * ListCta — small floating prompt that encourages visitors to contribute:
 *  - 'showroom': "Own a showroom? List it free on CarKinne"
 *  - 'ev':       "Know an EV charging station? Add it to the map"
 * Compact pill anchored bottom-right, dismissible per-session.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Zap, X } from 'lucide-react';

export interface ListCtaProps {
  kind: 'showroom' | 'ev';
}

const COPY = {
  showroom: {
    icon: MapPin,
    text: 'Own or know a car showroom? List it free →',
    route: '/showrooms',
    storage: 'cta_showroom_dismissed',
  },
  ev: {
    icon: Zap,
    text: 'Know an EV charging station? Add it free →',
    route: '/ev-charging',
    storage: 'cta_ev_dismissed',
  },
};

const ListCta = ({ kind }: ListCtaProps) => {
  const [dismissed, setDismissed] = useState(
    () => sessionStorage.getItem(COPY[kind].storage) === 'true'
  );
  const navigate = useNavigate();
  if (dismissed) return null;

  const { icon: Icon, text, route, storage } = COPY[kind];

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: kind === 'showroom' ? '24px' : '24px',
        zIndex: 900,
        display: 'flex',
        alignItems: 'center',
        gap: '0',
        boxShadow: '0 8px 24px rgba(0,0,0,0.14)',
        borderRadius: '999px',
        overflow: 'hidden',
        border: '1px solid #e5e5e5',
        background: 'white',
      }}
    >
      <button
        onClick={() => navigate(route)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '12px 20px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          font: 'inherit',
          fontSize: '14px',
          fontWeight: 600,
          color: '#1d1d1f',
          whiteSpace: 'nowrap',
        }}
      >
        <Icon size={16} color="#e8531a" />
        {text}
      </button>
      <button
        aria-label="Dismiss"
        onClick={() => {
          sessionStorage.setItem(storage, 'true');
          setDismissed(true);
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '12px 14px 12px 8px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: '#8e8e93',
        }}
      >
        <X size={14} />
      </button>
    </div>
  );
};

export default ListCta;