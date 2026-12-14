'use client';

import { useMemo, useState } from 'react';
import { filterVisibleContent } from '../../lib/content/hidden';
import ContentCard from './ContentCard';
import ContentLayoutToolbar from './ContentLayoutToolbar';
import ContentBreadcrumb from './ContentBreadcrumb';
import { useAdminPrefs } from '../admin/AdminPrefsProvider';
import { devSafeTinaField } from '../../lib/tina/devClient';
import { PROJECT_INDEX_COPY, mergeIndexCopy } from '../../lib/siteCopy';

export default function ProjectsIndexView({ projects, indexDoc }) {
  const copy = mergeIndexCopy(PROJECT_INDEX_COPY, indexDoc);
  const { showHiddenGallery } = useAdminPrefs();
  const [layout, setLayout] = useState('list');
  const visibleProjects = useMemo(
    () => filterVisibleContent(projects, { showHidden: showHiddenGallery }),
    [projects, showHiddenGallery],
  );

  const projectsBreadcrumbItems = [
    { href: '/', label: 'Home' },
    {
      label: copy.heading,
      title: copy.breadcrumbTitle,
      tinaField: devSafeTinaField(indexDoc, 'heading'),
    },
  ];

  return (
    <div className="content-page flex flex-col">
      <div className="content-main flex-grow">
        <div className="content-reading">
          <div className="content-breadcrumb-rail">
            <ContentBreadcrumb items={projectsBreadcrumbItems} />
          </div>
          <div className="content-index-body">
            <div className="content-primary-stack">
              {visibleProjects.length > 0 ? (
                <div className="content-primary-controls">
                  <ContentLayoutToolbar
                    layout={layout}
                    onGrid={() => setLayout('grid')}
                    onList={() => setLayout('list')}
                  />
                </div>
              ) : null}
              <div
                className={`content-primary${layout === 'list' ? ' content-primary--list' : ''}`}
              >
                {visibleProjects.map((project) => (
                  <ContentCard
                    key={project.slug}
                    kind="project"
                    href={`/projects/${project.slug}`}
                    title={project.title}
                    subtitle={project.subtitle}
                    excerpt={project.excerpt}
                    created={project.created}
                    image={project.coverImage}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
