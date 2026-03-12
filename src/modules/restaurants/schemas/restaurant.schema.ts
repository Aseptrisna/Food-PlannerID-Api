import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type RestaurantDocument = Restaurant & Document;

@Schema({ timestamps: true, versionKey: false })
export class Restaurant {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  address: string;

  @Prop({ required: true, default: 'Bandar Lampung' })
  city: string;

  @Prop({ required: true, type: Number })
  latitude: number;

  @Prop({ required: true, type: Number })
  longitude: number;

  @Prop({ type: [String], default: [] })
  cuisine_types: string[];

  @Prop({ default: true })
  is_active: boolean;

  @Prop({ default: Date.now })
  created_at: Date;
}

export const RestaurantSchema = SchemaFactory.createForClass(Restaurant);

// Index for geospatial queries
RestaurantSchema.index({ latitude: 1, longitude: 1 });
RestaurantSchema.index({ city: 1 });
