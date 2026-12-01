import GridShape from "../components/login/GridShape";
import SignInForm from "../components/login/SignInForm";

export default function SignIn() {
  return (
    <div className="min-h-screen bg-[#f8faf6] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-7xl overflow-hidden rounded-[2rem] bg-white shadow-[0_20px_70px_rgba(34,79,61,0.08)] lg:grid-cols-2">
        <div className="flex items-center justify-center px-6 py-12 sm:px-12">
          <SignInForm />
        </div>
        <GridShape />
      </div>
    </div>
  );
}