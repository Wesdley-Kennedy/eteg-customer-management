import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCpf } from "@/lib/cpf";
import type { Customer } from "@/types/customer";

interface CustomerTableProps {
  customers: Customer[];
  onEdit: (customer: Customer) => void;
  onDelete: (id: string) => Promise<void>;
}

export function CustomerTable({
  customers,
  onEdit,
  onDelete,
}: CustomerTableProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(id: string) {
    try {
      setDeletingId(id);
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Clientes cadastrados ({customers.length})</CardTitle>
      </CardHeader>

      <CardContent>
        {customers.length === 0 ? (
          <div className="rounded-md border border-dashed py-12 text-center text-sm text-muted-foreground">
            Nenhum cliente cadastrado.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>CPF</TableHead>
                <TableHead>Cor</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {customers.map((customer) => {
                const isDeleting = deletingId === customer.id;

                return (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{customer.fullName}</span>
                        <span className="text-sm text-muted-foreground">
                          {customer.email}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>{formatCpf(customer.cpf)}</TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="size-3 rounded-full border"
                          style={{ backgroundColor: customer.color.hex }}
                        />
                        {customer.color.name}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Editar ${customer.fullName}`}
                          disabled={isDeleting}
                          onClick={() => onEdit(customer)}
                        >
                          <Pencil className="size-4" />
                        </Button>

                        <AlertDialog>
                          <AlertDialogTrigger
                            render={
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Excluir ${customer.fullName}`}
                                disabled={isDeleting}
                              />
                            }
                          >
                            <Trash2 className="size-4" />
                          </AlertDialogTrigger>

                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Excluir cliente?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                O cliente <strong>{customer.fullName}</strong>{" "}
                                será removido permanentemente.
                              </AlertDialogDescription>
                            </AlertDialogHeader>

                            <AlertDialogFooter>
                              <AlertDialogCancel disabled={isDeleting}>
                                Cancelar
                              </AlertDialogCancel>
                              <AlertDialogAction
                                variant="destructive"
                                disabled={isDeleting}
                                onClick={() => void handleDelete(customer.id)}
                              >
                                {isDeleting ? "Excluindo..." : "Excluir"}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
