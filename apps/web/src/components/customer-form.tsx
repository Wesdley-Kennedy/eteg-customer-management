import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import type { CreateCustomer } from "@/types/customer";

interface CustomerFormProps {
  colors: Color[];
  onSubmit: (data: CreateCustomer) => Promise<void>;
}

export function CustomerForm({ colors, onSubmit }: CustomerFormProps) {
  const [fullName, setFullName] = useState("");
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState("");
  const [observations, setObservations] = useState("");
  const [colorId, setColorId] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setSaving(true);
      await onSubmit({
        fullName,
        cpf: normalizeCpf(cpf),
        email,
        observations: observations || undefined,
        colorId,
      });

      setFullName("");
      setCpf("");
      setEmail("");
      setObservations("");
      setColorId("");
    } catch {
      // O componente pai apresenta o erro e os campos permanecem preenchidos.
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Novo cliente</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="fullName">Nome completo</Label>
            <Input
              id="fullName"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="João da Silva"
              minLength={3}
              maxLength={120}
              required
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="cpf">CPF</Label>
              <Input
                id="cpf"
                value={cpf}
                onChange={(event) => setCpf(formatCpf(event.target.value))}
                placeholder="000.000.000-00"
                inputMode="numeric"
                maxLength={14}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="cliente@email.com"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Cor</Label>
            <Select
              value={colorId}
              onValueChange={(value) => setColorId(value ?? "")}
              required
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione uma cor">
                  {(value: string | null) => {
                    const selectedColor = colors.find(
                      (color) => color.id === value,
                    );

                    return selectedColor ? (
                      <span className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="size-3 rounded-full border"
                          style={{ backgroundColor: selectedColor.hex }}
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
                        style={{ backgroundColor: color.hex }}
                      />
                      {color.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="observations">Observações</Label>
            <Textarea
              id="observations"
              value={observations}
              onChange={(event) => setObservations(event.target.value)}
              placeholder="Informações adicionais..."
              maxLength={1000}
            />
          </div>

          <Button type="submit" disabled={saving || !colorId}>
            {saving ? "Salvando..." : "Cadastrar cliente"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
