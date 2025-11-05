import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PaymentService } from './payment.service';

@ApiTags('Payment')
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('checkout')
  @ApiOperation({ 
    summary: 'Create Paymob payment intention and get checkout URL',
    description: 'Create Paymob payment intention and get checkout URL',
    tags: ['Payment'],
  })
  @ApiResponse({
    status: 200,
    description: 'Payment intention created successfully',
    type: String,
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        amount: { type: 'number', example: 10000, description: 'Amount in cents' },
        currency: { type: 'string', example: 'EGP' },
        method: { type: 'string', example: 'card', description: 'card | wallet (optional)' },
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              amount: { type: 'number' },
              description: { type: 'string' },
              quantity: { type: 'number' },
            },
          },
        },
        billing_data: {
          type: 'object',
          properties: {
            first_name: { type: 'string' },
            last_name: { type: 'string' },
            phone_number: { type: 'string' },
            email: { type: 'string' },
            apartment: { type: 'string' },
            street: { type: 'string' },
            building: { type: 'string' },
            city: { type: 'string' },
            country: { type: 'string', example: 'EGY' },
            floor: { type: 'string' },
            state: { type: 'string' },
          },
        },
        extras: { type: 'object' },
        special_reference: { type: 'string' },
      },
      required: ['amount', 'currency'],
    },
  })
  async createCheckout(@Body() body: any) {
    const url = await this.paymentService.createCheckoutUrl(body);
    return { checkoutUrl: url };
  }
}
