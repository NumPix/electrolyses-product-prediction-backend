import { ApiProperty } from '@nestjs/swagger';
export class UserDto {
  @ApiProperty()
  id: number;
  @ApiProperty()
  displayName: string;
}

export class UserMessageDto {
  @ApiProperty()
  message: string;
}
