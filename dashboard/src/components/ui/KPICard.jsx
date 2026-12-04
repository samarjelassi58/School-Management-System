import React from 'react';
import Icon from '\.\./\.\./icons/Icon';

export function KPICard({
  title,
  value,
  change,
  changeType = 'neutral',
  icon,
  iconBgColor = 'bg-primary/10',
  iconColor = 'text-primary',
  className = '',
  trendIcon,
}) {
  const changeColors = {
    positive: 'text-success',
    negative: 'text-danger',
    neutral: 'text-gray-500',
  };

  const trendIcons = {
    positive: 'angleUp',
    negative: 'angleDown',
    neutral: 'horizontalDots',
  };

  return (
    <div className={`surface-card p-6 transition-shadow hover:shadow-card-hover ${className}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-1 text-3xl font-bold text-brand truncate">{value}</p>
          {change && (
            <div className="mt-2 flex items-center gap-1.5">
              <Icon
                name={trendIcon || trendIcons[changeType]}
                size={14}
                className={changeColors[changeType]}
              />
              <span className={`text-sm font-medium ${changeColors[changeType]}`}>
                {change}
              </span>
            </div>
          )}
        </div>
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${iconBgColor} ${iconColor}`}>
          <Icon name={icon} size={24} />
        </div>
      </div>
    </div>
  );
}

export function KPICardGrid({
  cards,
  className = '',
}) {
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 ${className}`}>
      {cards.map((card, index) => (
        <KPICard key={index} {...card} />
      ))}
    </div>
  );
}

export default KPICard;
