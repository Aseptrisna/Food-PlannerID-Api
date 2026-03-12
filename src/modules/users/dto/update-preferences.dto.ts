import { IsArray, IsOptional, IsString } from 'class-validator';

export class UpdatePreferencesDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  disliked_foods?: string[];

  @IsOptional()
  @IsString()
  telegram_id?: string;
}
