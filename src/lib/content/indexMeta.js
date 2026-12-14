import {absolutePageUrl, SITE_ORGANIZATION} from '../site'
import {loadPageYaml} from './pageYaml'
import {mergeIndexCopy} from '../siteCopy'

/** Metadata for a YAML-backed index (blog, projects, gallery). */
export function indexMetadata(defaults, yamlFile, pathname) {
  const copy = mergeIndexCopy(defaults, loadPageYaml(yamlFile))
  return {
    title: copy.title,
    description: copy.description,
    alternates: {canonical: absolutePageUrl(pathname)},
    openGraph: {
      type: 'website',
      siteName: SITE_ORGANIZATION,
      title: copy.title,
      description: copy.description,
      url: absolutePageUrl(pathname),
    },
  }
}
