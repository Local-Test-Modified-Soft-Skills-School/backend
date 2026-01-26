import {
    IsArray,
    IsBoolean,
    IsMongoId,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';

export class CreateRoleDto {
    @IsString()
    @MinLength(2)
    @MaxLength(50)
    name: string;

    @IsString()
    @MinLength(2)
    @MaxLength(30)
    key: string;

    @IsOptional()
    @IsString()
    @MaxLength(200)
    description?: string;

    @IsArray()
    @IsString({ each: true })
    permissions: string[];

    @IsOptional()
    @IsMongoId()
    inheritFrom?: string;
}

export class UpdateRoleDto {
    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(50)
    name?: string;

    @IsOptional()
    @IsString()
    @MaxLength(200)
    description?: string;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    permissions?: string[];

    @IsOptional()
    @IsMongoId()
    inheritFrom?: string;
}
