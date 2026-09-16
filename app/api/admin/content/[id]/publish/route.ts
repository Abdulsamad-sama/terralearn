import { NextResponse } from 'next/server';
import { publishContent, unpublishContent } from '@/lib/repositories/content.repository';

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const published = await publishContent(params.id);
    return NextResponse.json(published);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to publish' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const unpublished = await unpublishContent(params.id);
    return NextResponse.json(unpublished);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to unpublish' }, { status: 500 });
  }
}
