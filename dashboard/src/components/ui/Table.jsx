import React from 'react';
import { Button } from './Button';
import Icon from '\.\./\.\./icons/Icon';

export function Table({
  columns,
  data,
  keyExtractor,
  isLoading = false,
  emptyMessage = 'Aucune donnée disponible',
  emptyIcon = 'info',
  onRowClick,
  rowClassName,
  pagination,
  actions,
  striped = false,
  hoverable = true,
  className = '',
}) {
  // Normalisation défensive : garantir des tableaux pour éviter les TypeError au rendu
  const safeColumns = Array.isArray(columns) ? columns : [];
  const safeData = Array.isArray(data) ? data : [];
  const hasActions = Array.isArray(actions) && actions.length > 0;

  if (isLoading) {
    return (
      <div className="table-container" role="status" aria-live="polite">
        <table className="table">
          <thead>
            <tr>
              {safeColumns.map((col) => (
                <th key={col.key} className={col.headerClassName} style={{ width: col.width }}>
                  {col.header}
                </th>
              ))}
              {hasActions && <th className="w-32">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>
                {safeColumns.map(() => (
                  <td key={Math.random()} className="skeleton h-10" />
                ))}
                {hasActions && <td><div className="skeleton h-8 w-20 mx-auto" /></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (safeData.length === 0) {
    return (
      <div className="table-container">
        <div className="empty-state">
          <Icon name={emptyIcon} size={64} className="empty-state-icon" />
          <h3 className="empty-state-title">Aucun résultat</h3>
          <p className="empty-state-description">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`table-container ${className}`}>
      <table className="table" role="grid">
        <thead>
          <tr>
            {safeColumns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={`font-semibold text-gray-500 text-xs uppercase tracking-wider ${col.headerClassName}`}
                style={{ width: col.width }}
              >
                {col.header}
              </th>
            ))}
            {hasActions && <th scope="col" className="w-56 text-right pr-4">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {safeData.map((row, index) => (
            <tr
              key={keyExtractor(row)}
              className={`${hoverable ? 'hover:bg-gray-50' : ''} ${striped && index % 2 === 1 ? 'bg-gray-50' : ''} ${rowClassName ? rowClassName(row, index) : ''} transition-colors`}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              style={{ cursor: onRowClick ? 'pointer' : 'default' }}
            >
              {safeColumns.map((col) => (
                <td key={col.key} className={col.className}>
                  {col.render ? col.render(row, index) : String(row[col.key] ?? '')}
                </td>
              ))}
              {hasActions && (
                <td className="text-right pr-4">
                  <div className="flex items-center justify-end gap-2">
                    {actions.map((action, i) => (
                      <Button
                        key={i}
                        variant={action.variant || 'ghost'}
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          action.onClick(row);
                        }}
                        disabled={action.disabled?.(row)}
                        leftIcon={action.icon}
                        className="whitespace-nowrap"
                        aria-label={action.label}
                      >
                        {action.label}
                      </Button>
                    ))}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {pagination && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
          <div className="text-sm text-gray-500">
            Page {pagination.currentPage} sur {pagination.totalPages}
            {pagination.totalItems && (
              <span className="mx-2">•</span>
            )}
            {pagination.totalItems && (
              <span>{pagination.totalItems} éléments</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon="chevronLeft"
              onClick={() => pagination.onPageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage <= 1}
              aria-label="Page précédente"
            >
              Précédent
            </Button>
            <Button
              variant="outline"
              size="sm"
              rightIcon="chevronRight"
              onClick={() => pagination.onPageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage >= pagination.totalPages}
              aria-label="Page suivante"
            >
              Suivant
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Table;