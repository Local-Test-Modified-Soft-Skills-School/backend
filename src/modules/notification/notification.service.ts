import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import {
  CreateNotificationDto,
  UpdateNotificationDto,
} from './dto/notification.dto';
import { Notification } from 'src/types/notification.type';
import { InjectModel } from '@nestjs/mongoose';
import { Notification as NotificationDB } from 'src/database/models/notification.schema';
import { Model, Types } from 'mongoose';
import { User as UserDB } from 'src/database/models/user.schema';
import { LoggerService } from 'src/common/helpers/winston.logger';
import { findByIdDto } from 'src/common/dto/findById.dto';
import { deleteByIdDto } from 'src/common/dto/deleteById.dto';
import { Observable, Subject } from 'rxjs';
import { SoftSkill } from 'src/database/models/soft-skill.schema';
import { Characteristic } from 'src/database/models/characteristic.schema';
import { GenerateFocusGroupDto, FocusGroupResponseDto } from './dto/focus-group.dto';

@Injectable()
export class NotificationService {
  private notificationSubject = new Subject<Notification>();

  constructor(
    @InjectModel(NotificationDB.name)
    private readonly notificationModel: Model<NotificationDB>,
    @InjectModel(UserDB.name)
    private readonly userModel: Model<UserDB>,
    @InjectModel(SoftSkill.name)
    private readonly softSkillModel: Model<SoftSkill>,
    @InjectModel(Characteristic.name)
    private readonly characteristicModel: Model<Characteristic>,
    private readonly logger: LoggerService,
  ) { }

  async create(
    ownerId: string,
    body: CreateNotificationDto,
  ): Promise<Notification> {
    const { studentIds } = body;

    for (const studentId of studentIds) {
      await this.checkStudentExists(studentId);
    }

    const notification = new this.notificationModel({
      ...body,
      ownerId,
      status: 'unread',
      created_at: new Date(),
      updated_at: null,
    });

    const savedNotification = await notification.save();

    for (const studentId of studentIds) {
      await this.addNotificationToUser(studentId, savedNotification);
    }

    this.notificationSubject.next(savedNotification);

    return savedNotification;
  }

  async checkStudentExists(id: string): Promise<void> {
    const fetchedUser = await this.userModel.findById(new Types.ObjectId(id));

    if (!fetchedUser) {
      throw new HttpException('Student not found', HttpStatus.NOT_FOUND);
    }
  }

  async addNotificationToUser(
    studentId: string,
    notification: Notification,
  ): Promise<void> {
    await this.userModel.findByIdAndUpdate(
      new Types.ObjectId(studentId),
      {
        $push: {
          notifications: {
            $each: [notification],
            $position: 0,
          },
        },
      },
      { new: true },
    );
  }

  async getAll(): Promise<Notification[]> {
    const fetchedNotifications = await this.notificationModel.find({});

    if (fetchedNotifications.length === 0) {
      this.logger.error('Items not found');
      throw new HttpException('Items not found', HttpStatus.NOT_FOUND);
    }

    return fetchedNotifications;
  }

  async getAllUsersNotifications(
    userId: string,
    pageSize: number,
    pageNumber: number,
  ): Promise<Notification[]> {
    const skip = (pageNumber - 1) * pageSize;

    const limit = pageSize;

    const fetchedUser: any = await this.userModel
      .findById(userId)
      .select({ notifications: { $slice: [skip, limit] } });

    if (!fetchedUser) {
      this.logger.error('User not found');
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    return fetchedUser.notifications;
  }

  async get(notificationId: findByIdDto): Promise<Notification> {
    const { id } = notificationId;

    const fetchedNotification = await this.notificationModel.findById(id);

    if (!fetchedNotification) {
      throw new HttpException('Notification not found', HttpStatus.NOT_FOUND);
    }

    return fetchedNotification;
  }

  async delete(notificationId: deleteByIdDto): Promise<Notification> {
    const { id } = notificationId;

    const deletedNotification = await this.notificationModel.findByIdAndDelete(
      id,
    );

    if (!deletedNotification) {
      this.logger.error('Notification not found');
      throw new HttpException('Notification not found', HttpStatus.NOT_FOUND);
    }

    return deletedNotification;
  }

  async update(
    notificationId: findByIdDto,
    body: UpdateNotificationDto,
  ): Promise<Notification> {
    const { id } = notificationId;

    const updatedNotification = await this.notificationModel.findByIdAndUpdate(
      id,
      body,
      { new: true },
    );

    if (!updatedNotification) {
      this.logger.error('Notification not found');
      throw new HttpException('Notification not found', HttpStatus.NOT_FOUND);
    }

    const updateFields = {};
    for (const key of Object.keys(body)) {
      updateFields[`notifications.$.${key}`] = body[key];
    }

    if (Object.keys(updateFields).length > 0) {
      await this.userModel.updateMany(
        { 'notifications._id': new Types.ObjectId(id as string) },
        { $set: updateFields }
      );
    }

    return updatedNotification;
  }

  async generateFocusGroup(body: GenerateFocusGroupDto): Promise<FocusGroupResponseDto> {
    const { targetIds, count, selectionType } = body;

    let characteristicIds = new Set<string>();

    if (selectionType === 'softSkills') {
      const softSkills = await this.softSkillModel.find({
        _id: { $in: targetIds.map(id => new Types.ObjectId(id as any)) },
      });

      if (softSkills.length === 0) {
        throw new HttpException('Soft skills not found', HttpStatus.NOT_FOUND);
      }

      softSkills.forEach(softSkill => {
        if (softSkill.characteristics) {
          softSkill.characteristics.forEach(char => {
            characteristicIds.add(char.characteristicId.toString());
          });
        }
      });
    } else {
      characteristicIds = new Set(targetIds.map(id => id.toString()));
    }

    if (characteristicIds.size === 0) {
      throw new HttpException(
        'No characteristics found for selected criteria',
        HttpStatus.BAD_REQUEST,
      );
    }

    const users = await this.userModel.find({
      tests: { $exists: true, $ne: [] },
    });

    const userScores = users.map(user => {
      let totalScore = 0;

      if (user.tests && Array.isArray(user.tests)) {
        user.tests.forEach((test: any) => {
          if (test.results && test.results.characteristics) {
            test.results.characteristics.forEach((char: any) => {
              if (characteristicIds.has(char.characteristicId.toString())) {
                totalScore += char.points || 0;
              }
            });
          }
        });
      }

      return {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        score: totalScore,
      };
    });

    const usersWithScores = userScores.filter(user => user.score > 0);

    const recommendedUsers = usersWithScores
      .sort((a, b) => a.score - b.score)
      .slice(0, count);

    this.logger.info(`Generated focus group (${selectionType}): ${recommendedUsers.length} users`);

    return { users: recommendedUsers };
  }

  streamNotifications(): Observable<any> {
    return new Observable((observer) => {
      const subscription = this.notificationSubject.subscribe(
        (notification: any) => {
          observer.next({
            data: {
              ...notification.toObject ? notification.toObject() : notification,
              studentIds: notification.studentIds || [],
            },
            id: notification._id.toString(),
            event: 'notification',
          });
        },
      );

      return () => subscription.unsubscribe();
    });
  }
}
