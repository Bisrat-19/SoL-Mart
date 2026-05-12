import { useState } from 'react';
import {
  useSuppliersQuery,
  useCreateSupplierMutation,
  useUpdateSupplierMutation,
  useDeleteSupplierMutation,
} from '@/api/suppliersApi';
import { usePagination } from '@/hooks/usePagination';
import { TablePagination } from '@/components/TablePagination';
import { Supplier } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

const emptySupplier = (): Partial<Supplier> => ({ name: '', phone: '', email: '', address: '' });

const SuppliersPage = () => {
  const { data: suppliers = [], isLoading, isError, refetch } = useSuppliersQuery();
  const createSupplier = useCreateSupplierMutation();
  const updateSupplier = useUpdateSupplierMutation();
  const deleteSupplier = useDeleteSupplierMutation();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<Supplier> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);

  const saving = createSupplier.isPending || updateSupplier.isPending;
  const { currentPage, totalPages, paginatedItems, goToPage } = usePagination(suppliers, 10);

  const openAdd = () => {
    setEditing(emptySupplier());
    setDialogOpen(true);
  };
  const openEdit = (s: Supplier) => {
    setEditing({ ...s });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!editing?.name?.trim() || !editing?.phone?.trim()) {
      toast.error('Name and phone are required');
      return;
    }
    if (editing.id) {
      try {
        const updated = await updateSupplier.mutateAsync({
          id: editing.id,
          payload: {
            name: editing.name.trim(),
            phone: editing.phone.trim(),
            email: editing.email?.trim() || undefined,
            address: editing.address?.trim() || undefined,
          },
        });
        if (updated) {
          toast.success('Supplier updated');
          setDialogOpen(false);
        }
      } catch {
        toast.error('Failed to update supplier');
      }
    } else {
      try {
        const created = await createSupplier.mutateAsync({
          name: editing.name.trim(),
          phone: editing.phone.trim(),
          email: editing.email?.trim() || undefined,
          address: editing.address?.trim() || undefined,
        });
        if (created) {
          toast.success('Supplier added');
          setDialogOpen(false);
        }
      } catch {
        toast.error('Failed to add supplier');
      }
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const ok = await deleteSupplier.mutateAsync(deleteTarget.id);
      if (ok) {
        toast.success('Supplier deleted');
        setDeleteTarget(null);
      }
    } catch {
      toast.error('Failed to delete supplier');
      setDeleteTarget(null);
    }
  };

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12">
        <p className="text-sm text-muted-foreground">Failed to load suppliers</p>
        <Button variant="outline" onClick={() => refetch()} className="rounded-xl">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button onClick={openAdd} className="rounded-xl" disabled={isLoading}>
          <Plus className="mr-1.5 h-4 w-4" /> Add Supplier
        </Button>
      </div>

      <div className="card-panel">
        <div className="table-wrapper-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td><Skeleton className="h-4 w-32" /></td>
                    <td><Skeleton className="h-4 w-24" /></td>
                    <td><Skeleton className="h-4 w-36" /></td>
                    <td><Skeleton className="h-4 w-40" /></td>
                    <td><Skeleton className="h-8 w-20 rounded-lg" /></td>
                  </tr>
                ))
              ) : (
                paginatedItems.map((s) => (
                  <tr key={s.id}>
                    <td className="font-semibold">{s.name}</td>
                    <td className="text-muted-foreground">{s.phone}</td>
                    <td className="text-muted-foreground">{s.email || '—'}</td>
                    <td className="text-muted-foreground">{s.address || '—'}</td>
                    <td>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg"
                          onClick={() => openEdit(s)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg text-destructive hover:text-destructive"
                          onClick={() => setDeleteTarget(s)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {!isLoading && (
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={suppliers.length}
          onPageChange={goToPage}
        />
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing?.id ? 'Edit Supplier' : 'Add Supplier'}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="grid gap-4 pt-2">
              <div>
                <Label>Supplier Name *</Label>
                <Input
                  className="mt-1.5 rounded-xl"
                  value={editing.name ?? ''}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  autoComplete="off"
                />
              </div>
              <div>
                <Label>Phone *</Label>
                <Input
                  className="mt-1.5 rounded-xl"
                  value={editing.phone ?? ''}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                  autoComplete="off"
                />
              </div>
              <div>
                <Label>Email</Label>
                <Input
                  className="mt-1.5 rounded-xl"
                  value={editing.email ?? ''}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                  autoComplete="off"
                />
              </div>
              <div>
                <Label>Address</Label>
                <Input
                  className="mt-1.5 rounded-xl"
                  value={editing.address ?? ''}
                  onChange={(e) => setEditing({ ...editing, address: e.target.value })}
                  autoComplete="off"
                />
              </div>
              <Button onClick={handleSave} className="mt-2 rounded-xl" disabled={saving}>
                {saving ? 'Saving…' : 'Save Supplier'}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete supplier</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {deleteTarget?.name}? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SuppliersPage;
