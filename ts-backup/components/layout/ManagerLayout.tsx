import { MainLayout } from './MainLayout';
import { managerNavItems } from './managerMenu';

const managerUser = {
  name: 'Michael Chen',
  role: 'Store Manager',
  email: 'michael.chen@capitalcoffee.com',
  avatar: 'MC',
};

export function ManagerLayout() {
  return (
    <MainLayout
      navItems={managerNavItems}
      portalLabel="Store Manager Portal"
      user={managerUser}
      searchPlaceholder="Search staff, orders, inventory..."
      profilePath="/manager/profile"
      settingsPath="/manager/settings"
    />
  );
}
