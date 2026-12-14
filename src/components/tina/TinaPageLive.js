'use client'

import {useTina} from 'tinacms/dist/react'
import {tinaSelectForm} from '../../lib/tina/documentPath'

/**
 * Bind a singleton page document in the visual editor, then render with the live doc.
 */
export default function TinaPageLive({query, variables, data, collection, children}) {
  const selectForm = tinaSelectForm(collection, variables)
  const live = useTina({
    query,
    variables,
    data,
    ...(selectForm ? {experimental___selectFormByFormId: selectForm} : {}),
  })
  return children(live?.data?.[collection] ?? null)
}
