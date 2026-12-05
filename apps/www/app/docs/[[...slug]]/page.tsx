import { findNeighbour } from "fumadocs-core/page-tree";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DocsCopyPage } from "@/components/docs-copy-page";
import { DocsTableOfContents } from "@/components/docs-toc";
import { getPageImage, getPageMarkdownUrl, source } from "@/lib/source";
import { ROUTES } from "@/lib/site-config";
import { absoluteUrl, formatTitleFromSlug } from "@/lib/utils";
import { mdxComponents } from "@/mdx-components";
import { BreadcrumbJsonLd } from "@/seo/json-ld";
import { createPageMetadata } from "@/seo/metadata";

export const revalidate = false;
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: {
  params: Promise<{ slug?: string[] }>;
}) {
  const params = await props.params;
  const page = source.getPage(params.slug);

  if (!page) {
    notFound();
  }

  return createPageMetadata({
    title: page.data.title,
    description: page.data.description,
    path: page.url,
    ogImage: getPageImage(page).url,
    ogType: "article",
  });
}

function buildBreadcrumbs(slugs: string[], title: string, url: string) {
  const items: { name: string; path: string }[] = [
    { name: "Home", path: ROUTES.HOME },
  ];

  if (slugs.length === 0) {
    items.push({ name: "Docs", path: ROUTES.DOCS });
    return items;
  }

  items.push({ name: "Docs", path: ROUTES.DOCS });

  let current = ROUTES.DOCS;
  for (let i = 0; i < slugs.length - 1; i += 1) {
    const seg = slugs[i];
    if (!seg) {
      continue;
    }
    current += `/${seg}`;
    items.push({ name: formatTitleFromSlug(seg), path: current });
  }

  items.push({ name: title, path: url });
  return items;
}

export default async function DocsPage(props: {
  params: Promise<{ slug?: string[] }>;
}) {
  const params = await props.params;
  const page = source.getPage(params.slug);

  if (!page) {
    notFound();
  }

  const doc = page.data;
  const MdxContent = doc.body;
  const neighbours = findNeighbour(source.pageTree, page.url);
  const markdownUrl = getPageMarkdownUrl(page).url;
  const breadcrumbs = buildBreadcrumbs(params.slug ?? [], doc.title, page.url);
  const hasToc = doc.toc.length > 0;

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />

      <div className="flex min-w-0 flex-1 items-start gap-10 xl:gap-12">
        <div className="w-full min-w-0 max-w-4xl flex-1">
          <div className="flex max-w-2xl flex-col items-start gap-2">
            <h1 className="scroll-m-20 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {doc.title}
            </h1>
            {doc.description ? (
              <p className="text-base leading-relaxed text-muted-foreground">
                {doc.description}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <DocsCopyPage
                markdownUrl={markdownUrl}
                pageUrl={absoluteUrl(page.url)}
              />
              <DocsTableOfContents
                toc={doc.toc}
                variant="dropdown"
                className="xl:hidden"
              />
            </div>
          </div>

          <article className="typeset typeset-docs mt-8 w-full min-w-0 max-w-none">
            <MdxContent components={mdxComponents} />
          </article>

          <nav
            aria-label="Pagination"
            className="mt-14 grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {neighbours.previous ? (
              <Link
                href={neighbours.previous.url}
                className="group flex flex-col gap-1 rounded-xl border border-line bg-transparent p-4 transition-colors hover:border-foreground/30"
              >
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <ArrowLeftIcon className="size-3 transition-transform group-hover:-translate-x-0.5" />
                  Previous
                </span>
                <span className="text-sm font-medium text-foreground">
                  {neighbours.previous.name}
                </span>
              </Link>
            ) : (
              <div />
            )}

            {neighbours.next ? (
              <Link
                href={neighbours.next.url}
                className="group flex flex-col items-end gap-1 rounded-xl border border-line bg-transparent p-4 text-right transition-colors hover:border-foreground/30"
              >
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  Next
                  <ArrowRightIcon className="size-3 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="text-sm font-medium text-foreground">
                  {neighbours.next.name}
                </span>
              </Link>
            ) : null}
          </nav>
        </div>

        {hasToc ? (
          <DocsTableOfContents toc={doc.toc} pagePath={page.path} />
        ) : (
          <div aria-hidden="true" className="hidden w-52 shrink-0 xl:block" />
        )}
      </div>
    </>
  );
}
