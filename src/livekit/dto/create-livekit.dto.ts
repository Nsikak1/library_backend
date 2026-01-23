import { IsNotEmpty, IsString, MinLength } from "class-validator";

export class CreateLivekitDto {

    @IsString()
    @IsNotEmpty()
    @MinLength(1)
    userId: string;


    @IsString()
    @IsNotEmpty()
    room: string;
}
