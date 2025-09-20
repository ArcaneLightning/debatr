import React from "react";

const FaviconLogo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
      <linearGradient id="faviconIcon" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#38bdf8', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#14b8a6', stopOpacity: 1 }} />
      </linearGradient>
    </defs>
    {/* Removed background <rect> for transparency */}
    <g transform="translate(8, 12) scale(2)">
      <path d="M2 4 Q2 2 4 2 L18 2 Q20 2 20 4 L20 12 Q20 14 18 14 L8 14 L4 18 L6 14 L4 14 Q2 14 2 12 Z" fill="url(#faviconIcon)" stroke="#ffffff" strokeWidth={0.5} />
      <circle cx={6} cy={6} r={1.2} fill="#ffffff" opacity={0.9}>
        <animate attributeName="opacity" values="0.9;1;0.9" dur="2s" repeatCount="indefinite" />
      </circle>
      <circle cx={6} cy={9} r={1} fill="#ffffff" opacity={0.8}>
        <animate attributeName="opacity" values="0.8;1;0.8" dur="2.5s" repeatCount="indefinite" />
      </circle>
      <circle cx={6} cy={12} r={1.2} fill="#ffffff" opacity={0.9}>
        <animate attributeName="opacity" values="0.9;1;0.9" dur="1.8s" repeatCount="indefinite" />
      </circle>
      <circle cx={11} cy={5} r={1} fill="#ffffff" opacity={0.8}>
        <animate attributeName="opacity" values="0.8;1;0.8" dur="2.2s" repeatCount="indefinite" />
      </circle>
      <circle cx={11} cy={8} r={1.2} fill="#ffffff" opacity={0.9}>
        <animate attributeName="opacity" values="0.9;1;0.9" dur="2.8s" repeatCount="indefinite" />
      </circle>
      <circle cx={11} cy={11} r={1} fill="#ffffff" opacity={0.8}>
        <animate attributeName="opacity" values="0.8;1;0.8" dur="2.3s" repeatCount="indefinite" />
      </circle>
      <circle cx={16} cy={7} r={1.2} fill="#ffffff" opacity={0.9}>
        <animate attributeName="opacity" values="0.9;1;0.9" dur="1.8s" repeatCount="indefinite" />
      </circle>
      <circle cx={16} cy={10} r={1} fill="#ffffff" opacity={0.8}>
        <animate attributeName="opacity" values="0.8;1;0.8" dur="2.1s" repeatCount="indefinite" />
      </circle>
      <line x1={6} y1={6} x2={11} y2={5} stroke="#ffffff" strokeWidth={0.7} opacity={0.8}>
        <animate attributeName="opacity" values="0.8;0.4;0.8" dur="1.5s" repeatCount="indefinite" />
      </line>
      <line x1={6} y1={6} x2={11} y2={8} stroke="#ffffff" strokeWidth={0.7} opacity={0.8}>
        <animate attributeName="opacity" values="0.4;0.8;0.4" dur="1.8s" repeatCount="indefinite" />
      </line>
      <line x1={6} y1={9} x2={11} y2={8} stroke="#ffffff" strokeWidth={0.7} opacity={0.8}>
        <animate attributeName="opacity" values="0.8;0.4;0.8" dur="2s" repeatCount="indefinite" />
      </line>
      <line x1={6} y1={9} x2={11} y2={11} stroke="#ffffff" strokeWidth={0.7} opacity={0.8}>
        <animate attributeName="opacity" values="0.4;0.8;0.4" dur="2.2s" repeatCount="indefinite" />
      </line>
      <line x1={6} y1={12} x2={11} y2={11} stroke="#ffffff" strokeWidth={0.7} opacity={0.8}>
        <animate attributeName="opacity" values="0.8;0.4;0.8" dur="1.7s" repeatCount="indefinite" />
      </line>
      <line x1={11} y1={5} x2={16} y2={7} stroke="#ffffff" strokeWidth={0.7} opacity={0.8}>
        <animate attributeName="opacity" values="0.4;0.8;0.4" dur="2.4s" repeatCount="indefinite" />
      </line>
      <line x1={11} y1={8} x2={16} y2={7} stroke="#ffffff" strokeWidth={0.7} opacity={0.8}>
        <animate attributeName="opacity" values="0.8;0.4;0.8" dur="1.6s" repeatCount="indefinite" />
      </line>
      <line x1={11} y1={8} x2={16} y2={10} stroke="#ffffff" strokeWidth={0.7} opacity={0.8}>
        <animate attributeName="opacity" values="0.4;0.8;0.4" dur="2.7s" repeatCount="indefinite" />
      </line>
      <line x1={11} y1={11} x2={16} y2={10} stroke="#ffffff" strokeWidth={0.7} opacity={0.8}>
        <animate attributeName="opacity" values="0.8;0.4;0.8" dur="2.0s" repeatCount="indefinite" />
      </line>
      <circle r={0.5} fill="#00f5ff" opacity={0.8}>
        <animateMotion dur="3s" repeatCount="indefinite">
          <path d="M6,6 L11,8 L16,7" />
        </animateMotion>
      </circle>
      <circle r={0.4} fill="#40e0d0" opacity={0.6}>
        <animateMotion dur="3.5s" repeatCount="indefinite">
          <path d="M6,9 L11,11 L16,10" />
        </animateMotion>
      </circle>
    </g>
  </svg>
);

export default FaviconLogo; 