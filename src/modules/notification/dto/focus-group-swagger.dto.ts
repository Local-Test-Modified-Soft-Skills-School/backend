import { ApiProperty } from '@nestjs/swagger';

export class GenerateFocusGroupRequest {
  @ApiProperty({
    description: 'Array of target IDs (soft skills or characteristics)',
    type: [String],
    example: ['507f1f77bcf86cd799439011'],
  })
  targetIds: string[];

  @ApiProperty({
    description: 'Number of participants to recommend',
    type: Number,
    example: 10,
  })
  count: number;

  @ApiProperty({
    description: 'Selection type: by soft skills or characteristics',
    enum: ['softSkills', 'characteristics'],
    example: 'softSkills',
  })
  selectionType: 'softSkills' | 'characteristics';
}

export class FocusGroupUser {
  @ApiProperty({
    description: 'User ID',
    type: String,
  })
  _id: string;

  @ApiProperty({
    description: 'User first name',
    type: String,
  })
  firstName: string;

  @ApiProperty({
    description: 'User last name',
    type: String,
  })
  lastName: string;

  @ApiProperty({
    description: 'User email',
    type: String,
  })
  email: string;

  @ApiProperty({
    description: 'Aggregated score for selected criteria (lower is better)',
    type: Number,
  })
  score: number;
}

export class GenerateFocusGroupResponse {
  @ApiProperty({
    description: 'Recommended users sorted by lowest score',
    type: [FocusGroupUser],
  })
  users: FocusGroupUser[];
}
