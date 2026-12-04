import React from 'react';
import SignInForm from '../components/login/SignInForm';

export default function SignIn() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-md">
        <SignInForm />
      </div>
    </div>
  );
}
