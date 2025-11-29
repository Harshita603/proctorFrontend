import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { QuestionCard } from '@/components/QuestionCard';
import { Timer } from '@/components/Timer';
import { useUser } from '@/context/UserContext';
import { getQuestions, submitTest, Question } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

const TEST_DURATION = 15 * 60; // 15 minutes in seconds

const TestPage = () => {
  const navigate = useNavigate();
  const { userData, clearUserData } = useUser();
  const { toast } = useToast();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [startTime] = useState(Date.now());
  const [permissionState, setPermissionState] = useState<'idle' | 'requesting' | 'granted' | 'denied'>('idle');
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const violationTriggeredRef = useRef(false);

  // Initialize test only after permissions are granted
  useEffect(() => {
    if (!userData) {
      navigate('/register');
      return;
    }

    const initTest = async () => {
      setLoading(true);
      try {
        const fetchedQuestions = await getQuestions(userData.technology);
        setQuestions(fetchedQuestions);
      } catch (error: any) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to load test',
          variant: 'destructive',
        });
        navigate('/start-test');
      } finally {
        setLoading(false);
      }
    };

    if (permissionState === 'granted') {
      initTest();
    }
  }, [userData, navigate, toast, permissionState]);

  // Clean up media stream when component unmounts
  useEffect(() => {
    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [mediaStream]);

  const requestPermissions = async () => {
    setPermissionState('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setMediaStream(stream);
      setPermissionState('granted');
    } catch (err: any) {
      setPermissionState('denied');
      toast({
        title: 'Permissions required',
        description: 'Camera and microphone permissions are required to start the test.',
        variant: 'destructive',
      });
    }
  };

  const handleAnswerSelect = (answerIndex: number) => {
    setAnswers({
      ...answers,
      [questions[currentQuestion].id]: answerIndex,
    });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);

    setSubmitting(true);

    try {
      await submitTest({
        technology: userData!.technology,
        answers,
        timeTaken,
      });

      toast({
        title: 'Test Submitted',
        description: 'Your answers have been recorded successfully',
      });

      navigate('/result');
    } catch (error: any) {
      toast({
        title: 'Submission Failed',
        description: error.response?.data?.message || 'Failed to submit test',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleTimeUp = () => {
    toast({
      title: 'Time Up!',
      description: 'Test time has ended. Submitting your answers...',
      variant: 'destructive',
    });
    handleSubmit();
  };

  // Immediately logout/clear session on proctoring violation
  const handleProctorViolation = (reason?: string) => {
    if (violationTriggeredRef.current) return;
    violationTriggeredRef.current = true;

    // Stop camera/mic
    if (mediaStream) {
      mediaStream.getTracks().forEach((t) => t.stop());
    }

    toast({
      title: 'Proctoring Violation',
      description: reason ? `Detected: ${reason}. You have been logged out.` : 'Detected policy violation. You have been logged out.',
      variant: 'destructive',
    });

    try {
      clearUserData();
    } catch (e) {
      // ignore
    }

    navigate('/register');
  };

  // Add proctoring listeners when test is active
  useEffect(() => {
    if (permissionState !== 'granted' || !questions.length) return;

    const onVisibilityChange = () => {
      if (document.hidden) handleProctorViolation('Tab switched / page hidden');
    };

    const onBlur = () => {
      handleProctorViolation('Window lost focus');
    };

    const onKeyDown = (e: KeyboardEvent) => {
      // common tab/window shortcuts
      const key = e.key.toLowerCase();
      if (e.ctrlKey && (key === 't' || key === 'n' || key === 'w')) {
        handleProctorViolation('Attempted to open/close tab or window');
      }
      if (e.key === 'F11') handleProctorViolation('Fullscreen toggled');
    };

    const onContext = () => handleProctorViolation('Context menu opened');

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onBlur);
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('contextmenu', onContext);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('contextmenu', onContext);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permissionState, questions, mediaStream]);

  // Show permission prompt until user grants camera & microphone access
  if (permissionState !== 'granted') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md bg-card border border-border rounded-lg p-6 text-center shadow-lg">
          <h2 className="text-lg font-bold mb-2">Allow Camera & Microphone</h2>
          <p className="text-sm text-muted-foreground mb-4">
            This test requires access to your camera and microphone. Please allow access to begin.
          </p>
          <div className="flex justify-center gap-3">
            <Button onClick={requestPermissions} disabled={permissionState === 'requesting'}>
              {permissionState === 'requesting' ? 'Requesting...' : 'Allow & Start Test'}
            </Button>
            {permissionState === 'denied' && (
              <Button variant="outline" onClick={() => setPermissionState('idle')}>
                Retry
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-primary" />
          <p className="text-lg text-muted-foreground">Loading test questions...</p>
        </div>
      </div>
    );
  }

  if (!questions.length) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            No questions available for this test. Please contact support.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="min-h-screen bg-background p-2 sm:p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-card border border-border rounded-lg p-3 sm:p-4 mb-4 sm:mb-6 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
            <div>
              <h1 className="text-lg sm:text-2xl font-bold">{userData?.technology} Assessment</h1>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {answeredCount} of {questions.length} questions answered
              </p>
            </div>
            <Timer duration={TEST_DURATION} onTimeUp={handleTimeUp} />
          </div>
        </div>

        {/* Question Area */}
        <div className="mb-6">
          <QuestionCard
            questionNumber={currentQuestion + 1}
            totalQuestions={questions.length}
            question={currentQ.question}
            options={currentQ.options}
            selectedAnswer={answers[currentQ.id] ?? null}
            onAnswerSelect={handleAnswerSelect}
          />
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center gap-2">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="gap-1 sm:gap-2 text-sm sm:text-base"
            size="sm"
          >
            <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Previous</span>
            <span className="sm:hidden">Prev</span>
          </Button>

          <div className="flex gap-2 sm:gap-3">
            {currentQuestion < questions.length - 1 ? (
              <Button onClick={handleNext} className="gap-1 sm:gap-2 text-sm sm:text-base" size="sm">
                <span className="hidden sm:inline">Next</span>
                <span className="sm:hidden">Next</span>
                <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={submitting}
                className="bg-accent hover:bg-accent/90 gap-1 sm:gap-2 text-sm sm:text-base"
                size="sm"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3 h-3 sm:w-4 sm:h-4 animate-spin" />
                    <span className="hidden sm:inline">Submitting...</span>
                    <span className="sm:hidden">Submit</span>
                  </>
                ) : (
                  <>
                    <span className="hidden sm:inline">Submit Test</span>
                    <span className="sm:hidden">Submit</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestPage;
