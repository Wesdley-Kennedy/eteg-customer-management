import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  createCustomer,
  deleteCustomer,
  getColors,
  getCustomers,
  updateCustomer,
} from "@/api/api";
import { CustomerForm } from "@/components/customer-form";
import { CustomerTable } from "@/components/customer-table";
import { EditCustomerDialog } from "@/components/edit-customer-dialog";
import type { Color } from "@/types/color";
import type {
  CreateCustomer,
  Customer,
  UpdateCustomer,
} from "@/types/customer";

function App() {
  const [colors, setColors] = useState<Color[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [colorsData, customersData] = await Promise.all([
          getColors(),
          getCustomers(),
        ]);
        setColors(colorsData);
        setCustomers(customersData);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Erro ao carregar dados",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadData();
  }, []);

  async function handleCreate(data: CreateCustomer) {
    try {
      const customer = await createCustomer(data);
      setCustomers((current) => [customer, ...current]);
      toast.success("Cliente cadastrado com sucesso");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao cadastrar cliente",
      );
      throw error;
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteCustomer(id);
      setCustomers((current) =>
        current.filter((customer) => customer.id !== id),
      );
      toast.success("Cliente removido com sucesso");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao remover cliente",
      );
    }
  }

  function handleEdit(customer: Customer) {
    setEditingCustomer(customer);
    setEditOpen(true);
  }

  function handleEditOpenChange(open: boolean) {
    setEditOpen(open);

    if (!open) {
      setEditingCustomer(null);
    }
  }

  async function handleUpdate(id: string, data: UpdateCustomer) {
    try {
      const updatedCustomer = await updateCustomer(id, data);
      setCustomers((current) =>
        current.map((customer) =>
          customer.id === id ? updatedCustomer : customer,
        ),
      );
      toast.success("Cliente atualizado com sucesso");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao atualizar cliente",
      );
      throw error;
    }
  }

  return (
    <main className="min-h-screen bg-muted/30">
      <div className="mx-auto max-w-6xl space-y-8 px-6 py-10">
        <header>
          <p className="text-sm font-medium text-muted-foreground">
            ETEG · Teste técnico
          </p>
          <h1 className="text-3xl font-bold tracking-tight">
            Gestão de clientes
          </h1>
          <p className="mt-1 text-muted-foreground">
            Cadastre e gerencie seus clientes.
          </p>
        </header>

        {loading ? (
          <div className="text-sm text-muted-foreground">Carregando...</div>
        ) : (
          <div className="space-y-8">
            <CustomerForm colors={colors} onSubmit={handleCreate} />
            <CustomerTable
              customers={customers}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
            <EditCustomerDialog
              key={editingCustomer?.id ?? "no-customer"}
              customer={editingCustomer}
              colors={colors}
              open={editOpen}
              onOpenChange={handleEditOpenChange}
              onSubmit={handleUpdate}
            />
          </div>
        )}
      </div>
    </main>
  );
}

export default App;
