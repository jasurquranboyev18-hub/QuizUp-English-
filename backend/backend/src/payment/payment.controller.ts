import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaymentService } from './payment.service';
import { CreatePaymentDto, PaymeCallbackDto, ClickCallbackDto } from './dto/payment.dto';

@ApiTags('Payment')
@Controller('payment')
export class PaymentController {
  constructor(private readonly svc: PaymentService) {}

  @Get('plans')
  getPlans() { return this.svc.getPlans(); }

  @Get('status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  getStatus(@Request() req: any) { return this.svc.getStatus(req.user.id); }

  @Post('payme/:plan')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  createPayme(@Param('plan') plan: string, @Request() req: any) {
    return this.svc.createPaymeLink(req.user.id, plan);
  }

  @Post('click/:plan')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  createClick(@Param('plan') plan: string, @Request() req: any) {
    return this.svc.createClickLink(req.user.id, plan);
  }

  @Post('payme/callback')
  paymeCallback(@Body() body: PaymeCallbackDto) { return this.svc.handlePaymeCallback(body); }

  @Post('click/callback')
  clickCallback(@Body() body: ClickCallbackDto) { return this.svc.handleClickCallback(body); }
}
