import { SetMetadata } from '@nestjs/common';

export const LOG_REQUEST_KEY = 'logRequest';
export const LogRequest = () => SetMetadata(LOG_REQUEST_KEY, true);