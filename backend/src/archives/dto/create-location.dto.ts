import { IsNotEmpty, IsString } from 'class-validator';

export class CreateLocationDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsString()
  cabinet: string;

  @IsNotEmpty()
  @IsString()
  shelf: string;

  @IsNotEmpty()
  @IsString()
  box: string;
}


