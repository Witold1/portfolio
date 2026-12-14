'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { filterVisibleContent } from '../../lib/content/hidden';
import { getPopularPosts } from '../../lib/content/popularPosts';
import { blogIndexHref } from '../../lib/content/blogQuery';
import {
  collectSidebarTagsFromPosts,
  formatTagBreadcrumbLabel,
  postHasTagParam,
  prettyTagLabelFromParam,
  tagToParam,
} from '../../lib/content/tags';
import ContentCard from './ContentCard';
import ContentLayoutToolbar from './ContentLayoutToolbar';
import ToolbarIcon from './ToolbarIcon';
import ContentBreadcrumb from './ContentBreadcrumb';
import { useAdminPrefs } from '../admin/AdminPrefsProvider';
import { devSafeTinaField } from '../../lib/tina/devClient';
import { BLOG_INDEX_COPY, mergeIndexCopy, publicAssetSrc } from '../../lib/siteCopy';

function readBlogQuery() {
  const sp = new URLSearchParams(window.location.search);
  const raw = sp.get('tag') || '';
  return {
    tag: raw ? tagToParam(raw) : '',
    sort: sp.get('sort') === 'featured' ? 'featured' : 'time',
  };
}

export default function BlogIndexView({ posts, indexDoc }) {
  const copy = mergeIndexCopy(BLOG_INDEX_COPY, indexDoc);
  const { showHiddenGallery } = useAdminPrefs();
  const [layout, setLayout] = useState('list');
  const [query, setQuery] = useState(null);

  const readQuery = useCallback(() => {
    setQuery(readBlogQuery());
  }, []);

  useEffect(() => {
    readQuery();
    window.addEventListener('popstate', readQuery);
    return () => window.removeEventListener('popstate', readQuery);
  }, [readQuery]);

  const onQueryLinkClick = useCallback(
    (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      window.history.pushState(null, '', event.currentTarget.href);
      readQuery();
    },
    [readQuery],
  );

  const activeTagSlug = query?.tag || '';
  const sortMode = query?.sort === 'featured' ? 'featured' : 'time';

  const visiblePosts = useMemo(
    () => filterVisibleContent(posts, { showHidden: showHiddenGallery }),
    [posts, showHiddenGallery],
  );
  const popularPosts = useMemo(() => getPopularPosts(visiblePosts), [visiblePosts]);
  const tagIndex = useMemo(() => collectSidebarTagsFromPosts(visiblePosts), [visiblePosts]);

  const filteredPosts = useMemo(() => {
    if (!activeTagSlug) return visiblePosts;
    return visiblePosts.filter((p) => postHasTagParam(p, activeTagSlug));
  }, [visiblePosts, activeTagSlug]);

  const filteredPopular = useMemo(() => {
    if (!activeTagSlug) return popularPosts;
    return popularPosts.filter((p) => postHasTagParam(p, activeTagSlug));
  }, [popularPosts, activeTagSlug]);

  const globalPopularSlugs = useMemo(
    () => new Set(popularPosts.map((p) => p.slug)),
    [popularPosts],
  );

  const pinnedSlugs = useMemo(
    () => new Set(filteredPopular.map((p) => p.slug)),
    [filteredPopular],
  );

  const otherPosts = useMemo(() => {
    const rest = filteredPosts.filter((p) => !pinnedSlugs.has(p.slug));
    return [...rest].sort((a, b) =>
      String(b.created || '').localeCompare(String(a.created || '')),
    );
  }, [filteredPosts, pinnedSlugs]);

  const postsChronological = useMemo(
    () =>
      [...filteredPosts].sort((a, b) =>
        String(b.created || '').localeCompare(String(a.created || '')),
      ),
    [filteredPosts],
  );

  useEffect(() => {
    if (!query) return undefined;
    const base = copy.title;
    if (!activeTagSlug) {
      document.title = base;
      return undefined;
    }
    document.title = `Tag: ${prettyTagLabelFromParam(activeTagSlug)} | ${base}`;
    return () => {
      document.title = base;
    };
  }, [query, activeTagSlug, copy.title]);

  const breadcrumbItems = useMemo(() => {
    const home = { href: '/', label: 'Home' };
    const blog = {
      href: '/blog/',
      label: copy.heading,
      title: copy.breadcrumbTitle,
      tinaField: devSafeTinaField(indexDoc, 'heading'),
    };
    if (!activeTagSlug) {
      return [home, { label: copy.heading, title: copy.breadcrumbTitle, tinaField: blog.tinaField }];
    }
    return [home, blog, { label: formatTagBreadcrumbLabel(activeTagSlug) }];
  }, [activeTagSlug, copy.heading, copy.breadcrumbTitle, indexDoc]);

  return (
    <div className="content-page flex flex-col">
      <div className="content-main">
        <div className="content-reading">
          <div className="content-breadcrumb-rail">
            <ContentBreadcrumb items={breadcrumbItems} />
          </div>
          <div className="content-shell">
            {activeTagSlug ? (
              <div className="blog-tag-filter-banner">
                <p>
                  Showing posts tagged <strong>{prettyTagLabelFromParam(activeTagSlug)}</strong>.{' '}
                  <Link
                    href={blogIndexHref({ sort: sortMode })}
                    className="blog-tag-filter-clear"
                    onClick={onQueryLinkClick}
                  >
                    Clear filter
                  </Link>
                </p>
              </div>
            ) : null}
            <div className="content-primary-stack">
              {filteredPosts.length > 0 ? (
                <div className="content-primary-controls">
                  <ContentLayoutToolbar
                    layout={layout}
                    onGrid={() => setLayout('grid')}
                    onList={() => setLayout('list')}
                  />
                  <div className="content-sort" role="group" aria-label="Sort posts">
                    <span className="content-section-label">Order</span>
                    <Link
                      href={blogIndexHref({ tag: activeTagSlug, sort: 'featured' })}
                      className={`content-sort-link${sortMode === 'featured' ? ' content-sort-link--active' : ''}`}
                      aria-current={sortMode === 'featured' ? 'true' : undefined}
                      onClick={onQueryLinkClick}
                    >
                      <ToolbarIcon name="order-featured" />
                      <span>Featured first</span>
                    </Link>
                    <Link
                      href={blogIndexHref({ tag: activeTagSlug, sort: 'time' })}
                      className={`content-sort-link${sortMode === 'time' ? ' content-sort-link--active' : ''}`}
                      aria-current={sortMode === 'time' ? 'true' : undefined}
                      onClick={onQueryLinkClick}
                    >
                      <ToolbarIcon name="order-newest" />
                      <span>Newest first</span>
                    </Link>
                  </div>
                </div>
              ) : null}
              <div
                className={`content-primary${layout === 'list' ? ' content-primary--list' : ''}`}
              >
                {sortMode === 'featured' && filteredPopular.length > 0 ? (
                  <section className="content-popular-section" aria-label="Featured posts">
                    {filteredPopular.map((post) => (
                      <ContentCard
                        key={`feat-${post.slug}`}
                        featured
                        href={`/blog/${post.slug}`}
                        title={post.title}
                        subtitle={post.subtitle}
                        excerpt={post.excerpt}
                        created={post.created}
                        image={post.coverImage}
                      />
                    ))}
                  </section>
                ) : null}
                {filteredPosts.length === 0 ? (
                  <p className="blog-tag-empty text-gray-700 dark:text-gray-400">
                    No posts with this tag.{' '}
                    <Link
                      href={blogIndexHref({ sort: sortMode })}
                      className="blog-tag-filter-clear"
                      onClick={onQueryLinkClick}
                    >
                      View all posts
                    </Link>
                  </p>
                ) : sortMode === 'time' ? (
                  postsChronological.map((post) => (
                    <ContentCard
                      key={post.slug}
                      featured={globalPopularSlugs.has(post.slug)}
                      href={`/blog/${post.slug}`}
                      title={post.title}
                      subtitle={post.subtitle}
                      excerpt={post.excerpt}
                      created={post.created}
                      image={post.coverImage}
                    />
                  ))
                ) : (
                  otherPosts.map((post) => (
                    <ContentCard
                      key={post.slug}
                      href={`/blog/${post.slug}`}
                      title={post.title}
                      subtitle={post.subtitle}
                      excerpt={post.excerpt}
                      created={post.created}
                      image={post.coverImage}
                    />
                  ))
                )}
              </div>
            </div>
            <aside className="content-aside">
              <div className="content-sidecard">
                <div className="content-sidecard-media" data-tina-field={devSafeTinaField(indexDoc, 'sidebarImage')}>
                  <img
                    src={publicAssetSrc(copy.sidebarImage)}
                    width={512}
                    height={512}
                    alt=""
                    className="content-sidecard-media-img"
                  />
                </div>
                <p data-tina-field={devSafeTinaField(indexDoc, 'sidebarIntro')}>{copy.sidebarIntro}</p>
              </div>
              <div className="content-sidecard">
                <h2>Tags</h2>
                {tagIndex.length ? (
                  <div className="content-tag-index" role="list" aria-label="Browse by tag">
                    {tagIndex.map(({ param, label }) => (
                      <Link
                        key={param}
                        role="listitem"
                        href={blogIndexHref({ tag: param, sort: sortMode })}
                        className={`blog-tag-chip content-tag-index-link${
                          activeTagSlug === param ? ' blog-tag-chip--active' : ''
                        }`}
                        onClick={onQueryLinkClick}
                      >
                        {label}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="content-tag-index-empty">No tags in posts yet.</p>
                )}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
