import { Button } from '../../components/ui/button';
import { useNavigate } from 'react-router';
import { ArrowLeft } from 'lucide-react';

export default function CreateUserHeader() {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/admin/users')}
            className="text-gray-600"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay lại
          </Button>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Tạo Tài Khoản Người Dùng</h1>
        </div>
        <p className="text-gray-600 ml-10">Thêm người dùng mới vào hệ thống với các role và quyền hạn thích hợp</p>
      </div>
    </div>
  );
}
