import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { MigrationsController } from './controller/migrations.controller';
import { LogsController } from './controller/logs.controller';
import { AppWebserviceLibNodeService } from './app-webservice-lib-node.service';
import { AutenticadorTokenAdapter } from './business/adapter/autenticador-token.adapter';
import { DatabaseUtil } from './business/repository/database.util';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShareModule } from './share.module';
import { AppWebserviceLibNodeController } from './app-webservice-lib-node.controller';
import { UtilitariosController } from './controller/utilitarios.controller';
import { AmbienteService } from './business/ambiente.service';

@Module({
  imports: [
    ShareModule,
    TypeOrmModule.forRootAsync({
      imports: [ShareModule],
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      useFactory: (ambienteService: AmbienteService) => DatabaseUtil.getConnectionApp(ambienteService),
      inject: [AmbienteService],
    })
  ],
  controllers: [
    AppWebserviceLibNodeController,
    UtilitariosController,
    LogsController,
    MigrationsController
  ],
  providers: [
    AppWebserviceLibNodeService,
    AutenticadorTokenAdapter,
  ],
  exports: [],
})
export class WebserviceLibNodeModule {
  
}
