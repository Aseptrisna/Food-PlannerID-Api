import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SubscriptionDocument = Subscription & Document;

@Schema({ timestamps: true, versionKey: false })
export class Subscription {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User', unique: true })
  user_id: Types.ObjectId;

  @Prop({ default: true })
  email_notification: boolean;

  @Prop({ default: false })
  telegram_notification: boolean;

  @Prop({ default: Date.now })
  created_at: Date;

  @Prop({ default: Date.now })
  updated_at: Date;
}

export const SubscriptionSchema = SchemaFactory.createForClass(Subscription);

// Index for efficient user queries
SubscriptionSchema.index({ user_id: 1 });
SubscriptionSchema.index({ email_notification: 1 });
SubscriptionSchema.index({ telegram_notification: 1 });
