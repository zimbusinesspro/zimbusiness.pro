import { NextRequest, NextResponse } from 'next/server';
import { taxReturnStorage } from '@/lib/utils/storage';
import { verifyToken } from '@/lib/auth/jwt';
import { TaxReturn } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const returns = taxReturnStorage.getByUserId(payload.userId);
    return NextResponse.json({ returns });
  } catch (error) {
    console.error('Get tax returns error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const body = await request.json();
    const { type, taxYear, data } = body;

    if (!type || !taxYear || !data) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const taxReturn: TaxReturn = {
      id: `return_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: payload.userId,
      type,
      taxYear,
      status: 'draft',
      data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    taxReturnStorage.create(taxReturn);

    return NextResponse.json({ return: taxReturn }, { status: 201 });
  } catch (error) {
    console.error('Create tax return error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
