import ProjectsIndexView from '../../../components/content/ProjectsIndexView'
import {getAllContent} from '../../../lib/content'
import {indexMetadata} from '../../../lib/content/indexMeta'
import {loadPageYaml} from '../../../lib/content/pageYaml'
import {stripUndefined} from '../../../lib/stripUndefined'
import {PROJECT_INDEX_COPY} from '../../../lib/siteCopy'
import {devProjectIndexElement} from '../../../lib/tina/devServer'

export const metadata = indexMetadata(PROJECT_INDEX_COPY, 'projects.yaml', '/projects/')

export default async function ProjectsIndexPage() {
  const projects = stripUndefined(getAllContent('projects'))
  const indexDoc = stripUndefined(loadPageYaml('projects.yaml'))
  const live = await devProjectIndexElement({projects, indexDoc})
  if (live) return live
  return <ProjectsIndexView projects={projects} indexDoc={indexDoc} />
}
