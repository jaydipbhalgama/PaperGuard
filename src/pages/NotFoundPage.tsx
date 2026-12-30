import { Link } from "react-router-dom";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useAuth } from "../context/AuthContext";
import { ROLE_HOME_PATHS } from "../data/mockUsers";

export function NotFoundPage() {
  const { user, isAuthenticated } = useAuth();
  const target = isAuthenticated && user ? ROLE_HOME_PATHS[user.role] : "/login";

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--pg-bg)] p-6">
      <Card className="w-full max-w-md p-8 text-center space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[12px] bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold text-[var(--pg-text)]">
            Page not found
          </h1>
          <p className="text-sm text-[var(--pg-muted)]">
            The PaperGuard route you requested does not exist or is unavailable.
          </p>
        </div>
        <Link to={target} className="inline-block">
          <Button
            leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
          >
            {isAuthenticated ? "Return to my dashboard" : "Go to sign in"}
          </Button>
        </Link>
      </Card>
    </div>
  );
}
