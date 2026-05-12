import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useUsersQuery, useCreateUserMutation, useUpdateUserMutation, useDeleteUserMutation } from '@/api/usersApi';
import { usePagination } from '@/hooks/usePagination';
import { TablePagination } from '@/components/TablePagination';
import { User, UserRole, ROLE_LABELS } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Pencil, UserX, UserCheck, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

const UsersPage = () => {
  const { user: currentUser } = useAuth();
  const { data: users = [], isLoading, isError, refetch } = useUsersQuery();
  const createUser = useCreateUserMutation();
  const updateUser = useUpdateUserMutation();
  const deleteUser = useDeleteUserMutation();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<User> & { password?: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const saving = createUser.isPending || updateUser.isPending;

  const { currentPage, totalPages, paginatedItems, goToPage } = usePagination(users, 10);

  const openAdd = () => {
    setEditing({ username: '', role: 'cashier' as UserRole, status: 'active', password: '' });
    setDialogOpen(true);
  };
  const openEdit = (u: User) => {
    setEditing({ ...u, password: '' });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!editing?.username || !editing.role) {
      toast.error('Username and role required');
      return;
    }
    if (editing.id) {
      const payload: { username?: string; role?: string; status?: string; password?: string } = {
        username: editing.username.trim(),
        role: editing.role,
        status: editing.status ?? 'active',
      };
      if (editing.password && editing.password.length > 0) payload.password = editing.password;
      try {
        const updated = await updateUser.mutateAsync({ id: editing.id, payload });
        if (updated) {
          toast.success('User updated');
          setDialogOpen(false);
        }
      } catch {
        toast.error('Failed to update user');
      }
    } else {
      if (!editing.password || editing.password.length < 6) {
        toast.error('Password required (min 6 characters)');
        return;
      }
      try {
        const created = await createUser.mutateAsync({
          username: editing.username.trim(),
          password: editing.password,
          role: editing.role,
          status: editing.status ?? 'active',
        });
        if (created) {
          toast.success('User added');
          setDialogOpen(false);
        }
      } catch {
        toast.error('Failed to add user (username may already exist)');
      }
    }
  };

  const toggleStatus = async (u: User) => {
    const newStatus = u.status === 'active' ? 'inactive' : 'active';
    try {
      const updated = await updateUser.mutateAsync({ id: u.id, payload: { status: newStatus } });
      if (updated) toast.success('Status updated');
    } catch {
      toast.error('Failed to update status');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const ok = await deleteUser.mutateAsync(deleteTarget.id);
      if (ok) {
        toast.success('User deleted');
        setDeleteTarget(null);
      }
    } catch {
      toast.error('Failed to delete (cannot delete yourself?)');
      setDeleteTarget(null);
    }
  };

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12">
        <p className="text-sm text-muted-foreground">Failed to load users</p>
        <Button variant="outline" onClick={() => refetch()} className="rounded-xl">Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button onClick={openAdd} className="rounded-xl" disabled={isLoading}><Plus className="mr-1.5 h-4 w-4" /> Add User</Button>
      </div>

      <div className="card-panel">
        <div className="table-wrapper-scroll">
        <table className="data-table">
          <thead><tr>
            <th>Username</th><th>Role</th><th>Status</th><th>Actions</th>
          </tr></thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td><div className="flex items-center gap-3"><Skeleton className="h-8 w-8 rounded-full" /><Skeleton className="h-4 w-28" /></div></td>
                  <td><Skeleton className="h-5 w-20 rounded-md" /></td>
                  <td><Skeleton className="h-4 w-14" /></td>
                  <td><Skeleton className="h-8 w-24 rounded-lg" /></td>
                </tr>
              ))
            ) : (
            paginatedItems.map((u) => (
              <tr key={u.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary uppercase">
                      {u.username.charAt(0)}
                    </div>
                    <span className="font-semibold">{u.username}</span>
                  </div>
                </td>
                <td><Badge variant="secondary" className="text-[10px] font-semibold">{ROLE_LABELS[u.role]}</Badge></td>
                <td>
                  <span className={u.status === 'active' ? 'status-normal' : 'status-danger'}>{u.status}</span>
                </td>
                <td>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => openEdit(u)}><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => toggleStatus(u)} title={u.status === 'active' ? 'Deactivate' : 'Activate'}>
                      {u.status === 'active' ? <UserX className="h-3.5 w-3.5 text-destructive" /> : <UserCheck className="h-3.5 w-3.5 text-primary" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-lg text-destructive hover:text-destructive"
                      onClick={() => setDeleteTarget(u)}
                      disabled={currentUser?.id === u.id}
                      title={currentUser?.id === u.id ? 'Cannot delete yourself' : 'Delete user'}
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
        <TablePagination currentPage={currentPage} totalPages={totalPages} totalItems={users.length} onPageChange={goToPage} />
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing?.id ? 'Edit User' : 'Add User'}</DialogTitle></DialogHeader>
          {editing && (
            <div className="grid gap-4 pt-2">
              <div><Label>Username *</Label><Input className="mt-1.5 rounded-xl" value={editing.username} onChange={e => setEditing({ ...editing, username: e.target.value })} autoComplete="off" /></div>
              {!editing.id && <div><Label>Password *</Label><Input type="password" className="mt-1.5 rounded-xl" placeholder="Min 6 characters" value={editing.password ?? ''} onChange={e => setEditing({ ...editing, password: e.target.value })} autoComplete="new-password" /></div>}
              {editing.id && <div><Label>New password (leave blank to keep)</Label><Input type="password" className="mt-1.5 rounded-xl" placeholder="Optional" value={editing.password ?? ''} onChange={e => setEditing({ ...editing, password: e.target.value })} autoComplete="new-password" /></div>}
              <div>
                <Label>Role *</Label>
                <Select value={editing.role} onValueChange={v => setEditing({ ...editing, role: v as UserRole })}>
                  <SelectTrigger className="mt-1.5 rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="cashier">Cashier</SelectItem>
                    <SelectItem value="inventory_manager">Inventory Manager</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={editing.status ?? 'active'} onValueChange={v => setEditing({ ...editing, status: v as 'active' | 'inactive' })}>
                  <SelectTrigger className="mt-1.5 rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleSave} className="mt-2 rounded-xl" disabled={saving}>{saving ? 'Saving…' : 'Save User'}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete user</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to delete {deleteTarget?.username}? This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default UsersPage;
