import React from 'react';
import icons from './index';

const Icon = ({ name, size = 20, className = '', 'aria-hidden': ariaHidden = 'true', ...props }) => {
  const IconComponent = icons[name];
  
  if (!IconComponent) {
    console.warn(`Icon "${name}" not found`);
    return null;
  }

  return (
    <span
      className={`inline-flex shrink-0 ${className}`}
      aria-hidden={ariaHidden}
      {...props}
    >
      {React.cloneElement(IconComponent, {
        width: size,
        height: size,
        strokeWidth: 2,
      })}
    </span>
  );
};

export default Icon;
