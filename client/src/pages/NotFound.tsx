import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Home } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#071015]">
      <Card className="mx-4 w-full max-w-lg border-white/10 bg-[#0c1a1e] shadow-2xl shadow-black/30">
        <CardContent className="pt-8 pb-8 text-center">
          <div className="mb-6 flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 animate-pulse rounded-full bg-lime-300/15" />
              <AlertCircle className="relative h-16 w-16 text-lime-300" />
            </div>
          </div>

          <h1 className="font-display mb-2 text-4xl font-bold text-white">404</h1>

          <h2 className="mb-4 text-xl font-semibold text-slate-200">
            Page Not Found
          </h2>

          <p className="mb-8 leading-relaxed text-slate-400">
            Sorry, the page you are looking for doesn&apos;t exist.
            <br />
            It may have been moved or deleted.
          </p>

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              onClick={() => setLocation("/")}
              className="rounded-full bg-lime-300 px-6 py-2.5 font-bold text-[#071015] transition hover:bg-lime-200"
            >
              <Home className="mr-2 h-4 w-4" />
              Go Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
