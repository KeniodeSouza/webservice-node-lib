import { SetMetadata } from '@nestjs/common';

export const AUDITORIA_KEY = 'auditoria';
export const Auditoria = () => SetMetadata(AUDITORIA_KEY, true);
