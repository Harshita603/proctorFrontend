import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OTPBox } from '@/components/OTPBox';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser } from '@/context/UserContext';
import { verifyOTP, sendEmailOTP } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ShieldCheck } from 'lucide-react';

const OTPVerify = () => {
  const navigate = useNavigate();
  const { userData } = useUser();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  const [phoneOTP, setPhoneOTP] = useState('');
  const [emailOTP, setEmailOTP] = useState('');
  const [errors, setErrors] = useState({
    phoneOTP: '',
    emailOTP: '',
  });
  const [resendingEmail, setResendingEmail] = useState(false);

  if (!userData) {
    navigate('/register');
    return null;
  }

  const validateOTPs = () => {
    const newErrors = {
      phoneOTP: '',
      emailOTP: '',
    };

    if (phoneOTP.length !== 6) {
      newErrors.phoneOTP = 'Please enter complete 6-digit OTP';
    }

    if (emailOTP.length !== 6) {
      newErrors.emailOTP = 'Please enter complete 6-digit OTP';
    }

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error !== '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateOTPs()) {
      return;
    }

    setLoading(true);
    
    try {
      await verifyOTP({
        phone: userData.phone,
        phoneOTP,
        email: userData.email,
        emailOTP,
      });

      toast({
        title: 'Verification Successful',
        description: 'You can now proceed to start the test',
      });
      
      navigate('/start-test');
    } catch (error: any) {
      toast({
        title: 'Verification Failed',
        description: error.response?.data?.message || 'Invalid OTP',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = async () => {
    if (!userData?.email) return;
    setResendingEmail(true);
    try {
      await sendEmailOTP(userData.email);
      toast({
        title: 'Email Sent',
        description: `A new OTP has been sent to ${userData.email}`,
      });
    } catch (error: any) {
      toast({
        title: 'Failed to send',
        description: error.response?.data?.message || 'Could not resend email OTP',
        variant: 'destructive',
      });
    } finally {
      setResendingEmail(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl">
        <CardHeader className="space-y-3 text-center">
          <div className="flex justify-center mb-2">
            <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center">
              <ShieldCheck className="w-8 h-8 text-accent" />
            </div>
          </div>
          <CardTitle className="text-2xl sm:text-3xl font-bold">Verify OTP</CardTitle>
          <CardDescription className="text-sm sm:text-base">
            We've sent verification codes to your phone and email
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-muted/50 p-4 rounded-lg space-y-1">
              <p className="text-sm font-medium">Phone: {userData.phone}</p>
              <p className="text-sm font-medium">Email: {userData.email}</p>
            </div>

            <OTPBox
              label="Phone OTP"
              value={phoneOTP}
              onChange={setPhoneOTP}
              error={errors.phoneOTP}
            />

            <OTPBox
              label="Email OTP"
              value={emailOTP}
              onChange={setEmailOTP}
              error={errors.emailOTP}
            />

            <div className="flex justify-end">
              <Button
                type="button"
                variant="ghost"
                onClick={handleResendEmail}
                disabled={resendingEmail}
              >
                {resendingEmail ? 'Resending...' : 'Resend Email OTP'}
              </Button>
            </div>

            <Button
              type="submit"
              className="w-full h-11 sm:h-12 text-sm sm:text-base font-semibold"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify & Continue'
              )}
            </Button>

            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => navigate('/register')}
            >
              Back to Registration
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default OTPVerify;
