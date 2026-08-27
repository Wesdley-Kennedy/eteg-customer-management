import {
  IsEmail,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform, type TransformFnParams } from 'class-transformer';
import {
  IsValidCpf,
  normalizeCpf,
} from '../../common/validators/cpf.validator.js';

export class UpdateCustomerDto {
  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'Nome completo deve ter pelo menos 3 caracteres' })
  @MaxLength(120, {
    message: 'Nome completo deve ter no máximo 120 caracteres',
  })
  fullName!: string;

  @IsOptional()
  @Transform((params: TransformFnParams): unknown => {
    const value: unknown = params.value;
    return typeof value === 'string' ? normalizeCpf(value) : value;
  })
  @IsValidCpf({ message: 'CPF inválido' })
  cpf!: string;

  @IsOptional()
  @IsEmail({}, { message: 'E-mail inválido' })
  email!: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000, {
    message: 'Observações devem ter no máximo 1000 caracteres',
  })
  observations!: string;

  @IsOptional()
  @IsUUID(undefined, { message: 'Cor inválida' })
  colorId!: string;
}
