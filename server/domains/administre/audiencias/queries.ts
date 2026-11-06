import 'server-only';
import { cache } from 'react';
import { audienciasRepository } from './repository';

export const getListas = cache(() => audienciasRepository.listas());
