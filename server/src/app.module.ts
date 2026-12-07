import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { AuthModule } from '@/auth/auth.module';
import { DatabaseModule } from '@/database/database.module';
import { PeopleModule } from '@/people/people.module';
import { SeedService } from '@/seed/seed.service';
import { StartupService } from '@/startup.service';

@Module({
  imports: [
    ServeStaticModule.forRootAsync({
      // 在初始化时读环境变量，而不是模块加载时，让 .env 里的 STATIC_DIR 也能生效
      useFactory: () => {
        const staticDir = process.env.STATIC_DIR;
        return staticDir ? [{ rootPath: staticDir, exclude: /^\/api(\/|$)/ }] : [];
      },
    }),
    DatabaseModule,
    AuthModule,
    PeopleModule,
  ],
  providers: [SeedService, StartupService],
})
export class AppModule {}
