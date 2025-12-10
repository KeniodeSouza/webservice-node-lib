import { Injectable, NestInterceptor, ExecutionContext, CallHandler, HttpException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, throwError } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { LogService } from '../../business/log.service';
import { LOG_REQUEST_KEY } from '../annotation/log-request.annotation';
import { format } from 'date-fns';

@Injectable()
export class LogRequestInterceptor implements NestInterceptor {
  constructor(private reflector: Reflector, private logService: LogService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    
    const logRequest = this.reflector.getAllAndOverride<boolean>(LOG_REQUEST_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (logRequest) {
      const request = context.switchToHttp().getRequest();
      const response = context.switchToHttp().getResponse();
      const { method, url } = request;
      const reqId = request.id;
      const clientIp = request.ip;
      const startTime = Date.now();
      const contentType = request.headers['content-type'];
      
      if (process.env.LOG_LEVEL !== 'verbose' && process.env.LOG_LEVEL !== 'debug') {
        this.logService.warn(`LogRequest ativada para o endpoint '${method} ${url}' mas seu LOG_LEVEL não é 'verbose'. Altere seu env e acesse novamente para ver os logs.`);
      }

      const className = context.getClass().name;
      const handlerName = context.getHandler().name;

      this.logService.verbose(`-----------------`);
      this.logService.verbose(`Request ID: ${reqId}`);
      this.logService.verbose(`Request URL: ${method} ${url}`);
      this.logService.verbose(`Request IP: ${clientIp}`);
      this.logService.verbose(`Data envio: ${format(new Date(), 'dd/MM/yyyy HH:mm:ss')}`);
      this.logService.verbose(`Controller Class: ${className}`);
      this.logService.verbose(`Controller Method: ${handlerName}`);
      this.logService.verbose(`Content-Type: ${contentType}`); 
      this.logService.verbose(`Request Body:`, request.body);
      this.logService.verbose(`Acessando endpoint, aguardando resposta...`);
      this.logService.verbose(`>>>>>>>`);

      return next.handle().pipe(
        map((data) => {
          const endTime = Date.now();
          const processingTime = endTime - startTime;
          const statusCode = response.statusCode;
          this.logService.verbose(`<<<<<<<`);
          this.logService.verbose(`Request ID: ${reqId}`);
          this.logService.verbose(`Tempo Processamento Total: ${processingTime}ms`);
          this.logService.verbose(`Response Status Code: ${statusCode}`);
          this.logService.verbose(`Response Body:`, data);
          this.logService.verbose(`-----------------`);
          return data;
        }),
        catchError((error) => {
          const endTime = Date.now();
          const processingTime = endTime - startTime;
          const statusCode = error.status || response.statusCode;
          this.logService.verbose(`<<<<<<<`);
          this.logService.verbose(`Request ID: ${reqId}`);
          this.logService.verbose(`Tempo Processamento Total: ${processingTime}ms`);
          this.logService.verbose(`Response Status Code: ${statusCode}`);
          this.logService.verbose(`Exception no endpoint: ${error.name} - ${error.message}`);
          this.logService.verbose(`-----------------`);
          return throwError(() => error);
        }),
      );
    } else {
      return next.handle();
    }
  }
}