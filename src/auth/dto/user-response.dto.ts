import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';

export class UserResponseDto {
  @ApiProperty({ example: '665ab5a0fdf7c913c0d8e45c' })
  @Expose()
  @Transform(({ obj }) => obj._id.toString())
  _id: string;

  @ApiProperty({ example: 'John Doe' })
  @Expose()
  name: string;

  @ApiProperty({ example: 'user@example.com' })
  @Expose()
  email: string;

  @ApiProperty({ example: 'investor' })
  @Expose()
  type: string;

  @ApiProperty({ example: ['Football'] })
  @Expose()
  sports: any[];

  @ApiProperty({ example: ['Egypt'] })
  @Expose()
  countries: any[];
    //   @Expose()
  //   @Type(() => ProfileDto)
  //   profile: ProfileDto;

  // Include other fields you want to expose

  // No need to include @Exclude() since only the fields defined here will be serialized
}
