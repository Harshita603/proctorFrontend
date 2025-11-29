import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser } from '@/context/UserContext';
import { useCamera } from '@/hooks/useCamera';
import { useEffect } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Camera, LogOut } from 'lucide-react';

const StartTest = () => {
  const navigate = useNavigate();
  const { userData, clearUserData } = useUser();
  const { hasPermission, error, requestPermission, stopCamera } = useCamera();

  useEffect(() => {
    if (!userData) {
      navigate('/register');
    }
    return () => {
      stopCamera();
    };
  }, [userData, navigate, stopCamera]);

  if (!userData) {
    return null;
  }

  const handleStartTest = () => {
    if (hasPermission) {
      navigate('/test');
    }
  };

  const handleLogout = () => {
    stopCamera();
    clearUserData();
    navigate('/register');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader className="space-y-3 text-center">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <CardTitle className="text-2xl sm:text-3xl font-bold">Ready to Start?</CardTitle>
              <CardDescription className="text-sm sm:text-base mt-2">
                You're about to begin the Aptitude Assessment
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-destructive"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-6">
          {!hasPermission && (
            <Alert variant={error ? "destructive" : "default"} className="border-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {error || "Camera and microphone access is required to take the test. Please grant permissions to continue."}
              </AlertDescription>
            </Alert>
          )}

          {!hasPermission && (
            <Button
              onClick={requestPermission}
              className="w-full h-11 sm:h-12 text-sm sm:text-base font-semibold"
              variant="outline"
            >
              <Camera className="mr-2 h-5 w-5" />
              Grant Camera & Microphone Access
            </Button>
          )}

          {hasPermission && (
            <Alert className="border-2 border-primary/20 bg-primary/5">
              <Camera className="h-4 w-4 text-primary" />
              <AlertDescription className="text-primary">
                ✓ Camera and microphone permissions granted. You can now start the test.
              </AlertDescription>
            </Alert>
          )}
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 sm:p-6 space-y-4">
            <h3 className="font-semibold text-base sm:text-lg">Test Information</h3>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Duration</p>
                <p className="font-medium">30 minutes</p>
              </div>
              <div>
                <p className="text-muted-foreground">Questions</p>
                <p className="font-medium">20 questions</p>
              </div>
              <div>
                <p className="text-muted-foreground">Type</p>
                <p className="font-medium">Multiple Choice</p>
              </div>
              <div>
                <p className="text-muted-foreground">Category</p>
                <p className="font-medium">Aptitude</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Button
              onClick={handleStartTest}
              disabled={!hasPermission}
              className="w-full h-11 sm:h-12 text-sm sm:text-base font-semibold"
            >
              Start Test
            </Button>
            
            <Button
              variant="outline"
              onClick={handleLogout}
              className="w-full text-sm sm:text-base"
            >
              Logout
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StartTest;
