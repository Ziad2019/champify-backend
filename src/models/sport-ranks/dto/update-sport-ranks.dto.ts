import { PartialType } from '@nestjs/mapped-types';
import { CreateSportRanksDto } from './sport-ranks.dto';

export class UpdateSportRanksDto extends PartialType(CreateSportRanksDto) {}
