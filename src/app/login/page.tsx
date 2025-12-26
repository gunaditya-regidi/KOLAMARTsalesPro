import { LoginForm } from '@/components/login/LoginForm';
import Image from 'next/image';

export default function LoginPage() {
  return (
    <main className="flex min-h-full flex-col items-center justify-center p-6 bg-background">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="relative h-16 w-48 mb-4">
            <Image 
                src="https://picsum.photos/seed/logo/400/160" 
                alt="Company Logo"
                fill
                style={{ objectFit: 'contain' }}
                data-ai-hint="logo"
            />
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
