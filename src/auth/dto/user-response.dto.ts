// user-response.dto.ts

import { Exclude, Expose, Type } from 'class-transformer';
// import { ProfileDto } from './profile.dto';

export class UserResponseDto {
  @Expose()
  _id: string;

  @Expose()
  userName: string;

  @Expose()
  email: string;

  //   @Expose()
  //   @Type(() => ProfileDto)
  //   profile: ProfileDto;

  // Include other fields you want to expose

  // No need to include @Exclude() since only the fields defined here will be serialized
}
