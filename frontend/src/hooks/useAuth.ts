import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { login, register, logout } from '../store/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const auth = useSelector((state: RootState) => state.auth);

  return {
    user: auth.user,
    isAuthenticated: auth.isAuthenticated,
    loading: auth.loading,
    error: auth.error,
    login: (username: string, password: string) =>
      dispatch(login({ username, password })),
    register: (
      username: string,
      email: string,
      password: string,
      role: string,
      baseId?: string
    ) =>
      dispatch(
        register({ username, email, password, role, baseId })
      ),
    logout: () => dispatch(logout()),
  };
};
