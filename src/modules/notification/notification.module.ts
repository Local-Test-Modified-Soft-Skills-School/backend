import { Module } from '@nestjs/common';
import { NotificationController } from './notification.controller';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Notification,
  NotificationSchema,
} from 'src/database/models/notification.schema';
import { NotificationService } from './notification.service';
import { User, UserSchema } from 'src/database/models/user.schema';
import { LoggerService } from 'src/common/helpers/winston.logger';
import { SoftSkill, SoftSkillSchema } from 'src/database/models/soft-skill.schema';
import { Characteristic, CharacteristicSchema } from 'src/database/models/characteristic.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Notification.name, schema: NotificationSchema },
      { name: User.name, schema: UserSchema },
      { name: SoftSkill.name, schema: SoftSkillSchema },
      { name: Characteristic.name, schema: CharacteristicSchema },
    ]),
  ],
  controllers: [NotificationController],
  providers: [NotificationService, LoggerService],
})
export class NotificationModule { }
