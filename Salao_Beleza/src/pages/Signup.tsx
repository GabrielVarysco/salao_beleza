import { AuthForm } from "@/components/forms/auth/AuthForm";

const Signup = () => {
  return (
    <div className="flex flex-col bg-[#F3E7EE80] xl:min-h-[calc(100vh-343px)] md:min-h-[calc(100vh-367px)]">
      <main className="flex-1 flex items-center justify-center py-12 bg-secondary/30">
        <div className="w-full max-w-md">
          <AuthForm defaultMode="signup" />
        </div>
      </main>
    </div>
  );
}

export default Signup