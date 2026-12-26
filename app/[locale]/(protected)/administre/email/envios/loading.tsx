import { TableSkeleton } from '@/components/feedback/table-skeleton';

export default function Loading() {
  return <TableSkeleton cards={6} filters={4} />;
}
