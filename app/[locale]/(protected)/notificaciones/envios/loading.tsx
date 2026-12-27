import { TableSkeleton } from '@/components/feedback/table-skeleton';

export default function Loading() {
  return <TableSkeleton filters={6} rows={8} />;
}
