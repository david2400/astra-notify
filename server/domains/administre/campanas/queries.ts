import 'server-only';
import { cache } from 'react';
import { campanasRepository } from './repository';

export const getCampanas = cache(() => campanasRepository.listar());
export const getCampana = cache((id: number) => campanasRepository.obtener(id));
