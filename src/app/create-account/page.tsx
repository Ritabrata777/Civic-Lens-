import { RegistrationForm } from '@/components/auth/RegistrationForm';
import { AccountPaper } from '@/components/auth/AccountPaper';

export default function CreateAccountPage() {
  return (
    <AccountPaper registration title="Create your account" subtitle="Verify your voter ID to report issues and help your neighbours.">
      <RegistrationForm />
    </AccountPaper>
  );
}
