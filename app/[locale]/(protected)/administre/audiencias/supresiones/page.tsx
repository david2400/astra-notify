/** @format */

import type { Metadata } from 'next';
import { SupresionesManager } from '@/modules/administre/audiencias';

export const metadata: Metadata = { title: 'Bajas y supresiones' };

export default function SupresionesPage() {
  return <SupresionesManager />;
}
