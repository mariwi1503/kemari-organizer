import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BlogDetailView } from "@/components/public/BlogView";
import { INITIAL_DATABASE } from "@/lib/seed";

export function generateStaticParams() {
  return INITIAL_DATABASE.blogPosts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = INITIAL_DATABASE.blogPosts.find((p) => p.slug === slug);
  if (!post) {
    return {
      title: "Jurnal Pernikahan",
    };
  }
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: [post.coverImage],
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <BlogDetailView slug={slug} />
      </main>
      <Footer />
    </>
  );
}
