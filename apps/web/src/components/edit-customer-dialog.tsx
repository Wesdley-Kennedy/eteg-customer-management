import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatCpf, normalizeCpf } from "@/lib/cpf";

import type { Color } from "@/types/color";
import type { Customer, UpdateCustomer } from "@/types/customer";

interface EditCustomerDialogProps {
  customer: Customer | null;
  colors: Color[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (id: string, data: UpdateCustomer) => Promise<void>;
}

export function EditCustomerDialog({
  customer,
  colors,
  open,
  onOpenChange,
  onSubmit,
}: EditCustomerDialogProps) {
  const [fullName, setFullName] = useState(customer?.fullName ?? "");
  const [cpf, setCpf] = useState(formatCpf(customer?.cpf ?? ""));
  const [email, setEmail] = useState(customer?.email ?? "");
  const [observations, setObservations] = useState(
    customer?.observations ?? "",
  );
  const [colorId, setColorId] = useState(customer?.colorId ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!customer) return;

    try {
      setSaving(true);

      await onSubmit(customer.id, {
        fullName,
        cpf: normalizeCpf(cpf),
        email,
        observations,
        colorId,
      });

      onOpenChange(false);
    } catch {
      // O componente pai apresenta o erro e mantém o diálogo aberto.
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar cliente</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="edit-fullName">Nome completo</Label>

            <Input
              id="edit-fullName"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              minLength={3}
              maxLength={120}
              required
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="edit-cpf">CPF</Label>

              <Input
                id="edit-cpf"
                value={cpf}
                onChange={(event) => setCpf(formatCpf(event.target.value))}
                inputMode="numeric"
                maxLength={14}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-email">E-mail</Label>

              <Input
                id="edit-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Cor</Label>

            <Select
              value={colorId}
              onValueChange={(value) => setColorId(value ?? "")}
            >
              <SelectTrigger className="w-full">
                <SelectValue>
                  {(value: string | null) => {
                    const selectedColor = colors.find(
                      (color) => color.id === value,
                    );

                    return selectedColor ? (
                      <span className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="size-3 rounded-full border"
                          style={{
                            backgroundColor: selectedColor.hex,
                          }}
                        />
                        {selectedColor.name}
                      </span>
                    ) : (
                      "Selecione uma cor"
                    );
                  }}
                </SelectValue>
              </SelectTrigger>

              <SelectContent>
                {colors.map((color) => (
                  <SelectItem key={color.id} value={color.id}>
                    <div className="flex items-center gap-2">
                      <span
                        className="size-3 rounded-full border"
                        style={{
                          backgroundColor: color.hex,
                        }}
                      />

                      {color.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-observations">Observações</Label>

            <Textarea
              id="edit-observations"
              value={observations}
              onChange={(event) => setObservations(event.target.value)}
              maxLength={1000}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>

            <Button type="submit" disabled={saving}>
              {saving ? "Salvando..." : "Salvar alterações"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
