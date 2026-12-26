import {useTranslations} from 'next-intl';
import {z} from 'zod';

export const useLoginSchema = () => {
  const intl = useTranslations('Form');

  const validationSchema = z.object({
    username: z.string().trim().min(1, {message: intl('requiredField')}),
    password: z.string().min(1, {message: intl('requiredField')}),
  });

  return validationSchema;
};
