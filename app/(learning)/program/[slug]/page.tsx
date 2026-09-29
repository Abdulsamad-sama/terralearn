import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";
import Image from "next/image";
import { UserMenu } from "@/components/UserMenu";
import { ChevronLeft, PlayCircle, CheckCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default async function ProgramPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const headersList = await headers();
  const session = await auth.api.getSession({
    headers: headersList,
  });

  if (!session) {
    redirect("/login");
  }

  const enrollment = await prisma.enrollment.findFirst({
    where: {
      userId: session.user.id,
      program: { slug }
    },
    include: {
      program: {
        include: {
          lessons: {
            where: { published: true },
            orderBy: { orderIndex: 'asc' }
          }
        }
      },
      progress: true
    }
  });

  if (!enrollment || !enrollment.program) {
    notFound();
  }

  const { program, progress } = enrollment;
  const completedLessons = progress.filter(p => p.progressPercent === 100).length;
  const totalLessons = program.lessons.length;
  const progressPercentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Dashboard
          </Link>
          <div className="flex items-center gap-4">
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <div className="mb-8 space-y-4">
          <h1 className="text-3xl font-bold text-gray-900">{program.name}</h1>
          <p className="text-lg text-gray-600">{program.description}</p>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mt-6">
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold text-gray-900">Your Progress</span>
              <span className="text-teal-600 font-medium">{progressPercentage}%</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
            <p className="text-sm text-gray-500 mt-3">
              {completedLessons} out of {totalLessons} lessons completed
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Course Content</h2>
          {program.lessons.map((lesson, index) => {
            const lessonProgress = progress.find(p => p.lessonId === lesson.id);
            const isCompleted = lessonProgress?.progressPercent === 100;

            return (
              <Link key={lesson.id} href={`/program/${program.slug}/lesson/${lesson.slug}`}>
                <Card className="hover:border-teal-500 transition-colors cursor-pointer group">
                  <CardContent className="p-6 flex items-start gap-4">
                    <div className="shrink-0 mt-1">
                      {isCompleted ? (
                        <CheckCircle className="w-6 h-6 text-teal-600" />
                      ) : (
                        <PlayCircle className="w-6 h-6 text-gray-400 group-hover:text-teal-500 transition-colors" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 group-hover:text-teal-700 transition-colors">
                        {index + 1}. {lesson.title}
                      </h3>
                      {lesson.description && (
                        <p className="text-gray-600 mt-1 line-clamp-2">{lesson.description}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}

          {program.lessons.length === 0 && (
            <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-200 border-dashed">
              No lessons available yet. Check back soon!
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
