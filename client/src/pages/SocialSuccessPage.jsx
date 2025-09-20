import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const SocialSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();

  useEffect(() => {
    const token = searchParams.get('token');
    const refreshToken = searchParams.get('refreshToken');
    const doLogin = async () => {
      if (token && refreshToken) {
        const result = await loginWithToken(token, refreshToken);
        if (result.success) {
          navigate('/dashboard');
        } else {
          navigate('/login?error=social');
        }
      } else {
        navigate('/login?error=social');
      }
    };
    doLogin();
    // eslint-disable-next-line
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-lg font-semibold">Logging you in with social account...</div>
    </div>
  );
};

export default SocialSuccessPage;
