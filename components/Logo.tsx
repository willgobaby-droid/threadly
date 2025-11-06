
import React from 'react';

const Logo = ({ className }: { className?: string }) => (
  <svg 
      className={className} 
      viewBox="0 0 24 24" 
      fill="currentColor" 
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Threadly Logo"
      role="img"
  >
      <path d="M6 3H8V5H16V3H18V5C19.11 5 20 5.9 20 7V17C20 18.11 19.11 19 18 19V21H16V19H8V21H6V19C4.89 19 4 18.11 4 17V7C4 5.9 4.89 5 6 5V3M8 7V17H16V7H8Z" />
  </svg>
);

export default Logo;