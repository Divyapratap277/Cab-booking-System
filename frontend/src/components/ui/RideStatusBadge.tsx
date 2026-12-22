import type { RideStatus } from '../../types/driver.types';

const map: Record<RideStatus, { cls: string; label: string }> = {
  CONFIRMED: { cls: 'badge-blue',  label: 'Confirmed' },
  ONGOING:   { cls: 'badge-amber', label: 'Ongoing'   },
  ENDED:     { cls: 'badge-green', label: 'Done'       },
  CANCELLED: { cls: 'badge-red',   label: 'Cancelled'  },
};

export default function RideStatusBadge({ status }: { status: RideStatus }) {
  const { cls, label } = map[status] ?? { cls: 'badge-gray', label: status };
  return <span className={`badge ${cls}`}>{label}</span>;
}
