import React from 'react';
import icons from './index.jsx';

export function Icon({ name, size = 20, className = '', ...props }) {
  const IconComponent = icons[name];
  if (!IconComponent) {
    console.warn(`Icon "${name}" not found`);
    return null;
  }
  return (
    <span className={className} {...props}>
      {React.cloneElement(IconComponent, {
        width: size,
        height: size,
        strokeWidth: 2,
      })}
    </span>
  );
}

export default Icon;