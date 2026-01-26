import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { Role, RoleSchema } from 'src/database/models/role.schema';
import { RoleService } from './role.service';
import { RoleController } from './role.controller';
import { LoggerService } from 'src/common/helpers/winston.logger';

@Global()
@Module({
  imports: [
    MongooseModule.forFeature([{ name: Role.name, schema: RoleSchema }]),
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1d' },
    }),
  ],
  controllers: [RoleController],
  providers: [RoleService, LoggerService],
  exports: [RoleService, MongooseModule],
})
export class RoleModule {}
