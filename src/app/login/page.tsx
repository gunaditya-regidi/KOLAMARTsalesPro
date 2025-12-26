import { LoginForm } from '@/components/login/LoginForm';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function LoginPage() {
  const logoImage = PlaceHolderImages.find(img => img.id === 'company-logo');

  return (
    <main className="flex min-h-full flex-col items-center justify-center p-6 bg-background">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="relative h-16 w-48 mb-4">
            {logoImage && (
              <Image 
                  src={logoImage.imageUrl}
                  alt={logoImage.description}
                  fill
                  style={{ objectFit: 'contain' }}
                  data-ai-hint={logoImage.imageHint}
              />
            )}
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
