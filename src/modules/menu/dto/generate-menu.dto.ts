import { IsOptional, IsArray, IsString } from 'class-validator';

export class GenerateMenuDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  disliked_foods?: string[];
}
