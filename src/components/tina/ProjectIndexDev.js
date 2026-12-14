'use client'

import TinaPageLive from './TinaPageLive'
import ProjectsIndexView from '../content/ProjectsIndexView'

/** Local-dev projects index: live YAML heading, same project list. */
export default function ProjectIndexDev({ projects, tina, indexDoc }) {
  if (tina?.query && tina?.data) {
    return (
      <TinaPageLive
        query={tina.query}
        variables={tina.variables}
        data={tina.data}
        collection="projectIndex"
      >
        {(liveDoc) => (
          <ProjectsIndexView projects={projects} indexDoc={liveDoc || indexDoc} />
        )}
      </TinaPageLive>
    )
  }
  return <ProjectsIndexView projects={projects} indexDoc={indexDoc} />
}
