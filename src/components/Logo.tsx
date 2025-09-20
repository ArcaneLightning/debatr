import React from "react";

const Logo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 300 80" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
      <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" style={{ stopColor: '#1e40af', stopOpacity: 1 }} />
        <stop offset="50%" style={{ stopColor: '#0891b2', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#0d9488', stopOpacity: 1 }} />
      </linearGradient>
      <linearGradient id="iconGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#38bdf8', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#14b8a6', stopOpacity: 1 }} />
      </linearGradient>
      <linearGradient id="textGradient" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" style={{ stopColor: '#ffffff', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#e2e8f0', stopOpacity: 1 }} />
      </linearGradient>
      <filter id="glow">
        <feGaussianBlur stdDeviation="0.5" result="coloredBlur" />
        <feMerge>
          <feMergeNode in="coloredBlur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <rect width="300" height="80" rx="8" fill="url(#bgGradient)" />
    <g transform="translate(15, 15)">
      <path d="M5 10 Q5 5 10 5 L35 5 Q40 5 40 10 L40 30 Q40 35 35 35 L15 35 L8 42 L12 35 L10 35 Q5 35 5 30 Z" fill="url(#iconGradient)" stroke="#ffffff" strokeWidth={1} />
      {/* Input layer */}
      <circle cx={10} cy={12} r={2.5} fill="#ffffff" opacity={0.9}>
        <animate attributeName="r" values="2.5;3;2.5" dur="2s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.9;1;0.9" dur="2s" repeatCount="indefinite" />
      </circle>
      <circle cx={10} cy={20} r={2} fill="#ffffff" opacity={0.8}>
        <animate attributeName="r" values="2;2.5;2" dur="2.5s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.8;1;0.8" dur="2.5s" repeatCount="indefinite" />
      </circle>
      <circle cx={10} cy={28} r={2.5} fill="#ffffff" opacity={0.9}>
        <animate attributeName="r" values="2.5;3;2.5" dur="1.8s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.9;1;0.9" dur="1.8s" repeatCount="indefinite" />
      </circle>
      {/* Hidden layer */}
      <circle cx={22} cy={10} r={2} fill="#ffffff" opacity={0.8}>
        <animate attributeName="r" values="2;2.5;2" dur="2.2s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.8;1;0.8" dur="2.2s" repeatCount="indefinite" />
      </circle>
      <circle cx={22} cy={16} r={2.5} fill="#ffffff" opacity={0.9}>
        <animate attributeName="r" values="2.5;3;2.5" dur="2.8s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.9;1;0.9" dur="2.8s" repeatCount="indefinite" />
      </circle>
      <circle cx={22} cy={22} r={2} fill="#ffffff" opacity={0.8}>
        <animate attributeName="r" values="2;2.5;2" dur="2.3s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.8;1;0.8" dur="2.3s" repeatCount="indefinite" />
      </circle>
      <circle cx={22} cy={30} r={2.5} fill="#ffffff" opacity={0.9}>
        <animate attributeName="r" values="2.5;3;2.5" dur="1.9s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.9;1;0.9" dur="1.9s" repeatCount="indefinite" />
      </circle>
      {/* Output layer */}
      <circle cx={34} cy={16} r={2.5} fill="#ffffff" opacity={0.9}>
        <animate attributeName="r" values="2.5;3;2.5" dur="2.1s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.9;1;0.9" dur="2.1s" repeatCount="indefinite" />
      </circle>
      <circle cx={34} cy={24} r={2} fill="#ffffff" opacity={0.8}>
        <animate attributeName="r" values="2;2.5;2" dur="2.6s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.8;1;0.8" dur="2.6s" repeatCount="indefinite" />
      </circle>
      {/* Connections with glow */}
      <g filter="url(#glow)">
        <line x1={10} y1={12} x2={22} y2={10} stroke="#ffffff" strokeWidth={1.2} opacity={0.7}>
          <animate attributeName="opacity" values="0.7;0.3;0.7" dur="1.5s" repeatCount="indefinite" />
        </line>
        <line x1={10} y1={12} x2={22} y2={16} stroke="#ffffff" strokeWidth={1.2} opacity={0.7}>
          <animate attributeName="opacity" values="0.3;0.7;0.3" dur="1.8s" repeatCount="indefinite" />
        </line>
        <line x1={10} y1={12} x2={22} y2={22} stroke="#ffffff" strokeWidth={1.2} opacity={0.7}>
          <animate attributeName="opacity" values="0.7;0.3;0.7" dur="2s" repeatCount="indefinite" />
        </line>
        <line x1={10} y1={20} x2={22} y2={10} stroke="#ffffff" strokeWidth={1.2} opacity={0.7}>
          <animate attributeName="opacity" values="0.3;0.7;0.3" dur="2.2s" repeatCount="indefinite" />
        </line>
        <line x1={10} y1={20} x2={22} y2={16} stroke="#ffffff" strokeWidth={1.2} opacity={0.7}>
          <animate attributeName="opacity" values="0.7;0.3;0.7" dur="1.7s" repeatCount="indefinite" />
        </line>
        <line x1={10} y1={20} x2={22} y2={22} stroke="#ffffff" strokeWidth={1.2} opacity={0.7}>
          <animate attributeName="opacity" values="0.3;0.7;0.3" dur="2.5s" repeatCount="indefinite" />
        </line>
        <line x1={10} y1={20} x2={22} y2={30} stroke="#ffffff" strokeWidth={1.2} opacity={0.7}>
          <animate attributeName="opacity" values="0.7;0.3;0.7" dur="1.9s" repeatCount="indefinite" />
        </line>
        <line x1={10} y1={28} x2={22} y2={22} stroke="#ffffff" strokeWidth={1.2} opacity={0.7}>
          <animate attributeName="opacity" values="0.3;0.7;0.3" dur="2.3s" repeatCount="indefinite" />
        </line>
        <line x1={10} y1={28} x2={22} y2={30} stroke="#ffffff" strokeWidth={1.2} opacity={0.7}>
          <animate attributeName="opacity" values="0.7;0.3;0.7" dur="2.1s" repeatCount="indefinite" />
        </line>
        {/* Hidden to output */}
        <line x1={22} y1={10} x2={34} y2={16} stroke="#ffffff" strokeWidth={1.2} opacity={0.7}>
          <animate attributeName="opacity" values="0.7;0.3;0.7" dur="2.4s" repeatCount="indefinite" />
        </line>
        <line x1={22} y1={16} x2={34} y2={16} stroke="#ffffff" strokeWidth={1.2} opacity={0.7}>
          <animate attributeName="opacity" values="0.3;0.7;0.3" dur="1.6s" repeatCount="indefinite" />
        </line>
        <line x1={22} y1={16} x2={34} y2={24} stroke="#ffffff" strokeWidth={1.2} opacity={0.7}>
          <animate attributeName="opacity" values="0.7;0.3;0.7" dur="2.7s" repeatCount="indefinite" />
        </line>
        <line x1={22} y1={22} x2={34} y2={16} stroke="#ffffff" strokeWidth={1.2} opacity={0.7}>
          <animate attributeName="opacity" values="0.3;0.7;0.3" dur="2.0s" repeatCount="indefinite" />
        </line>
        <line x1={22} y1={22} x2={34} y2={24} stroke="#ffffff" strokeWidth={1.2} opacity={0.7}>
          <animate attributeName="opacity" values="0.7;0.3;0.7" dur="1.4s" repeatCount="indefinite" />
        </line>
        <line x1={22} y1={30} x2={34} y2={24} stroke="#ffffff" strokeWidth={1.2} opacity={0.7}>
          <animate attributeName="opacity" values="0.3;0.7;0.3" dur="2.9s" repeatCount="indefinite" />
        </line>
      </g>
      {/* Moving data particles */}
      <circle r={1} fill="#00f5ff" opacity={0.8}>
        <animateMotion dur="3s" repeatCount="indefinite">
          <mpath xlinkHref="#path1" />
          <path id="path1" d="M10,12 L22,16 L34,16" />
        </animateMotion>
      </circle>
      <circle r={0.8} fill="#40e0d0" opacity={0.6}>
        <animateMotion dur="4s" repeatCount="indefinite">
          <mpath xlinkHref="#path2" />
          <path id="path2" d="M10,20 L22,22 L34,24" />
        </animateMotion>
      </circle>
      <circle r={0.6} fill="#5eead4" opacity={0.7}>
        <animateMotion dur="3.5s" repeatCount="indefinite">
          <mpath xlinkHref="#path3" />
          <path id="path3" d="M10,28 L22,30 L34,24" />
        </animateMotion>
      </circle>
    </g>
    <text x={70} y={45} fontFamily="Arial, sans-serif" fontSize={28} fontWeight="bold" fill="url(#textGradient)">
      ForensIQ
    </text>
    <text x={70} y={60} fontFamily="Arial, sans-serif" fontSize={11} fill="#cbd5e1" opacity={0.9}>
      AI-Powered Speech & Debate Coach
    </text>
    <circle cx={260} cy={25} r={3} fill="#22d3ee" opacity={0.6} />
    <circle cx={275} cy={35} r={2} fill="#67e8f9" opacity={0.4} />
    <circle cx={285} cy={20} r={1.5} fill="#a7f3d0" opacity={0.6} />
  </svg>
);

export default Logo; 