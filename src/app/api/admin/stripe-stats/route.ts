import Stripe from 'stripe'
import { NextResponse } from 'next/server'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function GET() {
  try {
    const [subscriptions, charges] = await Promise.all([
      stripe.subscriptions.list({ status: 'active', limit: 100 }),
      stripe.charges.list({ limit: 100 }),
    ])

    const activeSubscriptions = subscriptions.data.length
    const mrr = activeSubscriptions * 9 // $9/month per subscriber

    const totalRevenue = charges.data
      .filter(c => c.paid && !c.refunded)
      .reduce((sum, c) => sum + c.amount, 0) / 100 // cents → dollars

    return NextResponse.json({ activeSubscriptions, mrr, totalRevenue })
  } catch {
    return NextResponse.json({ activeSubscriptions: 0, mrr: 0, totalRevenue: 0 })
  }
}
