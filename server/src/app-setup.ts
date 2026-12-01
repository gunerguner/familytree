import { BadRequestException, INestApplication, ValidationPipe } from '@nestjs/common';
import { existsSync } from 'fs';
import { join } from 'path';
import { NextFunction, Request, Response } from 'express';
import { ApiExceptionFilter } from './api-exception.filter';

function securityHeaders(_req: Request, res: Response, next: NextFunction) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
}

// 移动端入口兜底：/m 与 /m/* 的 history 路由回落到 m.html。
// 这个中间件在 bootstrap 时注册，先于 ServeStaticModule 的静态中间件执行；
// 前端构建的 base 是 /，/m 前缀下没有静态资源，带扩展名的路径仍交给静态服务与 404 兜底。
function mobileEntryFallback(staticDir: string) {
  const page = join(staticDir, 'm.html');
  return (req: Request, res: Response, next: NextFunction) => {
    const path = req.path;
    const lastSegment = path.slice(path.lastIndexOf('/') + 1);
    const isMobilePage = path === '/m' || (path.startsWith('/m/') && !lastSegment.includes('.'));
    if (!isMobilePage) {
      next();
      return;
    }
    res.sendFile(page, (error) => {
      if (error && !res.headersSent) next(error);
    });
  };
}

export function configureApp(app: INestApplication) {
  app.setGlobalPrefix('api');
  app.use(securityHeaders);
  const staticDir = process.env.STATIC_DIR;
  if (staticDir && existsSync(join(staticDir, 'm.html'))) {
    app.use(mobileEntryFallback(staticDir));
  }
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: () => new BadRequestException({ error: '提交的内容无法识别' }),
    }),
  );
  app.useGlobalFilters(new ApiExceptionFilter());
}
