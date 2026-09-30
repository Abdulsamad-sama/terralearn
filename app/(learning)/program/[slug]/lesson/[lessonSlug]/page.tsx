import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";
// import Image from "next/image";
import { UserMenu } from "@/components/UserMenu";
import { ChevronLeft, ChevronRight, CheckCircle2, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { markLessonComplete } from "./actions";

export default async function LessonPage({ 
  params 
}: { 
  params: Promise<{ slug: string; lessonSlug: string }> 
}) {
  const { slug, lessonSlug } = await params;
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
  const currentLessonIndex = program.lessons.findIndex(l => l.slug === lessonSlug);
  
  if (currentLessonIndex === -1) {
    notFound();
  }

  const lesson = program.lessons[currentLessonIndex];
  const previousLesson = currentLessonIndex > 0 ? program.lessons[currentLessonIndex - 1] : null;
  const nextLesson = currentLessonIndex < program.lessons.length - 1 ? program.lessons[currentLessonIndex + 1] : null;

  const lessonProgress = progress.find(p => p.lessonId === lesson.id);
  const isCompleted = lessonProgress?.progressPercent === 100;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href={`/program/${program.slug}`} className="flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to {program.name}
          </Link>
          <div className="flex items-center gap-4">
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-8">
          {/* Video Placeholder */}
          <div className="aspect-video bg-black flex items-center justify-center relative">
            {lesson.videoUrl ? (
              <div className="text-white text-center">
                <PlayCircle className="w-16 h-16 mx-auto mb-4 opacity-80" />
                <p>Video Player (Mux) would be rendered here.</p>
                <p className="text-sm opacity-70 mt-2 text-gray-400">{lesson.videoUrl}</p>
              </div>
            ) : (
              <div className="text-gray-400">No video provided for this lesson.</div>
            )}
          </div>
          
          <div className="p-8">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{lesson.title}</h1>
                {lesson.description && (
                  <p className="text-lg text-gray-600 mt-2">{lesson.description}</p>
                )}
              </div>
              <div className="shrink-0">
                {isCompleted ? (
                  <div className="flex items-center text-teal-600 font-medium bg-teal-50 px-4 py-2 rounded-full">
                    <CheckCircle2 className="w-5 h-5 mr-2" />
                    Completed
                  </div>
                ) : (
                  <form action={markLessonComplete}>
                    <input type="hidden" name="enrollmentId" value={enrollment.id} />
                    <input type="hidden" name="lessonId" value={lesson.id} />
                    <Button type="submit" className="bg-teal-600 hover:bg-teal-700">
                      Mark as Complete
                    </Button>
                  </form>
                )}
              </div>
            </div>

            <div className="prose prose-teal max-w-none">
              {lesson.content ? (
                <div dangerouslySetInnerHTML={{ __html: lesson.content }} />
              ) : (
                <p className="text-gray-500 italic">No additional reading material.</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-gray-200">
          {previousLesson ? (
            <Link href={`/program/${program.slug}/lesson/${previousLesson.slug}`}>
              <Button variant="outline" className="flex items-center">
                <ChevronLeft className="w-4 h-4 mr-2" />
                Previous Lesson
              </Button>
            </Link>
          ) : (
            <div></div>
          )}

          {nextLesson ? (
            <Link href={`/program/${program.slug}/lesson/${nextLesson.slug}`}>
              <Button className="flex items-center bg-gray-900 hover:bg-gray-800 text-white">
                Next Lesson
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          ) : (
            <Link href={`/program/${program.slug}`}>
              <Button className="flex items-center bg-teal-600 hover:bg-teal-700 text-white">
                Finish Course
                <CheckCircle2 className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
