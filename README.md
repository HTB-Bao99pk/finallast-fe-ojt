
**Hướng Dẫn Sử Dụng Cấu Trúc Frontend (React JSX)**

Mục tiêu: tài liệu này mô tả qui ước thư mục, nơi tạo file, và vai trò từng file để mọi lập trình viên mới vào dự án đều biết phải làm gì.

1) Mục tiêu chung
- **Dễ tìm code** — code theo feature/ nghiệp vụ.
- **Dễ chia việc** — mỗi feature có pages/components/api riêng.
- **Ai mới vào biết tạo file ở đâu** — tránh đặt file lung tung.

2) Cấu trúc thư mục chuẩn (tóm tắt)
src/
  app/
    router/
      AppRoutes.jsx            # (đã tạo) cấu hình routes chính của app
      ProtectedRoute.jsx       # (nên có) wrapper phân quyền

  components/
    ui/                      # các UI primitives: Button, Input, Modal, Table...
    common/                  # Header, Sidebar, Loading, EmptyState (layout-level)

  layouts/                   # MainLayout / AdminLayout / SupplierLayout ...

  utils/
    axiosClient.js           # (đã có) cấu hình axios chung
    formatDate.js
    storage.js

  constants/
    roles.js                 # (đã có) định nghĩa role
    routes.js

  features/
    auth/
      pages/
      components/
      api/
    product/
      pages/                  # e.g. ProductManagementPage.jsx, ProductDetailPage.jsx
      components/
      api/                    # productApi.js
    supplier/
      pages/                  # SupplierDashboardPage.jsx, SupplierListPage.jsx, ... (đã tạo)
      components/
      api/                    # supplierApi.js
    shift/, staff/, attendance/ (tương tự)

3) Ý nghĩa từng thư mục (tóm tắt)
- `src/app/router/` — nơi khai báo routes toàn bộ hệ thống. File quan trọng: `AppRoutes.jsx` (đã tạo). Dùng khi thêm màn hình mới hoặc thay đổi phân quyền.
- `src/components/ui/` — primitives UI tái dùng nhiều nơi (Button, Input, Modal, v.v.). Nếu component có thể dùng cho nhiều feature thì đặt ở đây.
- `src/components/common/` — component khung hệ thống (Header, Sidebar, Loading). Nếu là layout-level và dùng khắp nơi, đặt vào đây.
- `src/layouts/` — các layout trang (MainLayout, AdminLayout, SupplierLayout). Layout thường chứa header/sidebar/content.
- `src/utils/` — hàm tiện ích và cấu hình (axiosClient, formatDate, storage). Không thuộc feature nào.
- `src/constants/` — các hằng số (roles, routes).
- `src/features/` — mỗi feature (nghiệp vụ) riêng: pages/, components/, api/.

4) Cấu trúc trong một `feature` (ví dụ `features/order`)
- `pages/` — màn hình chính; mỗi file tương ứng một route (OrderListPage.jsx, OrderDetailPage.jsx)
- `components/` — các component chỉ dùng trong feature đó (OrderTable.jsx)
- `api/` — các gọi 
backend của feature (orderApi.js)

5) Quy tắc nhanh để biết đặt file ở đâu
- Nếu component/hàm chỉ phục vụ 1 nghiệp vụ → đặt trong `features/<feature>/components` hoặc `api`.
- Nếu component UI chung, dùng nhiều nơi → đặt trong `components/ui/`.
- Nếu component là phần khung hoặc dùng trên mọi trang (Header, Sidebar) → đặt trong `components/common/`.
- Utils/Constants → `src/utils/`, `src/constants/`.

6) Quy trình chuẩn khi làm 1 màn hình mới
Ví dụ làm trang `WarehouseListPage`:
- Bước 1: tạo page: `src/features/warehouse/pages/WarehouseListPage.jsx`
- Bước 2: tạo component con (nếu cần): `src/features/warehouse/components/WarehouseTable.jsx`
- Bước 3: tạo API: `src/features/warehouse/api/warehouseApi.js`
- Bước 4: thêm route vào `src/app/router/AppRoutes.jsx` → sử dụng `ProtectedRoute` nếu cần phân quyền

7) Một số ví dụ thực tế (mapping sang code hiện có)
- Router chính (đã tạo): [src/app/router/AppRoutes.jsx](src/app/router/AppRoutes.jsx)
- Axios config (đã tạo): [src/utils/axiosClient.js](src/utils/axiosClient.js)
- Roles constant (đã tạo): [src/constants/roles.js](src/constants/roles.js)
- Supplier feature pages (ví dụ):
  - [src/features/supplier/pages/SupplierDashboardPage.jsx](src/features/supplier/pages/SupplierDashboardPage.jsx)
  - [src/features/supplier/pages/SupplierListPage.jsx](src/features/supplier/pages/SupplierListPage.jsx)
  - [src/features/supplier/pages/SupplierDetailPage.jsx](src/features/supplier/pages/SupplierDetailPage.jsx)

8) Best practices & quy ước
- Tên file: `PascalCase` cho component/page files (e.g. `ProductListPage.jsx`).
- API files: camelCase `productApi.js` xuất các hàm `getProducts, getProductById, createProduct, updateProduct, deleteProduct`.
- Tránh gọi API trực tiếp trong nhiều component — gom vào `features/*/api/*`.
- Import đường dẫn: pages trong cùng feature: `../api/featureApi`; cross-feature: `../../otherFeature/api/otherApi`; AuthContext: `../../../context/AuthContext`.

9) Khi cần phân quyền route
- Sử dụng `ProtectedRoute.jsx` (trong `src/app/router/`) để kiểm tra `useAuth().user.role` và redirect theo `constants/roles.js`.

10) Checklist khi hoàn thành 1 feature
- [ ] pages/ đã được tạo trong `src/features/<feature>/pages/`.
- [ ] components/ cần thiết đã tách vào `src/features/<feature>/components/`.
- [ ] các gọi API gom vào `src/features/<feature>/api/<feature>Api.js`.
- [ ] route mới đã thêm vào `src/app/router/AppRoutes.jsx`.
- [ ] Nếu cần, update `src/constants/routes.js` và `src/constants/roles.js`.

Nếu bạn muốn, tôi có thể:
- tạo file `DOCS.md` (hoặc `docs/STRUCTURE.md`) riêng với cùng nội dung;
- mở rộng ví dụ cho một feature cụ thể (ví dụ tách `OrderListPage` thành page+components+api) và tạo template file sẵn;
- hoặc commit những file này và tạo PR.

— End of guide —

## Quick start
Install and run dev server:
```bash
npm install
npm run dev
```
  