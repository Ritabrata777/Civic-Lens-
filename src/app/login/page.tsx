import { Suspense } from 'react';
import { LoginForm } from '@/components/auth/LoginForm';
import { Skeleton } from '@/components/ui/skeleton';
import { AccountPaper } from '@/components/auth/AccountPaper';

export default function LoginPage() {
  return (
    <AccountPaper title="Welcome back" subtitle="Sign in to manage your reports and rewards.">
      <Suspense fallback={<Skeleton className="h-80 w-full" />}>
        <LoginForm />
      </Suspense>
    </AccountPaper>
  );
}
