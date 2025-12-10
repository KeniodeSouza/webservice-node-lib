import { BadRequestException, DynamicModule, Module, Scope, ValidationPipe } from "@nestjs/common";
import { HttpModule } from '@nestjs/axios';
import { CacheModule } from '@nestjs/cache-manager';
import { ValidacaoUtil } from "./business/validacao.util";
import { LogService } from "./business/log.service";
import { AmbienteService } from "./business/ambiente.service";
import { AmbientePorClienteRequest } from "./business/clientes/ambiente-request";
import { ClientesAdapter } from "./business/adapter/clientes/clientes.adapter";
import { ClienteService } from "./business/clientes/cliente.service";
import { ConexaoAdapter } from "./business/adapter/conexao.adapter";
import { CacheRepository } from "./business/repository/cache.repository";
import { APP_INTERCEPTOR, APP_PIPE, Reflector } from "@nestjs/core";
import { LogRequestInterceptor } from "./controller/interceptor/log-request.interceptor";
import { validationMessages } from "./controller/requests/validation-messages";
import { AuditoriaAdapter } from "./business/adapter/auditoria.adapter";
import { ControllerUtil } from "./controller/controller.util";
import { SessionUtil } from "./controller/session.util";
import { ConfiguradorRepository } from "./business/repository/configurador.repository";
import { CriptoUtil } from "./business/cripto.util";
import { RequestContextInterceptor } from "./controller/interceptor/request-context.interceptor";
import { RequestContextUtil } from "./controller/request-context-util";
require('dotenv').config();

@Module({
    imports: [
      HttpModule,
      CacheModule.register({
          ttl: 5, // seconds
      }),
    ],
    controllers: [],
    providers: [
        ValidacaoUtil,
        CriptoUtil,
        LogService,
        SessionUtil,
        ControllerUtil,
        ConfiguradorRepository,
        Reflector,
        AmbienteService,
        AuditoriaAdapter,
        ClientesAdapter,
        CacheRepository,
        RequestContextUtil,
        {
            provide: ConexaoAdapter,
            useClass: ConexaoAdapter,
            scope: Scope.REQUEST,
        },
        {
            provide: ClienteService,
            useClass: ClienteService,
            scope: Scope.REQUEST,
        },
        {
            provide: AmbientePorClienteRequest,
            useClass: AmbientePorClienteRequest,
            scope: Scope.REQUEST,
        },
        {
            provide: APP_INTERCEPTOR,
            scope: Scope.REQUEST,
            useClass: RequestContextInterceptor,
        },
        {
            provide: APP_INTERCEPTOR,
            scope: Scope.REQUEST,
            useClass: LogRequestInterceptor,
        },
        {
            provide: APP_PIPE,
            useFactory: () => {
              return new ValidationPipe({
                exceptionFactory: (errors) => {
                  const formattedErrors = errors.map(error => {
                    const constraints = error.constraints;
                    const messages = [];
                    for (const key in constraints) {
                      if (constraints[key]) {
                        const customMessage = constraints[key];
                        const defaultMessage = validationMessages[key]?.replace('$property', error.property) || customMessage;
                        const resultMessage = customMessage === constraints[key] ? defaultMessage : customMessage;
                        messages.push(resultMessage);
                      }
                    }
                    return messages;
                  }).flat();
                  return new BadRequestException(formattedErrors);
                },
              });
            },
        },
    ],
    exports: [
        ValidacaoUtil,
        CriptoUtil,
        LogService,
        SessionUtil,
        ControllerUtil,
        AmbienteService,
        ConfiguradorRepository,
        AuditoriaAdapter,
        AmbientePorClienteRequest,
        ClientesAdapter,
        ClienteService,
        CacheRepository,
        ConexaoAdapter,
        RequestContextUtil,

        Reflector,
        HttpModule, 
        CacheModule
    ],
  })
export class ShareModule {

    constructor() {}

}