import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type MenuDocument = Menu & Document;

export class MealItem {
  @Prop({ required: true })
  menu: string;

  @Prop({ required: true })
  restaurant: string;

  @Prop({ required: true })
  address: string;

  @Prop({ required: true, type: Number })
  latitude: number;

  @Prop({ required: true, type: Number })
  longitude: number;
}

@Schema({ timestamps: true,versionKey: false })
export class Menu {
  @Prop({ required: true, type: Date, unique: true })
  date: Date;

  @Prop({ required: true, type: MealItem })
  breakfast: MealItem;

  @Prop({ required: true, type: MealItem })
  lunch: MealItem;

  @Prop({ required: true, type: MealItem })
  dinner: MealItem;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  generated_by: Types.ObjectId;

  @Prop({ default: Date.now })
  created_at: Date;
}

export const MenuSchema = SchemaFactory.createForClass(Menu);

// Index for efficient date queries
MenuSchema.index({ date: 1 });
