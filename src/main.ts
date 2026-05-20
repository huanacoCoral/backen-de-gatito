import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
   //app.enableCors();


   // esto es para local host 
 /*app.enableCors({
    origin: 'http://localhost:4200',
    methods: 'GET,POST,PUT,DELETE,PATCH',
    credentials: true,
  });*/


  /// para tenerloe en linea 
    app.enableCors({
    origin: [
      'https://bsbbumsa.vercel.app'
    ],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });
  await app.listen(process.env.PORT ?? 3000);

  //para ver los errores con exactitud
  /*app.useGlobalPipes(new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
}));*/



// cambio para subir o funcione en lines 
/*app.enableCors({
    origin: true,
    credentials: true,
  });*/
 
}
bootstrap();

