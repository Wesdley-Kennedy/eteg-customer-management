import type { Color } from "@/types/color";
import type {
  CreateCustomer,
  Customer,
  UpdateCustomer,
} from "@/types/customer";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3003";

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      message?: string | string[];
    } | null;
    const message = Array.isArray(body?.message)
      ? body.message.join(", ")
      : body?.message;

    throw new Error(message ?? "Não foi possível concluir a solicitação.");
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export function getColors() {
  return apiRequest<Color[]>("/colors");
}

export function getCustomers() {
  return apiRequest<Customer[]>("/customers");
}

export function createCustomer(data: CreateCustomer) {
  return apiRequest<Customer>("/customers", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateCustomer(id: string, data: UpdateCustomer) {
  return apiRequest<Customer>(`/customers/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function deleteCustomer(id: string) {
  return apiRequest<void>(`/customers/${id}`, {
    method: "DELETE",
  });
}
