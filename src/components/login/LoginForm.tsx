'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { login, type LoginFormState } from '@/lib/actions/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { LogIn } from 'lucide-react';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" className="w-full" disabled={pending} aria-disabled={pending}>
      {pending ? 'Signing In...' : 'Sign In'}
      <LogIn />
    </Button>
  );
}

export function LoginForm() {
  const initialState: LoginFormState = { message: '', success: false };
  const [state, dispatch] = useFormState(login, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state.message && !state.success) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: state.message,
      })
    }
  }, [state, toast]);


  return (
    <Card className="shadow-lg bg-card/80 backdrop-blur-sm">
      <form action={dispatch}>
        <CardHeader>
          <CardTitle className="text-center font-headline text-2xl">Employee Login</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="employeeId">Employee ID</Label>
            <Input
              id="employeeId"
              name="employeeId"
              type="text"
              placeholder="e.g., SME1"
              required
              autoCapitalize="off"
              autoComplete="off"
            />
          </div>
        </CardContent>
        <CardFooter>
          <SubmitButton />
        </CardFooter>
      </form>
    </Card>
  );
}
