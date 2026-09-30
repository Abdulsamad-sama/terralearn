import { redirect } from "next/navigation";
import { headers } from "next/headers";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";
import Image from "next/image";
import { BookOpen, Compass, PlayCircle } from "lucide-react";
import { UserMenu } from "@/components/UserMenu";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AccessCodeRedeemForm } from "./_components/AccessCodeRedeemForm";

export default async function DashboardPage() {
  const headersList = await headers();
  const session = await auth.api.getSession({
    headers: headersList,
  });

  if (!session) {
    redirect("/login");
  }

  // Fetch user's enrollments with progress
  const enrollments = await prisma.enrollment.findMany({
    where: { userId: session.user.id },
    include: {
      program: true,
      progress: true
    }
  });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <Image src="/logo-transparent.png" alt="TerraLearn" width={320} height={85} className="h-12 md:h-16 w-auto" priority />
          </Link>
          <div className="flex items-center gap-4">
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Your Dashboard</h1>
          <div className="shrink-0 w-full sm:w-auto">
            <AccessCodeRedeemForm />
          </div>
        </div>

        {enrollments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrollments.map((enrollment) => {
              const program = enrollment.program;
              const completedLessons = enrollment.progress.filter(p => p.progressPercent === 100).length;
              // Just a dummy logic for total lessons, in a real app we'd count total lessons in the program
              const totalLessons = 5; 
              const progressPercentage = Math.round((completedLessons / totalLessons) * 100);

              return (
                <Card key={enrollment.id} className="overflow-hidden hover:shadow-md transition-shadow">
                  <div className="h-32 bg-teal-600 relative flex items-center justify-center">
                    <BookOpen className="w-12 h-12 text-teal-100 opacity-50" />
                  </div>
                  <CardHeader>
                    <CardTitle>{program.name}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {program.description || "A foundational program for environmental education."}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">{progressPercentage}% Complete</span>
                        <span className="text-teal-600 font-medium">{completedLessons}/{totalLessons} Lessons</span>
                      </div>
                      <Progress value={progressPercentage} className="h-2" />
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Link 
                      href={`/program/${program.slug}`}
                      className="w-full inline-flex items-center justify-center gap-2 bg-teal-50 text-teal-700 px-4 py-2 rounded-lg hover:bg-teal-100 font-medium transition-colors"
                    >
                      <PlayCircle className="w-4 h-4" />
                      {progressPercentage > 0 ? "Continue Learning" : "Start Learning"}
                    </Link>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center max-w-2xl mx-auto mt-12">
            <div className="mx-auto w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center mb-4">
              <BookOpen className="w-8 h-8 text-teal-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">
              Welcome to TerraLearn!
            </h2>
            <p className="mt-2 text-gray-600 mb-6">
              You aren&apos;t enrolled in any programs yet. If your school provided an access code, enter it above to unlock your courses.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-500 transition-colors"
              >
                <Compass className="w-4 h-4" />
                Explore Stories
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
