/** @format */

import { HiOutlineChatBubbleBottomCenterText } from 'react-icons/hi2';
import { EmptyState } from '@/components/feedback/empty-state';

/** Sin resultados para los filtros actuales. */
export function EnviosVacio({ canal = 'SMS' }: { canal?: string }) {
  return (
    <EmptyState
      icon={<HiOutlineChatBubbleBottomCenterText className='size-8' />}
      title={`No hay envíos de ${canal}`}
      description='Ajusta los filtros o haz un envío desde Enviar SMS o Enviar correo.'
    />
  );
}
