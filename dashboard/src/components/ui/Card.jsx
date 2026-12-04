import React from 'react';

export function Card({ children, className = '', padded = true, hoverable = false }) {
  return (
    <div className={`surface-card ${padded ? 'p-6' : ''} ${hoverable ? 'transition-shadow hover:shadow-card-hover cursor-pointer' : ''} ${className}`}>
      {children}
    </div>
  );
}

export function CardHeader({ title, description, action, className = '' }) {
  return (
    <div className={`flex items-start justify-between mb-6 ${className}`}>
      <div>
        <h2 className="text-lg font-bold text-brand">{title}</h2>
        {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
      </div>
      {action && <div className="ml-4 shrink-0">{action}</div>}
    </div>
  );
}

export function CardBody({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export function CardFooter({ children, className = '' }) {
  return <div className={`mt-6 flex items-center gap-3 ${className}`}>{children}</div>;
}

export function CardSection({ title, children, className = '' }) {
  return (
    <div className={`space-y-4 ${className}`}>
      {title && <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">{title}</h3>}
      {children}
    </div>
  );
}

export default Card;
