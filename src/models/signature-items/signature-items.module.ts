import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SignatureItems, SignatureItemsSchema } from './signature-items.schema';
import { SignatureItemsService } from './signature-items.service';
import { SignatureItemsController } from './signature-items.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SignatureItems.name, schema: SignatureItemsSchema },
    ]),
  ],
  controllers: [SignatureItemsController],
  providers: [SignatureItemsService],
  exports: [SignatureItemsService],
})
export class SignatureItemsModule {}


