import type { Metadata } from 'next'
import { buildPageMetadata, type Locale } from '@/lib/page-metadata'
import { getBlogPosts } from '@/lib/supabase/queries'
import { normalizarIdioma } from '@/lib/blog/traducoes'
import Blog from '@/views/Blog'

export const revalidate = 3600

export async function generateMetadata(
  { params }: { params: Promise<{ lang: string }> }
): Promise<Metadata> {
  const { lang } = await params
  return buildPageMetadata('blog', lang as Locale)
}

export default async function BlogPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const posts = await getBlogPosts(normalizarIdioma(lang))
  return <Blog initialPosts={posts} />
}
