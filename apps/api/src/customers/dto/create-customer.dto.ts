import {
  IsEmail,
  MaxLength,
  MinLength,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { Transform, type TransformFnParams } from 'class-transformer';
import {
  IsValidCpf,
  normalizeCpf,
} from '../../common/validators/cpf.validator.js';

export class CreateCustomerDto {
  @IsString()
  @IsNotEmpty({ message: 'Nome completo é obrigatório' })
  @MinLength(3, { message: 'Nome completo deve ter pelo menos 3 caracteres' })
  @MaxLength(120, {
    message: 'Nome completo deve ter no máximo 120 caracteres',
  })
  fullName!: string;

  @Transform((params: TransformFnParams): unknown => {
    const value: unknown = params.value;
    return typeof value === 'string' ? normalizeCpf(value) : value;
  })
  @IsValidCpf({ message: 'CPF inválido' })
  cpf!: string;

  @IsEmail({}, { message: 'E-mail inválido' })
  email!: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000, {
    message: 'Observações devem ter no máximo 1000 caracteres',
  })
  observations?: string;

  @IsUUID(undefined, { message: 'Cor inválida' })
  colorId!: string;
}
