import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { SignupForm } from "~/components/signup-form";
import { MicVocal } from 'lucide-react'

export default function SignupPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div
            className="bg-primary text-primary-foreground mx-auto mb-2 flex size-11 items-center justify-center rounded-full border border-border"
            aria-hidden="true"
          >
            <MicVocal className="size-6" />
          </div>
          <CardTitle>Sign up for ComedyStage</CardTitle>
          <CardDescription>We just need a few details to get you started.</CardDescription>
        </CardHeader>
        <CardContent>
          <SignupForm />
        </CardContent>
      </Card>
    </div>
  );
}
