import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Subscription,
  SubscriptionDocument,
} from './schemas/subscription.schema';

@Injectable()
export class SubscriptionsService {
  private readonly logger = new Logger(SubscriptionsService.name);

  constructor(
    @InjectModel(Subscription.name)
    private subscriptionModel: Model<SubscriptionDocument>,
  ) {}

  async createOrUpdate(
    userId: string,
    emailNotification: boolean,
    telegramNotification: boolean,
  ): Promise<SubscriptionDocument> {
    const userObjectId = new Types.ObjectId(userId);

    const subscription = await this.subscriptionModel.findOneAndUpdate(
      { user_id: userObjectId },
      {
        email_notification: emailNotification,
        telegram_notification: telegramNotification,
        updated_at: new Date(),
      },
      { upsert: true, returnDocument: 'after' },
    );

    this.logger.log(`Subscription updated for user ${userId}`);
    return subscription;
  }

  async getByUserId(userId: string): Promise<SubscriptionDocument | null> {
    const userObjectId = new Types.ObjectId(userId);
    return this.subscriptionModel.findOne({ user_id: userObjectId }).exec();
  }

  async getUsersWithEmailNotifications(): Promise<SubscriptionDocument[]> {
    return this.subscriptionModel
      .find({ email_notification: true })
      .populate('user_id')
      .exec();
  }

  async getUsersWithTelegramNotifications(): Promise<SubscriptionDocument[]> {
    return this.subscriptionModel
      .find({ telegram_notification: true })
      .populate('user_id')
      .exec();
  }

  async toggleEmailNotification(userId: string): Promise<SubscriptionDocument> {
    const userObjectId = new Types.ObjectId(userId);
    const subscription = await this.subscriptionModel.findOne({
      user_id: userObjectId,
    });

    if (subscription) {
      subscription.email_notification = !subscription.email_notification;
      subscription.updated_at = new Date();
      return subscription.save();
    }

    // Create new subscription with email enabled
    const newSubscription = new this.subscriptionModel({
      user_id: userObjectId,
      email_notification: true,
      telegram_notification: false,
    });

    return newSubscription.save();
  }

  async toggleTelegramNotification(
    userId: string,
  ): Promise<SubscriptionDocument> {
    const userObjectId = new Types.ObjectId(userId);
    const subscription = await this.subscriptionModel.findOne({
      user_id: userObjectId,
    });

    if (subscription) {
      subscription.telegram_notification = !subscription.telegram_notification;
      subscription.updated_at = new Date();
      return subscription.save();
    }

    // Create new subscription with telegram enabled
    const newSubscription = new this.subscriptionModel({
      user_id: userObjectId,
      email_notification: false,
      telegram_notification: true,
    });

    return newSubscription.save();
  }
}
