import { IsString, IsIn, IsOptional, IsNumber, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePaymentDto {
  @ApiProperty() @IsString() @IsIn(['monthly','quarterly','yearly']) plan: string;
}

// Tashqi provayderlar o'z formatida yuboradi - any ishlatish to'g'ri
export class PaymeCallbackDto {
  @ApiProperty({ required: false }) @IsOptional() @IsString() method?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsObject() params?: Record<string, any>;
}

export class ClickCallbackDto {
  @ApiProperty({ required: false }) @IsOptional() @IsNumber() payment_status?: number;
  @ApiProperty({ required: false }) @IsOptional() @IsString() merchant_trans_id?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsNumber() click_trans_id?: number;
}
