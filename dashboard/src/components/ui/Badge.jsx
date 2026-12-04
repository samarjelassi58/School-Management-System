import React from 'react';
import Icon from '\.\./\.\./icons/Icon';

const variantClasses = {
  default: 'bg-gray-100 text-gray-700',
  paid: 'bg-status-paid-bg text-status-paid-text',
  pending: 'bg-status-pending-bg text-status-pending-text',
  overdue: 'bg-status-overdue-bg text-status-overdue-text',
  active: 'bg-status-active-bg text-status-active-text',
  inactive: 'bg-status-inactive-bg text-status-inactive-text',
  success: 'bg-success-light text-success',
  warning: 'bg-warning-light text-warning',
  danger: 'bg-danger-light text-danger',
  info: 'bg-info-light text-info',
};

const dotColors = {
  paid: 'bg-status-paid-dot',
  pending: 'bg-status-pending-dot',
  overdue: 'bg-status-overdue-dot',
  active: 'bg-white',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
  lg: 'px-3 py-1.5 text-sm',
};

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  className = '',
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-badge font-semibold ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {dot && variant !== 'default' && variant !== 'inactive' && (
        <span className={`h-1.5 w-1.5 rounded-full ${dotColors[variant]}`} aria-hidden="true" />
      )}
      {children}
    </span>
  );
}

export function StatusBadge({ status, className = '' }) {
  const statusMap = {
    paid: 'paid',
    Payé: 'paid',
    pending: 'pending',
    'En attente': 'pending',
    overdue: 'overdue',
    'En retard': 'overdue',
    active: 'active',
    Actif: 'active',
    inactive: 'inactive',
    Inactif: 'inactive',
  };

  const variant = statusMap[status] || 'default';
  const labelMap = {
    paid: 'Payé',
    pending: 'En attente',
    overdue: 'En retard',
    active: 'Actif',
    inactive: 'Inactif',
  };

  return <Badge variant={variant} dot={variant !== 'default'} className={className}>{labelMap[status] || status}</Badge>;
}

export default Badge;
