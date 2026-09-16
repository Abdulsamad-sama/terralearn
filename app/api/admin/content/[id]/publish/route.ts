import { NextRequest, NextResponse } from 'next/server';
import { publishContent, unpublishContent } from '@/lib/repositories/content.repository';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const published = await publishContent(id);
    return NextResponse.json(published);
  } catch (_error) {
    return NextResponse.json({ error: 'Failed to publish' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const unpublished = await unpublishContent(id);
    return NextResponse.json(unpublished);
  } catch (_error) {
    return NextResponse.json({ error: 'Failed to unpublish' }, { status: 500 });
  }
}
