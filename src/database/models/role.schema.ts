import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type RoleDocument = HydratedDocument<Role>;

@Schema({ timestamps: true })
export class Role {
    @Prop({ required: true })
    name: string;

    @Prop({ required: true, unique: true })
    key: string;

    @Prop()
    description: string;

    @Prop({ type: [String], default: [] })
    permissions: string[];

    @Prop({ default: false })
    isSystem: boolean;

    @Prop({ default: true })
    isEditable: boolean;

    @Prop({ type: Types.ObjectId, ref: 'Role', default: null })
    inheritFrom: Types.ObjectId | null;
}

export const RoleSchema = SchemaFactory.createForClass(Role);
