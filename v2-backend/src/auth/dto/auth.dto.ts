import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength, IsEnum, IsDateString } from 'class-validator';

export class LoginDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsNotEmpty()
  @IsString()
  motdepasse: string;
}

export class RegisterDto {
  @IsNotEmpty()
  @IsString()
  nom: string;

  @IsNotEmpty()
  @IsString()
  prenom: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsNotEmpty()
  @MinLength(8)
  motdepasse: string;

  @IsNotEmpty()
  @IsString()
  telephone: string;

  @IsNotEmpty()
  @IsString()
  adresse: string;

  @IsOptional()
  @IsEnum(['Homme', 'Femme', 'Autre'])
  genre?: string;

  @IsOptional()
  @IsDateString()
  date_naissance?: string;
}
