import { TableSkeleton } from '@/components/feedback/table-skeleton';

export default function Loading() {
  return <TableSkeleton header={false} filters={6} rows={8} />;
}
