import { TableSkeleton } from '@/components/feedback/table-skeleton';

export default function Loading() {
  return <TableSkeleton header={false} filters={4} rows={8} />;
}
