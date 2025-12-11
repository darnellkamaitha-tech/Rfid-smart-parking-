import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Car, CheckCircle, XCircle, Loader2, Mail } from 'lucide-react';

export function EmailConfirmationPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'pending'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handleEmailConfirmation = async () => {
      // Check for hash fragment (Supabase uses hash for auth callbacks)
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const accessToken = hashParams.get('access_token');
      const refreshToken = hashParams.get('refresh_token');
      const type = hashParams.get('type');
      const error = hashParams.get('error');
      const errorDescription = hashParams.get('error_description');

      if (error) {
        setStatus('error');
        setMessage(errorDescription || 'An error occurred during email confirmation.');
        return;
      }

      if (accessToken && refreshToken && type === 'signup') {
        try {
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (sessionError) {
            setStatus('error');
            setMessage(sessionError.message);
          } else {
            setStatus('success');
            setMessage('Your email has been verified successfully!');
            // Redirect to dashboard after 2 seconds
            setTimeout(() => {
              navigate('/dashboard');
            }, 2000);
          }
        } catch (err) {
          setStatus('error');
          setMessage('Failed to verify email. Please try again.');
        }
      } else if (type === 'recovery') {
        // Password recovery flow
        navigate('/reset-password');
      } else {
        // No tokens found, show pending state
        setStatus('pending');
        setMessage('Please check your email and click the verification link.');
      }
    };

    handleEmailConfirmation();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-teal-50/30 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20 group-hover:scale-105 transition-transform">
              <Car className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-2xl bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">SmartPark</span>
          </Link>
        </div>

        <Card className="border-2 shadow-xl shadow-teal-500/5">
          <CardHeader className="space-y-1 text-center pb-4">
            <div className={`mx-auto w-14 h-14 rounded-2xl flex items-center justify-center mb-2 ${
              status === 'loading' ? 'bg-gradient-to-br from-teal-100 to-cyan-100' :
              status === 'success' ? 'bg-gradient-to-br from-green-100 to-emerald-100' :
              status === 'error' ? 'bg-gradient-to-br from-red-100 to-rose-100' :
              'bg-gradient-to-br from-blue-100 to-indigo-100'
            }`}>
              {status === 'loading' && <Loader2 className="w-7 h-7 text-teal-600 animate-spin" />}
              {status === 'success' && <CheckCircle className="w-7 h-7 text-green-600" />}
              {status === 'error' && <XCircle className="w-7 h-7 text-red-600" />}
              {status === 'pending' && <Mail className="w-7 h-7 text-blue-600" />}
            </div>
            <CardTitle className="text-2xl font-bold">
              {status === 'loading' && 'Verifying Email...'}
              {status === 'success' && 'Email Verified!'}
              {status === 'error' && 'Verification Failed'}
              {status === 'pending' && 'Check Your Email'}
            </CardTitle>
            <CardDescription className="text-base">
              {message}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {status === 'success' && (
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-4">
                  Redirecting you to the dashboard...
                </p>
                <Loader2 className="h-6 w-6 animate-spin text-teal-600 mx-auto" />
              </div>
            )}
            {status === 'pending' && (
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    We've sent a verification email to your inbox. Click the link in the email to verify your account.
                  </p>
                </div>
                <div className="text-center text-sm text-muted-foreground">
                  <p>Didn't receive the email?</p>
                  <p>Check your spam folder or try signing up again.</p>
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex flex-col space-y-3">
            {status === 'error' && (
              <>
                <Link to="/register" className="w-full">
                  <Button className="w-full bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700">
                    Try Again
                  </Button>
                </Link>
                <Link to="/login" className="w-full">
                  <Button variant="outline" className="w-full">
                    Back to Sign In
                  </Button>
                </Link>
              </>
            )}
            {status === 'pending' && (
              <Link to="/login" className="w-full">
                <Button variant="outline" className="w-full">
                  Back to Sign In
                </Button>
              </Link>
            )}
            {status === 'success' && (
              <Link to="/dashboard" className="w-full">
                <Button className="w-full bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700">
                  Go to Dashboard
                </Button>
              </Link>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
