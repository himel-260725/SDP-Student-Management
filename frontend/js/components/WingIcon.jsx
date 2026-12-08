import React from 'react';
import { Code2 } from 'lucide-react';

export const WING_CUSTOM_ICONS = {
  cyber_security: {
    red: '/icons/cyber_security_red.png',
    pink: '/icons/cyber_security_pink.png',
    white: '/icons/cyber_security_white.png',
    label: 'Cyber Security'
  },
  research: {
    red: '/icons/research_red.png',
    pink: '/icons/research_pink.png',
    white: '/icons/research_white.png',
    label: 'Research'
  },
  sports: {
    red: '/icons/sports_red.png',
    pink: '/icons/sports_pink.png',
    white: '/icons/sports_white.png',
    label: 'Sports'
  },
  cultural: {
    red: '/icons/cultural_red.png',
    pink: '/icons/cultural_pink.png',
    white: '/icons/cultural_white.png',
    label: 'Cultural'
  },
  tour: {
    red: '/icons/tour_red.png',
    pink: '/icons/tour_pink.png',
    white: '/icons/tour_white.png',
    label: 'Tour & Picnic'
  }
};

export function WingIcon({ slug, size = 24, isSelected = false, forceWhite = false }) {
  const isWhite = isSelected || forceWhite;
  const custom = WING_CUSTOM_ICONS[slug];
  const dim = { width: size, height: size, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 };

  if (custom) {
    if (isWhite) {
      return (
        <span style={dim}>
          <img
            src={custom.white}
            alt={custom.label}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </span>
      );
    }

    return (
      <span style={dim}>
        <img
          src={custom.red}
          alt={custom.label}
          className="cuec-icon-light"
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
        <img
          src={custom.pink}
          alt={custom.label}
          className="cuec-icon-dark"
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      </span>
    );
  }

  return (
    <Code2
      style={{
        width: size,
        height: size,
        color: isWhite ? '#ffffff' : '#D40000',
        flexShrink: 0
      }}
    />
  );
}
