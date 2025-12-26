'use client';

import { logout } from '@/lib/actions/auth';
import { Button } from '@/components/ui/button';
import { LogOut, User } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';

type HeaderProps = {
  employeeId?: string;
};

export function Header({ employeeId }: HeaderProps) {
  const logoImage = PlaceHolderImages.find(img => img.id === 'company-logo');

  return (
    <header className="flex h-16 items-center justify-between border-b bg-card/50 px-4 md:px-6 sticky top-0 z-30 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <div className="relative h-10 w-24 flex items-center justify-center">
            {logoImage && (
              <Image 
                  src={logoImage.imageUrl} 
                  alt={logoImage.description}
                  className="object-contain"
                  data-ai-hint={logoImage.imageHint}
                  fill
              />
            )}
        </div>
        <h1 className="font-headline text-2xl font-bold text-foreground tracking-wide">
          Kolamart Sales Pro
        </h1>
      </div>
      <div className="flex items-center gap-4">
        {employeeId && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <User className="h-4 w-4" />
            <span>{employeeId}</span>
          </div>
        )}
        <form action={logout}>
          <Button variant="ghost" size="icon" type="submit" aria-label="Log out">
            <LogOut className="h-5 w-5" />
          </Button>
        </form>
      </div>
    </header>
  );
}
