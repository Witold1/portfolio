'use client';

import { useAdminPrefs } from '../admin/AdminPrefsProvider';
import { formatContentMetaParts } from '../../lib/content/contentDate';

/** Created / optional edited|polished / optional version - reacts to admin calendar Easter egg. */
export default function ContentMetaLine({
  created,
  edited,
  polished,
  version,
  tinaFields = null,
}) {
  const { dateCalendar } = useAdminPrefs();
  const { dateLabel, editedLabel, versionLabel } = formatContentMetaParts(
    { created, edited, polished, version },
    { calendar: dateCalendar }
  );
  if (!dateLabel && !editedLabel && !versionLabel) return null;

  return (
    <>
      {dateLabel ? (
        <span className="content-meta-line__created" data-tina-field={tinaFields?.created}>
          {dateLabel}
        </span>
      ) : null}
      {editedLabel ? (
        <span className="content-meta-line__edited" data-tina-field={tinaFields?.polished || tinaFields?.edited}>
          {editedLabel}
        </span>
      ) : null}
      {versionLabel ? (
        <span className="content-meta-line__version" data-tina-field={tinaFields?.version}>
          {versionLabel}
        </span>
      ) : null}
    </>
  );
}
