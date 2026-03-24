import { Outlet } from 'react-router-dom';

/**
 * UserRoute component that allows both authenticated and guest users to access routes
 * This is used for public routes that are accessible to everyone
 */
const UserRoute = () => {
  return <Outlet />;
};

export default UserRoute;
