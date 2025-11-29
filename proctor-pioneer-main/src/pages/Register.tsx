import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { InputField } from '@/components/InputField';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useUser } from '@/context/UserContext';
import { registerUser, sendOTP, sendEmailOTP } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Loader2, GraduationCap } from 'lucide-react';

const technologies = ['JavaScript', 'Python', 'Java', 'React', 'Node.js', 'Data Science'];

const Register = () => {
  const navigate = useNavigate();
  const { setUserData } = useUser();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    technology: '',
  });

  const [errors, setErrors] = useState({
    name: '',
    phone: '',
    email: '',
    technology: '',
  });

  const validateForm = () => {
    const newErrors = {
      name: '',
      phone: '',
      email: '',
      technology: '',
    };

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid 10-digit phone number';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.technology) {
      newErrors.technology = 'Please select a technology';
    }

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error !== '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    try {
      await registerUser(formData);
      await Promise.all([
        sendOTP(formData.phone),
        sendEmailOTP(formData.email),
      ]);

      setUserData(formData);
      
      toast({
        title: 'Registration Successful',
        description: 'OTP has been sent to your phone and email',
      });
      
      navigate('/verify-otp');
    } catch (error: any) {
      toast({
        title: 'Registration Failed',
        description: error.response?.data?.message || 'Something went wrong',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl">
        <CardHeader className="space-y-3 text-center">
          <div className="flex justify-center mb-2">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <GraduationCap className="w-8 h-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl sm:text-3xl font-bold">Register for Test</CardTitle>
          <CardDescription className="text-sm sm:text-base">
            Fill in your details to begin the assessment
          </CardDescription>
          <div className="bg-accent/10 border border-accent/30 rounded-lg p-2 sm:p-3 mt-2">
            <p className="text-xs sm:text-xs text-accent-foreground font-medium">
              🎯 Demo Mode: Use OTP <strong>123456</strong> for both phone and email verification
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <InputField
              label="Full Name"
              value={formData.name}
              onChange={(value) => setFormData({ ...formData, name: value })}
              placeholder="Enter your full name"
              error={errors.name}
              required
            />

            <InputField
              label="Phone Number"
              type="tel"
              value={formData.phone}
              onChange={(value) => setFormData({ ...formData, phone: value })}
              placeholder="10-digit mobile number"
              error={errors.phone}
              required
            />

            <InputField
              label="Email Address"
              type="email"
              value={formData.email}
              onChange={(value) => setFormData({ ...formData, email: value })}
              placeholder="your.email@example.com"
              error={errors.email}
              required
            />

            <div className="space-y-2">
              <Label className="text-sm font-medium text-foreground">
                Select Technology <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.technology}
                onValueChange={(value) => setFormData({ ...formData, technology: value })}
              >
                <SelectTrigger className={errors.technology ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Choose a technology" />
                </SelectTrigger>
                <SelectContent>
                  {technologies.map((tech) => (
                    <SelectItem key={tech} value={tech}>
                      {tech}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.technology && (
                <p className="text-sm text-destructive">{errors.technology}</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full h-11 sm:h-12 text-sm sm:text-base font-semibold"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                  Processing...
                </>
              ) : (
                'Continue to Verification'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;
