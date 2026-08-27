import type { Color } from "@/types/color";

export interface Customer {
  id: string;
  cpf: string;
  fullName: string;
  email: string;
  observations?: string | null;
  createdAt: string;
  colorId: string;
  color: Color;
}

export interface CreateCustomer {
  cpf: string;
  fullName: string;
  email: string;
  observations?: string;
  colorId: string;
}

export type UpdateCustomer = Partial<CreateCustomer>;
