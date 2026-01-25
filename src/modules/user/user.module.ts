import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from 'src/database/models/user.schema';
import { Role, RoleSchema } from 'src/database/models/role.schema';
import { LoggerService } from 'src/common/helpers/winston.logger';
import { Test, TestSchema } from 'src/database/models/test.schema';
import { BelbinService } from './belbin.service';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Test.name, schema: TestSchema },
      { name: Role.name, schema: RoleSchema },
    ]),
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1d' },
    }),
  ],
  controllers: [UserController],
  providers: [UserService, LoggerService, BelbinService],
})
export class UserModule { }

