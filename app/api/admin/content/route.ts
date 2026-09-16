import { NextResponse } from 'next/server';
import { getAllContent, createContent } from '@/lib/repositories/content.repository';
import { contentSchema } from '@/lib/validations/content';

export async function GET() {
  try {
    const contents = await getAllContent();
    return NextResponse.json(contents);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch content' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const validatedData = contentSchema.parse(json);
    const content = await createContent(validatedData);
    return NextResponse.json(content, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
