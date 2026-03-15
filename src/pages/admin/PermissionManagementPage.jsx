import { useEffect, useState } from 'react';
import { Lock, Plus, Eye, AlertCircle, Loader } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Alert, AlertDescription } from '../../components/ui/alert';

export default function PermissionManagementPage() {
  const [permissions, setPermissions] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [rolePermissions, setRolePermissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  // Mock roles
  const mockRoles = [];

  // Mock permissions data with 12 permissions
  const mockPermissions = [];

  // Fetch all permissions
  const fetchAllPermissions = () => {
    setLoading(true);
    try {
      setTimeout(() => {
        setPermissions(mockPermissions);
        setSuccess('Đã tải danh sách quyền thành công');
        setTimeout(() => setSuccess(''), 3000);
        setLoading(false);
      }, 300);
    } catch (err) {
      setError(err.message || 'Lỗi khi tải danh sách quyền');
      setLoading(false);
    }
  };

  // Fetch role permissions
  const fetchRolePermissions = (roleId) => {
    setLoading(true);
    try {
      setTimeout(() => {
        const filtered = roleId === 1 ? mockPermissions : mockPermissions.slice(0, 6);
        setRolePermissions(filtered);
        setSuccess('Đã tải danh sách quyền của role thành công');
        setTimeout(() => setSuccess(''), 3000);
        setLoading(false);
      }, 300);
    } catch (err) {
      setError(err.message || 'Lỗi khi tải danh sách quyền của role');
      setLoading(false);
    }
  };

  // Handle role selection
  const handleSelectRole = (role) => {
    setSelectedRole(role);
    fetchRolePermissions(role.id);
    setActiveTab('byRole');
  };

  useEffect(() => {
    fetchAllPermissions();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="bg-amber-100 p-3 rounded-lg">
          <Lock className="w-6 h-6 text-amber-700" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản Lý Quyền</h1>
          <p className="text-gray-600 mt-1">Quản lý quyền hạn và phân quyền cho các role</p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <Alert variant="destructive" className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert variant="default" className="border-green-200 bg-green-50">
          <AlertCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">{success}</AlertDescription>
        </Alert>
      )}

      {/* Tabs */}
      <div className="flex gap-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('all')}
          className={`pb-3 font-medium transition-colors ${
            activeTab === 'all'
              ? 'border-b-2 border-orange-600 text-orange-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Tất Cả Quyền
        </button>
        <button
          onClick={() => setActiveTab('byRole')}
          className={`pb-3 font-medium transition-colors ${
            activeTab === 'byRole'
              ? 'border-b-2 border-orange-600 text-orange-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Quyền Theo Role
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'all' ? (
        // All Permissions
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Permission List */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Danh Sách Quyền</h2>
              <div className="text-sm text-gray-500 mb-4">{permissions.length} quyền</div>

              {loading ? (
                <div className="flex justify-center py-8">
                  <Loader className="w-6 h-6 animate-spin text-orange-600" />
                </div>
              ) : permissions.length > 0 ? (
                <div className="space-y-3">
                  {permissions.map((permission) => (
                    <div
                      key={permission.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Lock className="w-5 h-5 text-amber-600" />
                        <span className="font-medium text-gray-900">{permission.permissionName}</span>
                      </div>
                      <button className="p-2 hover:bg-gray-200 rounded transition-colors">
                        <Eye className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Lock className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Không có quyền nào</p>
                </div>
              )}
            </Card>
          </div>

          {/* Right: Statistics & Roles */}
          <div className="space-y-4">
            {/* Total Permissions */}
            <Card className="p-6 bg-amber-50">
              <div className="text-center">
                <div className="text-4xl font-bold text-amber-700 mb-2">
                  {permissions.length}
                </div>
                <p className="text-amber-900 font-medium">Tổng Quyền</p>
              </div>
            </Card>

            {/* Total Roles */}
            <Card className="p-6 bg-blue-50">
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-700 mb-2">
                  {mockRoles.length}
                </div>
                <p className="text-blue-900 font-medium">Tổng Role</p>
              </div>
            </Card>

            {/* Role Selector */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Các Role</h3>
              <div className="space-y-2">
                {mockRoles.map((role) => (
                  <button
                    key={role.id}
                    onClick={() => handleSelectRole(role)}
                    className="w-full px-4 py-2 rounded-lg bg-white hover:bg-amber-50 transition-colors text-sm font-medium text-gray-900 border border-gray-200"
                  >
                    {role.name}
                  </button>
                ))}
              </div>
            </Card>
          </div>
        </div>
      ) : (
        // Permissions by Role
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Permission List for Role */}
          <div className="lg:col-span-2">
            {selectedRole ? (
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  Quyền của Role: <span className="text-orange-600">{selectedRole.name}</span>
                </h2>
                <div className="text-sm text-gray-500 mb-6">{rolePermissions.length} quyền</div>

                {loading ? (
                  <div className="flex justify-center py-8">
                    <Loader className="w-6 h-6 animate-spin text-orange-600" />
                  </div>
                ) : rolePermissions.length > 0 ? (
                  <div className="space-y-3">
                    {rolePermissions.map((permission) => (
                      <div
                        key={permission.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <Lock className="w-5 h-5 text-amber-600" />
                          <span className="font-medium text-gray-900">{permission.permissionName}</span>
                        </div>
                        <button className="p-2 hover:bg-gray-200 rounded transition-colors">
                          <Eye className="w-4 h-4 text-gray-600" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Lock className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Role này không có quyền nào</p>
                  </div>
                )}
              </Card>
            ) : (
              <Card className="p-6 text-center py-12">
                <Lock className="w-12 h-12 mx-auto mb-2 opacity-50 text-gray-400" />
                <p className="text-gray-500">Chọn một role để xem quyền của nó</p>
              </Card>
            )}
          </div>

          {/* Right: Role Selector */}
          <div className="space-y-4">
            {/* Total Permissions */}
            <Card className="p-6 bg-amber-50">
              <div className="text-center">
                <div className="text-4xl font-bold text-amber-700 mb-2">
                  {permissions.length}
                </div>
                <p className="text-amber-900 font-medium">Tổng Quyền</p>
              </div>
            </Card>

            {/* Total Roles */}
            <Card className="p-6 bg-blue-50">
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-700 mb-2">
                  {mockRoles.length}
                </div>
                <p className="text-blue-900 font-medium">Tổng Role</p>
              </div>
            </Card>

            {/* Role Selector */}
            <Card className="p-4 bg-blue-50">
              <h3 className="font-semibold text-gray-900 mb-3">Các Role</h3>
              <div className="space-y-2">
                {mockRoles.map((role) => (
                  <button
                    key={role.id}
                    onClick={() => handleSelectRole(role)}
                    className={`w-full px-4 py-2 rounded-lg transition-colors text-sm font-medium border ${
                      selectedRole?.id === role.id
                        ? 'bg-orange-600 text-white border-orange-600'
                        : 'bg-white text-gray-900 border-gray-200 hover:bg-orange-50'
                    }`}
                  >
                    {role.name}
                  </button>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
