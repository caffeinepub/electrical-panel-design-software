import { useListUsers, useAssignUserRole } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users } from 'lucide-react';
import { Role } from '../backend';
import UsersTable from '../components/admin/UsersTable';

export default function AdminUsersPage() {
  const { data: users = [], isLoading } = useListUsers();
  const assignRole = useAssignUserRole();

  const handleRoleChange = async (userId: string, role: 'admin' | 'staff') => {
    try {
      await assignRole.mutateAsync({
        user: { toText: () => userId } as any,
        role: role === 'admin' ? Role.admin : Role.staff,
      });
    } catch (error) {
      console.error('Failed to assign role:', error);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
        <p className="text-muted-foreground">Manage user roles and permissions</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Users
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
            </div>
          ) : (
            <UsersTable users={users} onRoleChange={handleRoleChange} isUpdating={assignRole.isPending} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
