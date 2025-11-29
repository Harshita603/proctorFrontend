import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

interface QuestionCardProps {
  questionNumber: number;
  totalQuestions: number;
  question: string;
  options: string[];
  selectedAnswer: number | null;
  onAnswerSelect: (index: number) => void;
}

export const QuestionCard = ({
  questionNumber,
  totalQuestions,
  question,
  options,
  selectedAnswer,
  onAnswerSelect,
}: QuestionCardProps) => {
  return (
    <Card className="w-full shadow-lg">
      <CardHeader className="bg-primary/5 border-b p-3 sm:p-6">
        <CardTitle className="text-sm sm:text-lg flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-0">
          <span>Question {questionNumber} of {totalQuestions}</span>
          <span className="text-xs sm:text-sm text-muted-foreground font-normal">
            {selectedAnswer !== null ? '✓ Answered' : 'Not answered'}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 sm:pt-6 space-y-4 sm:space-y-6 p-3 sm:p-6">
        <p className="text-sm sm:text-base font-medium leading-relaxed">{question}</p>
        <RadioGroup
          value={selectedAnswer?.toString() ?? ''}
          onValueChange={(value) => onAnswerSelect(parseInt(value))}
          className="space-y-2 sm:space-y-3"
        >
          {options.map((option, index) => (
            <div
              key={index}
              className={`flex items-center space-x-2 sm:space-x-3 p-3 sm:p-4 rounded-lg border-2 transition-all cursor-pointer hover:bg-accent/5 ${
                selectedAnswer === index
                  ? 'border-primary bg-primary/5'
                  : 'border-border'
              }`}
              onClick={() => onAnswerSelect(index)}
            >
              <RadioGroupItem value={index.toString()} id={`option-${index}`} className="shrink-0" />
              <Label
                htmlFor={`option-${index}`}
                className="flex-1 cursor-pointer font-normal text-sm sm:text-base"
              >
                {option}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </CardContent>
    </Card>
  );
};
