import { RouterProvider } from 'react-router';
import { router } from './app/router/AppRoutes';
export default function App() {
    return <RouterProvider router={router}/>;
}
