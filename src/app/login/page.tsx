import { LoginForm } from '@/components/login/LoginForm';
import { Leaf } from 'lucide-react';

export default function LoginPage() {
  return (
    <main className="flex min-h-full flex-col items-center justify-center p-6 bg-background">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="p-3 rounded-full bg-primary/10 border border-primary/20 mb-4">
            <Leaf className="h-10 w-10 text-primary" />
          </div>
          <h1 className="font-headline text-4xl font-bold text-foreground">
            Kolamart Sales Pro
          </h1>
          <p className="text-muted-foreground mt-2">
            Sign in to access your sales dashboard.
          </p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
