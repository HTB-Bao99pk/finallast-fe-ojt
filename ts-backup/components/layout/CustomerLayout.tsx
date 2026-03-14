import { MainLayout } from './MainLayout';
import { customerNavItems } from './customerMenu';

const customerUser = {
  name: 'John Doe',
  role: 'Member',
  email: 'john.doe@example.com',
  avatar: 'JD',
};

export function CustomerLayout() {
  return (
    <MainLayout
      navItems={customerNavItems}
      portalLabel="Customer Portal"
      user={customerUser}
      searchPlaceholder="Search orders, stores, products..."
      profilePath="/customer/profile"
      settingsPath="/customer/settings"
    />
  );
}
