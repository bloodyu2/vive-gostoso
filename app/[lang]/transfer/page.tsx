import type { Metadata } from 'next'
import { buildPageMetadata } from '@/lib/page-metadata'
import Transfer from '@/views/Transfer'

export const revalidate = 1800

export async function generateMetadata(
  { params }: { params: Promise<{ lang: string }> }
): Promise<Metadata> {
  const { lang } = await params
  return buildPageMetadata('transfer', lang)
}

// Transfer fetches data client-side via useTransfers hook (gostoso_transfers table)
export default function TransferPage() {
  return <Transfer />
}
