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

export class MealTimeMenu {
  @Prop({ required: true, type: MealItem })
  main: MealItem;

  @Prop({ required: true, type: [MealItem] })
  alternatives: MealItem[];
}

@Schema({ timestamps: true, versionKey: false })
export class Menu {
  @Prop({ required: true, type: Date, unique: true })
  date: Date;

  @Prop({ required: true, type: MealTimeMenu })
  breakfast: MealTimeMenu;

  @Prop({ required: true, type: MealTimeMenu })
  lunch: MealTimeMenu;

  @Prop({ required: true, type: MealTimeMenu })
  dinner: MealTimeMenu;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  generated_by: Types.ObjectId;

  @Prop({ default: Date.now })
  created_at: Date;
}

export const MenuSchema = SchemaFactory.createForClass(Menu);

// Index for efficient date queries
MenuSchema.index({ date: 1 });
