import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../components/ui/alert-dialog';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, Users } from 'lucide-react';

export default function RoleManagementPage() {
  const [roles, setRoles] = useState([]);

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  const handleCreateRole = () => {
    if (!formData.name.trim()) {
      toast.error('Vui lòng nhập tên vai trò');
      return;
    }

    const newRole = {
      id: Math.random().toString(36).substr(2, 9),
      name: formData.name,
      description: formData.description,
      userCount: 0,
      permissions: [],
      createdAt: new Date().toISOString().split('T')[0],
    };

    setRoles([...roles, newRole]);
    toast.success('Vai trò được tạo thành công');
    setCreateDialogOpen(false);
    setFormData({ name: '', description: '' });
  };

  const handleUpdateRole = () => {
    if (!formData.name.trim()) {
      toast.error('Vui lòng nhập tên vai trò');
      return;
    }

    const updatedRoles = roles.map(role =>
      role.id === selectedRole.id
        ? { ...role, name: formData.name, description: formData.description }
        : role
    );

    setRoles(updatedRoles);
    toast.success('Vai trò được cập nhật thành công');
    setEditDialogOpen(false);
    setSelectedRole(null);
    setFormData({ name: '', description: '' });
  };

  const handleDeleteRole = () => {
    if (selectedRole.userCount > 0) {
      toast.error('Không thể xóa vai trò đang được sử dụng');
      return;
    }

    setRoles(roles.filter(role => role.id !== selectedRole.id));
    toast.success('Vai trò được xóa thành công');
    setDeleteDialogOpen(false);
    setSelectedRole(null);
  };

  const openEditDialog = (role) => {
    setSelectedRole(role);
    setFormData({ name: role.name, description: role.description });
    setEditDialogOpen(true);
  };

  const openDeleteDialog = (role) => {
    setSelectedRole(role);
    setDeleteDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Quản Lý Vai Trò</h1>
          <p className="text-gray-600 mt-2">Tạo, cập nhật và quản lý vai trò trong hệ thống</p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-amber-600 hover:bg-amber-700">
              <Plus className="h-4 w-4 mr-2" />
              Tạo Vai Trò Mới
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tạo Vai Trò Mới</DialogTitle>
              <DialogDescription>
                Thêm vai trò mới vào hệ thống
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Tên Vai Trò</label>
                <Input
                  placeholder="e.g., Supervisor"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Mô Tả</label>
                <Input
                  placeholder="Mô tả vai trò..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                  Hủy
                </Button>
                <Button onClick={handleCreateRole} className="bg-amber-600 hover:bg-amber-700">
                  Tạo Vai Trò
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Tên</TableHead>
              <TableHead>Mô Tả</TableHead>
              <TableHead>Số Người Dùng</TableHead>
              <TableHead>Số Quyền</TableHead>
              <TableHead>Ngày Tạo</TableHead>
              <TableHead className="text-right">Hành Động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {roles.map((role) => (
              <TableRow key={role.id} className="hover:bg-gray-50">
                <TableCell className="font-medium">{role.name}</TableCell>
                <TableCell className="text-gray-600">{role.description}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="flex items-center w-fit">
                    <Users className="h-3 w-3 mr-1" />
                    {role.userCount}
                  </Badge>
                </TableCell>
                <TableCell>{role.permissions.length}</TableCell>
                <TableCell>{role.createdAt}</TableCell>
                <TableCell className="text-right flex gap-2 justify-end">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEditDialog(role)}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openDeleteDialog(role)}
                    className={role.userCount > 0 ? 'opacity-50 cursor-not-allowed' : ''}
                    disabled={role.userCount > 0}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Chỉnh Sửa Vai Trò</DialogTitle>
            <DialogDescription>
              Cập nhật thông tin vai trò {selectedRole?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Tên Vai Trò</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Mô Tả</label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                Hủy
              </Button>
              <Button onClick={handleUpdateRole} className="bg-amber-600 hover:bg-amber-700">
                Cập Nhật
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa Vai Trò</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc muốn xóa vai trò "{selectedRole?.name}"? Hành động này không thể hoàn tác.
              {selectedRole?.userCount > 0 && (
                <p className="text-red-600 mt-2 font-medium">
                  ⚠️ Vai trò này đang được {selectedRole.userCount} người dùng sử dụng. Vui lòng bỏ gán trước khi xóa.
                </p>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-3 justify-end">
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteRole}
              disabled={selectedRole?.userCount > 0}
              className="bg-red-600 hover:bg-red-700"
            >
              Xóa
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
