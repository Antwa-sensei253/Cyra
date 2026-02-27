import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

interface AuthRouteProps {
    children: ReactNode;
}

export function AuthRoute({ children }: AuthRouteProps) {
    const token = localStorage.getItem('token');
    const location = useLocation();

    if (!token) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <>{children}</>;
}
