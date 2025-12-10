import { Injectable, Scope } from '@nestjs/common';
import { FastifyRequest } from 'fastify';

@Injectable({ scope: Scope.REQUEST })
export class RequestContextUtil {
  private request: FastifyRequest;

  setRequest(request: FastifyRequest) {
    this.request = request;
  }

  getRequest(): FastifyRequest {
    return this.request;
  }
}
