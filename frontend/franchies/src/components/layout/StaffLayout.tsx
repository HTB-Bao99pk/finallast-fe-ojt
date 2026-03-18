import { MainLayout } from './MainLayout';
import { staffNavItems } from './staffMenu';

const staffUser = {
    name: 'Staff Portal',
    role: 'Staff',
    email: 'staff@capitalcoffee.com',
    avatar: 'ST',
};

export function StaffLayout() {
    return (
        <MainLayout
            navItems={staffNavItems}
            portalLabel="Staff Portal"
            user={staffUser}
            searchPlaceholder="Search schedules, attendance..."
            profilePath="/staff/profile"
            settingsPath="/staff/settings"
        />
    );
}
