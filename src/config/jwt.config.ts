import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModuleAsyncOptions, JwtModuleOptions } from '@nestjs/jwt';

export const jwtConfig: JwtModuleAsyncOptions = {
  imports: [ConfigModule],
  useFactory: async (
    configService: ConfigService,
  ): Promise<JwtModuleOptions> => {
    const expiresIn = configService.get<string>('JWT_EXPIRES_IN') || '7d';
    return {
      secret: configService.get<string>('JWT_SECRET'),
      signOptions: {
        expiresIn: expiresIn as any,
      },
    };
  },
  inject: [ConfigService],
};
