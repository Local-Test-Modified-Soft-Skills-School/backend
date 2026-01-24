import { IsArray, IsNumber, Min } from 'class-validator';
import { Types } from 'mongoose';

export class GenerateFocusGroupDto {
  @IsArray()
  targetIds: Types.ObjectId[]; 

  @IsNumber()
  @Min(1)
  count: number;

  selectionType: 'softSkills' | 'characteristics'; 
}

export class FocusGroupUserDto {
  _id: Types.ObjectId;
  firstName: string;
  lastName: string;
  email: string;
  score: number;
}

export class FocusGroupResponseDto {
  users: FocusGroupUserDto[];
}
