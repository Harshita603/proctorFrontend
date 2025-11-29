import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser } from '@/context/UserContext';
import { CheckCircle2 } from 'lucide-react';
import { useEffect } from 'react';

const Result = () => {
  const navigate = useNavigate();
  const { userData, clearUserData } = useUser();

  useEffect(() => {
    if (!userData) {
      navigate('/register');
    }
  }, [userData, navigate]);

  const handleNewTest = () => {
    clearUserData();
    navigate('/register');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl text-center">
        <CardHeader className="space-y-4">
          <div className="flex justify-center">
            <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center">
              <CheckCircle2 className="w-12 h-12 text-accent" />
            </div>
          </div>
          <CardTitle className="text-2xl sm:text-3xl font-bold">Test Submitted Successfully!</CardTitle>
          <CardDescription className="text-sm sm:text-base">
            Your answers have been recorded and will be evaluated shortly
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-muted/50 rounded-lg p-4 sm:p-6 space-y-3">
            <h3 className="font-semibold text-base sm:text-lg">Test Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name:</span>
                <span className="font-medium">{userData?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Technology:</span>
                <span className="font-medium">{userData?.technology}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email:</span>
                <span className="font-medium">{userData?.email}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3 text-sm text-muted-foreground">
            <p>
              Results will be sent to your registered email address within 24-48 hours.
            </p>
            <p>
              Thank you for taking the assessment. Good luck!
            </p>
          </div>

          {/* 'Take Another Test' button removed as requested */}
        </CardContent>
      </Card>
    </div>
  );
};

export default Result;
