type Props = {
  status: string;
  label?: string;
  className?: string;
};

const toneMap: Record<string, string> = {
  available: 'status-live',
  open: 'status-live',
  live: 'status-live',
  completed: 'status-live',
  success: 'status-live',
  active: 'status-active',
  confirmed: 'status-confirmed',
  checked_in: 'status-pending',
  reserved: 'status-pending',
  warning: 'status-pending',
  maintenance: 'status-danger',
  closed: 'status-danger',
  cancelled: 'status-danger',
  no_show: 'status-danger',
  danger: 'status-danger',
};

export function StatusBadge({ status, label, className }: Props) {
  const toneClass = toneMap[status] ?? 'status-pending';

  return (
    <span className={`status-pill ${toneClass} ${className ?? ''}`.trim()}>
      {label ?? status.replaceAll('_', ' ')}
    </span>
  );
}


