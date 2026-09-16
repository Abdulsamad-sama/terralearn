import { NextResponse } from 'next/server';
import { getContentBySlug, updateContent, deleteContent } from '@/lib/repositories/content.repository';
import { contentSchema } from '@/lib/validations/content';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  // Using findUnique directly for admin to get by ID
  try {
    const { prisma } = await import('@/lib/prisma');
    const content = await prisma.content.findUnique({
      where: { id: params.id },
      include: { topics: true },
    });
    if (!content) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(content);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const json = await request.json();
    const validatedData = contentSchema.partial().parse(json);
    const updated = await updateContent(params.id, validatedData);
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await deleteContent(params.id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
