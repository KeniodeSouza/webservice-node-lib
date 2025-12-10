import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { WebserviceLibNodeModule } from './webservice-lib-node.module';
import { NestFactory } from '@nestjs/core';
import { configApiSwagger, configRotateLogger, configSession, publishServer } from './main-util';
import { TipoConfigSession } from './business/enums/tipo-config-session.enum';
require('dotenv').config();

async function bootstrapLib(modulo: any) {
  const app: NestFastifyApplication = await NestFactory.create<NestFastifyApplication>(
    modulo,
    new FastifyAdapter(),
    {
      logger: await configRotateLogger()
    }
  );
  
  await configSession(app, TipoConfigSession.CLIENTE);
  await configApiSwagger(app);
  await publishServer(app);
}

bootstrapLib(WebserviceLibNodeModule).catch(err => {
  console.error('Falha ao iniciar o aplicativo:', err);
  process.exit(1);
});
