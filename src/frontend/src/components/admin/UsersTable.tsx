import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Role } from '../../backend';
import type { User } from '../../backend';

interface UsersTableProps {
  users: User[];
  onRoleChange: (userId: string, role: 'admin' | 'staff') => void;
  isUpdating: boolean;
}

export default function UsersTable({ users, onRoleChange, isUpdating }: UsersTableProps) {
  if (users.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No users found</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Username</TableHead>
          <TableHead>User ID</TableHead>
          <TableHead>Role</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.userId.toString()}>
            <TableCell className="font-medium">{user.username}</TableCell>
            <TableCell className="font-mono text-xs text-muted-foreground">
              {user.userId.toString().slice(0, 20)}...
            </TableCell>
            <TableCell>
              <Select
                value={user.role === Role.admin ? 'admin' : 'staff'}
                onValueChange={(value) => onRoleChange(user.userId.toString(), value as 'admin' | 'staff')}
                disabled={isUpdating}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                </SelectContent>
              </Select>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
