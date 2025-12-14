import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import { join } from 'path';
import { GlobalExceptionFilter } from './shared/exceptions/global-exception.filter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { I18nValidationPipe } from 'nestjs-i18n';
async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useGlobalPipes(
    new I18nValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      // collect all validation errors instead of stopping at the first one
      stopAtFirstError: false,
    }),
  );
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/api/uploads',
  });

  app.useGlobalFilters(new GlobalExceptionFilter());

  app.enableCors({
    origin: '*',
    credentials: true,
  });
  app.setGlobalPrefix('api');

  // Swagger setup
  const config = new DocumentBuilder()
    .setTitle('Champify API')
    .setDescription('API documentation for Champify backend')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document,{
  customCss: `
    .swagger-ui { background-color: #1e1e1e; }
    .swagger-ui .topbar { background-color: #2d2d2d; }
    .swagger-ui .info { color: #ffffff; }
    .swagger-ui .scheme-container { background-color: #2d2d2d; }
    .swagger-ui .opblock-tag { color: #ffffff; border-bottom: 1px solid #3d3d3d; }
    .swagger-ui .opblock { background-color: #2d2d2d; border-color: #3d3d3d; }
    .swagger-ui .opblock .opblock-summary { background-color: #2d2d2d; }
    .swagger-ui .opblock .opblock-summary-description { color: #ffffff; }
    .swagger-ui .opblock .opblock-summary-path { color: #61affe; }
    .swagger-ui .opblock-description-wrapper, .swagger-ui .opblock-external-docs-wrapper, .swagger-ui .opblock-title_normal { color: #ffffff; }
    .swagger-ui table thead tr td, .swagger-ui table thead tr th { color: #ffffff; border-bottom: 1px solid #3d3d3d; }
    .swagger-ui .tab li { color: #ffffff; }
    .swagger-ui .response-col_status { color: #ffffff; }
    .swagger-ui .response-col_description { color: #ffffff; }
    .swagger-ui .parameter__name { color: #ffffff; }
    .swagger-ui .parameter__type { color: #61affe; }
    .swagger-ui .model-box { background-color: #2d2d2d; }
    .swagger-ui .model { color: #ffffff; }
    .swagger-ui .prop-type { color: #61affe; }
    .swagger-ui section.models { border-color: #3d3d3d; }
    .swagger-ui section.models.is-open h4 { border-bottom: 1px solid #3d3d3d; }
    .swagger-ui .btn { color: #ffffff; background-color: #4a4a4a; border-color: #3d3d3d; }
    .swagger-ui .authorization__btn { background-color: #49cc90; }
  `,
  customSiteTitle: 'Champify API Docs',
});

  await app.listen(process.env.PORT);
}
bootstrap();
