import { ExceptionFilter, Catch, ArgumentsHost, HttpException, NotFoundException } from '@nestjs/common';
import { FastifyReply } from 'fastify';
import { ServerResponse } from 'http';
import { Resposta, StatusResposta } from '../controller/responses/resposta';
import { AppException } from './app.exception';

@Catch(HttpException, NotFoundException)
export class HttpExceptionHandler implements ExceptionFilter {

    catch(exception: HttpException, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<FastifyReply>();

        const status = exception.getStatus();
        const responseMessage: object | string = exception.getResponse();

        let message: string = '';
        let error: string = '';
        if(typeof responseMessage === 'string') {
            try {
                const obj = JSON.parse(responseMessage);
                message = obj?.message ?? responseMessage;
                error = obj?.error ?? responseMessage;
            } catch(e) {
                message = responseMessage;
            }
        }else {
            message = (responseMessage as any)?.message;
            error = (responseMessage as any)?.error;
        }

        let url: string = '';
        if(exception instanceof AppException) {
            url = (exception as AppException).url;
        }

        const resposta = new Resposta(message);
        resposta.status = new StatusResposta(false, status, url, (exception as any)?.cause?.message ?? error);

        if(response instanceof ServerResponse){
            response.writeHead(status, { 'Content-Type': 'application/json' });
            return response.end(JSON.stringify(resposta))
        }

        return response.status(status).send(resposta);
    }
    
}
