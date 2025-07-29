// user-response.dto.ts

import { Expose, Transform } from 'class-transformer';
// import { ProfileDto } from './profile.dto';

export class UserResponseDto {
  @Expose()
  @Transform(({ obj }) => obj._id.toString())
  _id: string;

  @Expose()
  name: string;

  @Expose()
  email: string;

  @Expose()
  type: string;

  @Expose()
  sports: any[];

  @Expose()
  countries: any[];

  //   @Expose()
  //   @Type(() => ProfileDto)
  //   profile: ProfileDto;

  // Include other fields you want to expose

  // No need to include @Exclude() since only the fields defined here will be serialized
}
