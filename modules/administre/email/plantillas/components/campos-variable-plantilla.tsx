/** @format */

import type { FieldArrayWithId, FieldErrors, UseFormRegister } from 'react-hook-form';
import { HiOutlineTrash } from 'react-icons/hi2';
import { Buttons } from '@repo/ui/buttons/scenes';
import { Input } from '@repo/ui/inputs/scenes/input';
import { CheckField } from '../../shared/components/check-field';
import { NativeSelect } from '../../shared/components/native-select';
import { TIPOS_DATO } from '../models/plantilla.interface';
import type { PlantillaFormValues } from '../schemas/plantilla.schema';

interface Props {
  fields: FieldArrayWithId<PlantillaFormValues, 'variables'>[];
  /** Valores actuales, para avisar de las que no se usan en el contenido. */
  variables: PlantillaFormValues['variables'];
  register: UseFormRegister<PlantillaFormValues>;
  errors: FieldErrors<PlantillaFormValues>;
  sinUsar: string[];
  opcionalesSinUsar: string[];
  onQuitar: (index: number) => void;
}

/** Tipo, obligatoriedad, longitud, patrón y valor por defecto de cada variable declarada. */
export function CamposVariablePlantilla({ fields, variables, register, errors, sinUsar, opcionalesSinUsar, onQuitar }: Props) {
  return fields.map((field, index) => {
    const e = errors.variables?.[index];
    return (
      <div key={field.id} className='grid grid-cols-12 items-end gap-3 rounded-lg border border-border/70 p-3'>
        <div className='col-span-12 space-y-1.5 md:col-span-3'>
          <label className='text-sm font-medium text-foreground' htmlFor={`variables.${index}.nombre`}>
            Nombre
          </label>
          <Input id={`variables.${index}.nombre`} {...register(`variables.${index}.nombre`)} />
          {e?.nombre?.message ? <p className='text-xs text-destructive'>{e.nombre.message}</p> : null}
          {!e?.nombre?.message && sinUsar.includes(variables[index]?.nombre.trim() ?? '') ? (
            <p className='text-xs text-amber-700 dark:text-amber-300'>Obligatoria y no se usa en el contenido</p>
          ) : null}
          {!e?.nombre?.message && opcionalesSinUsar.includes(variables[index]?.nombre.trim() ?? '') ? (
            <p className='text-xs text-muted-foreground'>Opcional: se guarda aunque no esté en el contenido</p>
          ) : null}
        </div>
        <NativeSelect id={`variables.${index}.tipo_dato`} label='Tipo' opciones={TIPOS_DATO} className='col-span-6 md:col-span-2' {...register(`variables.${index}.tipo_dato`)} />
        <div className='col-span-6 space-y-1.5 md:col-span-2'>
          <label className='text-sm font-medium text-foreground' htmlFor={`variables.${index}.longitud_maxima`}>
            Long. máx.
          </label>
          <Input id={`variables.${index}.longitud_maxima`} inputMode='numeric' {...register(`variables.${index}.longitud_maxima`)} />
          {e?.longitud_maxima?.message ? <p className='text-xs text-destructive'>{e.longitud_maxima.message}</p> : null}
        </div>
        <div className='col-span-12 space-y-1.5 md:col-span-3'>
          <label className='text-sm font-medium text-foreground' htmlFor={`variables.${index}.valor_defecto`}>
            Valor por defecto
          </label>
          <Input id={`variables.${index}.valor_defecto`} {...register(`variables.${index}.valor_defecto`)} />
        </div>
        <div className='col-span-12 flex items-center justify-between gap-2 md:col-span-2 md:pb-2'>
          <CheckField id={`variables.${index}.obligatoria`} label='Obligatoria' {...register(`variables.${index}.obligatoria`)} />
          <Buttons type='button' size='icon-sm' variant='ghost' aria-label='Quitar variable' className='text-destructive' onClick={() => onQuitar(index)}>
            <HiOutlineTrash className='h-4 w-4' />
          </Buttons>
        </div>
        <div className='col-span-12 space-y-1.5 md:col-span-5'>
          <label className='text-sm font-medium text-foreground' htmlFor={`variables.${index}.patron`}>
            Patrón (regex, opcional)
          </label>
          <Input id={`variables.${index}.patron`} placeholder='Ej. \d{6}' {...register(`variables.${index}.patron`)} />
        </div>
        <div className='col-span-12 space-y-1.5 md:col-span-7'>
          <label className='text-sm font-medium text-foreground' htmlFor={`variables.${index}.descripcion`}>
            Descripción
          </label>
          <Input id={`variables.${index}.descripcion`} {...register(`variables.${index}.descripcion`)} />
        </div>
      </div>
    );
  });
}
