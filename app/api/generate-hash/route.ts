import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    const clientSecret = process.env.CLEARFEED_CLIENT_SECRET;

    if (!clientSecret) {
      return NextResponse.json(
        { error: 'Client secret not configured' },
        { status: 500 }
      );
    }

    // Generate HMAC hash
    const hash = crypto
      .createHmac('sha256', clientSecret)
      .update(email)
      .digest('hex');

    return NextResponse.json({ hash });
  } catch (error) {
    console.error('Error generating hash:', error);
    return NextResponse.json(
      { error: 'Failed to generate hash' },
      { status: 500 }
    );
  }
}
