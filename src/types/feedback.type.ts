import { Types } from 'mongoose';

export type Feedback = {
  _id: Types.ObjectId;
  testId: string;
  userId: string;
  authorId: string;
  title?: string;
  author: string;
  message: string;
  created_at: Date;
};
