import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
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
import { ArrowLeft, Edit2, RotateCcw, CheckCircle, XCircle, Trash2, Lock } from 'lucide-react';
import adminUserService from '../../services/adminUserService';

export default function UserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Dialog states
  const [assignRoleDialogOpen, setAssignRoleDialogOpen] = useState(false);
  const [resetPasswordDialogOpen, setResetPasswordDialogOpen] = useState(false);
  const [activateDialogOpen, setActivateDialogOpen] = useState(false);
  const [disableDialogOpen, setDisableDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
  // Action states
  const [activatingUser, setActivatingUser] = useState(false);
  const [disablingUser, setDisablingUser] = useState(false);
  const [deletingUser, setDeletingUser] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);
  const [assigningRole, setAssigningRole] = useState(false);
  
  // Form states
  const [selectedRole, setSelectedRole] = useState('');

  useEffect(() => {
    if (id) {
      fetchUserDetail();
    }
  }, [id]);

  const fetchUserDetail = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const response = await adminUserService.getUserDetail(id);
      if (response.success) {
        setUser(response.data);
      } else {
        toast.error(response.message || 'Lỗi tải thông tin người dùng');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi khi tải thông tin người dùng');
      navigate('/admin/users');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!id) return;
    try {
      setResettingPassword(true);
      const response = await adminUserService.resetPassword(id);
      if (response.success) {
        toast.success('Đặt lại mật khẩu thành công');
        setResetPasswordDialogOpen(false);
        fetchUserDetail();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi khi đặt lại mật khẩu');
    } finally {
      setResettingPassword(false);
    }
  };

  const handleActivateUser = async () => {
    if (!id) return;
    try {
      setActivatingUser(true);
      const response = await adminUserService.activateUser(id);
      if (response.success) {
        toast.success('Kích hoạt tài khoản thành công');
        setActivateDialogOpen(false);
        fetchUserDetail();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi khi kích hoạt tài khoản');
    } finally {
      setActivatingUser(false);
    }
  };

  const handleDisableUser = async () => {
    if (!id) return;
    try {
      setDisablingUser(true);
      const response = await adminUserService.disableUser(id);
      if (response.success) {
        toast.success('Vô hiệu hóa tài khoản thành công');
        setDisableDialogOpen(false);
        fetchUserDetail();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi khi vô hiệu hóa tài khoản');
    } finally {
      setDisablingUser(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!id) return;
    try {
      setDeletingUser(true);
      const response = await adminUserService.deleteUser(id);
      if (response.success) {
        toast.success('Xóa người dùng thành công');
        setDeleteDialogOpen(false);
        navigate('/admin/users');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi khi xóa người dùng');
    } finally {
      setDeletingUser(false);
    }
  };

  const handleAssignRole = async () => {
    if (!id || !selectedRole) return;
    try {
      setAssigningRole(true);
      const response = await adminUserService.assignRole(id, selectedRole);
      if (response.success) {
        toast.success('Chỉ định vai trò thành công');
        setAssignRoleDialogOpen(false);
        setSelectedRole('');
        fetchUserDetail();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi khi chỉ định vai trò');
    } finally {
      setAssigningRole(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      ACTIVE: { variant: 'default', text: 'Hoạt động' },
      INACTIVE: { variant: 'secondary', text: 'Vô hiệu hóa' },
      LOCKED: { variant: 'destructive', text: 'Bị khóa' },
      PENDING: { variant: 'outline', text: 'Đang chờ' },
    };

    const config = statusConfig[status] || { variant: 'secondary', text: status };
    return <Badge variant={config.variant}>{config.text}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">Không tìm thấy người dùng</p>
        <Button onClick={() => navigate('/admin/users')}>Quay lại danh sách</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/admin/users')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Quay lại
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{user.name}</h1>
          <p className="text-gray-600">{user.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Info Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Thông Tin Cá Nhân</h3>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Tên</p>
              <p className="text-lg font-semibold">{user.name}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Email</p>
              <p className="text-lg">{user.email}</p>
            </div>
            {user.phone && (
              <div>
                <p className="text-sm font-medium text-gray-500">Điện Thoại</p>
                <p className="text-lg">{user.phone}</p>
              </div>
            )}
            {user.address && (
              <div>
                <p className="text-sm font-medium text-gray-500">Địa Chỉ</p>
                <p className="text-lg">{user.address}</p>
              </div>
            )}
            <div>
              <p className="text-sm font-medium text-gray-500">Trạng Thái</p>
              <div className="mt-2">{getStatusBadge(user.status)}</div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Ngày Tạo</p>
              <p className="text-lg">{new Date(user.createdAt).toLocaleDateString('vi-VN')}</p>
            </div>
          </div>
        </div>

        {/* Roles & Permissions Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Vai Trò & Quyền Hạn</h3>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-3">Vai Trò</p>
              <div className="space-y-2">
                {user.roles && user.roles.length > 0 ? (
                  user.roles.map((role) => (
                    <Badge key={role.id} variant="outline">
                      {role.name}
                    </Badge>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">Chưa có vai trò nào</p>
                )}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-3">Quyền Hạn</p>
              <div className="space-y-2">
                {user.permissions && user.permissions.length > 0 ? (
                  user.permissions.map((permission, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {permission}
                    </Badge>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">Không có quyền hạn nào</p>
                )}
              </div>
            </div>

            {/* Assign Role Dialog */}
            <Dialog open={assignRoleDialogOpen} onOpenChange={setAssignRoleDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full mt-4" variant="outline">
                  <Edit2 className="h-4 w-4 mr-2" />
                  Chỉ định Vai Trò
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Chỉ định Vai Trò</DialogTitle>
                  <DialogDescription>
                    Chọn vai trò mới cho người dùng {user.name}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">-- Chọn vai trò --</option>
                    <option value="ADMIN">Admin</option>
                    <option value="MANAGER">Quản Lý</option>
                    <option value="STAFF">Nhân Viên</option>
                    <option value="USER">Người Dùng</option>
                  </select>
                  <div className="flex gap-3 justify-end">
                    <Button variant="outline" onClick={() => setAssignRoleDialogOpen(false)}>
                      Hủy
                    </Button>
                    <Button
                      onClick={handleAssignRole}
                      disabled={assigningRole || !selectedRole}
                      className="bg-amber-600 hover:bg-amber-700"
                    >
                      {assigningRole ? 'Đang xử lý...' : 'Xác nhận'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Management Actions Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Hành Động Quản Lý</h3>
        <div className="flex gap-3 flex-wrap">
          {/* Activate Button */}
          {user.status !== 'ACTIVE' && (
            <AlertDialog open={activateDialogOpen} onOpenChange={setActivateDialogOpen}>
              <Button
                variant="outline"
                className="border-green-600 text-green-600 hover:bg-green-50"
                onClick={() => setActivateDialogOpen(true)}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Kích Hoạt
              </Button>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Kích Hoạt Tài Khoản</AlertDialogTitle>
                  <AlertDialogDescription>
                    Bạn có chắc muốn kích hoạt tài khoản cho {user.name}? Họ sẽ có thể đăng nhập vào hệ thống.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="flex gap-3 justify-end">
                  <AlertDialogCancel>Hủy</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleActivateUser}
                    disabled={activatingUser}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {activatingUser ? 'Đang xử lý...' : 'Xác nhận'}
                  </AlertDialogAction>
                </div>
              </AlertDialogContent>
            </AlertDialog>
          )}

          {/* Disable Button */}
          {user.status === 'ACTIVE' && (
            <AlertDialog open={disableDialogOpen} onOpenChange={setDisableDialogOpen}>
              <Button
                variant="outline"
                className="border-orange-600 text-orange-600 hover:bg-orange-50"
                onClick={() => setDisableDialogOpen(true)}
              >
                <Lock className="h-4 w-4 mr-2" />
                Vô Hiệu Hóa
              </Button>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Vô Hiệu Hóa Tài Khoản</AlertDialogTitle>
                  <AlertDialogDescription>
                    Bạn có chắc muốn vô hiệu hóa tài khoản cho {user.name}? Họ sẽ không thể đăng nhập vào hệ thống.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="flex gap-3 justify-end">
                  <AlertDialogCancel>Hủy</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDisableUser}
                    disabled={disablingUser}
                    className="bg-orange-600 hover:bg-orange-700"
                  >
                    {disablingUser ? 'Đang xử lý...' : 'Xác nhận'}
                  </AlertDialogAction>
                </div>
              </AlertDialogContent>
            </AlertDialog>
          )}

          {/* Reset Password Button */}
          <AlertDialog open={resetPasswordDialogOpen} onOpenChange={setResetPasswordDialogOpen}>
            <Button
              variant="outline"
              className="border-blue-600 text-blue-600 hover:bg-blue-50"
              onClick={() => setResetPasswordDialogOpen(true)}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Đặt Lại Mật Khẩu
            </Button>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Đặt Lại Mật Khẩu</AlertDialogTitle>
                <AlertDialogDescription>
                  Bạn có chắc muốn đặt lại mật khẩu cho {user.name}? Mật khẩu tạm thời sẽ được gửi qua email.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="flex gap-3 justify-end">
                <AlertDialogCancel>Hủy</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleResetPassword}
                  disabled={resettingPassword}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {resettingPassword ? 'Đang xử lý...' : 'Xác nhận'}
                </AlertDialogAction>
              </div>
            </AlertDialogContent>
          </AlertDialog>

          {/* Delete Button */}
          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <Button
              variant="outline"
              className="border-red-600 text-red-600 hover:bg-red-50"
              onClick={() => setDeleteDialogOpen(true)}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Xóa Người Dùng
            </Button>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Xóa Người Dùng</AlertDialogTitle>
                <AlertDialogDescription className="text-red-600 font-semibold">
                  ⚠️ Cảnh báo: Bạn sắp xóa vĩnh viễn tài khoản {user.name}. Hành động này không thể hoàn tác!
                  <p className="text-gray-600 font-normal mt-2">
                    Người dùng sẽ bị xóa khỏi hệ thống và không thể đăng nhập lại.
                  </p>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="flex gap-3 justify-end">
                <AlertDialogCancel>Hủy</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteUser}
                  disabled={deletingUser}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {deletingUser ? 'Đang xử lý...' : 'Xác nhận Xóa'}
                </AlertDialogAction>
              </div>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
}
