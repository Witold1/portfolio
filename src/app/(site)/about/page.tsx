import type {Metadata} from 'next'
import '../../../styles/home.css'
import {MDXRemote} from 'next-mdx-remote/rsc'
import BrandLinkIcon from '../../../components/content/BrandLinkIcon'
import {devAboutElement} from '../../../lib/tina/devServer'
import {loadPageYaml} from '../../../lib/content/pageYaml'
import {ABOUT_COPY} from '../../../lib/siteCopy'
import {absolutePageUrl, SITE_ORGANIZATION} from '../../../lib/site'

function avatarSrc(path: string) {
  const raw = path.trim() || '/about-avatar.png'
  if (/^https?:\/\//i.test(raw)) return raw
  const base = process.env.NEXT_PUBLIC_BASE_PATH || ''
  const file = raw.startsWith('/') ? raw : `/${raw}`
  return `${base}${file}`
}

function AboutLink({href, children}: {href?: string; children?: React.ReactNode}) {
  const url = typeof href === 'string' ? href : ''
  const linkedIn = /linkedin\.com/i.test(url)
  const github = /github\.com/i.test(url)
  return (
    <a
      href={url}
      className={`content-link content-link--external${linkedIn ? ' content-link--linkedin' : ''}${github ? ' content-link--git' : ''}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      {linkedIn ? <BrandLinkIcon name="brand-linkedin" variant="content" /> : null}
      {github ? <BrandLinkIcon name="brand-git" wordmark variant="content" /> : null}
      {children}
    </a>
  )
}

export const metadata: Metadata = {
  title: "About - Witold's Data Consulting",
  description: 'Background, skills, and focus areas.',
  alternates: {canonical: absolutePageUrl('/about/')},
  openGraph: {
    type: 'website',
    siteName: SITE_ORGANIZATION,
    title: "About - Witold's Data Consulting",
    description: 'Background, skills, and focus areas.',
    url: absolutePageUrl('/about/'),
  },
}

function AboutCopy({
  linkedInUrl,
  githubUrl,
}: {
  linkedInUrl: string
  githubUrl: string
}) {
  return (
    <>
      <p className="about-intro__body">
        Hello,{' '}
        <a
          href={linkedInUrl}
          className="content-link content-link--external content-link--linkedin"
          target="_blank"
          rel="noopener noreferrer"
        >
          <BrandLinkIcon name="brand-linkedin" variant="content" />
          Witold1
        </a>{' '}
        is here. You might recognize me from analytical projects, blog comments, and data
        visualization work scattered around the web.
      </p>

      <p className="about-intro__body">
        The consulting side started small. I was a teaching assistant for programming and analytics
        classes and spent a lot of late nights in a college dorm helping people understand homeworks,
        wrangle spreadsheets, and turn messy datasets into something insightful. Those side requests
        kept coming, and eventually it made sense to treat the work as its own thing.
      </p>

      <p className="about-intro__body">
        If you&apos;re interested in collaborating on a project, don&apos;t hesitate to reach out.
        Find me on{' '}
        <a
          href={linkedInUrl}
          className="content-link content-link--external content-link--linkedin"
          target="_blank"
          rel="noopener noreferrer"
        >
          <BrandLinkIcon name="brand-linkedin" variant="content" />
          LinkedIn
        </a>{' '}
        and{' '}
        <a
          href={githubUrl}
          className="content-link content-link--external content-link--git"
          target="_blank"
          rel="noopener noreferrer"
        >
          <BrandLinkIcon name="brand-git" wordmark variant="content" />
          GitHub
        </a>
        .
      </p>
    </>
  )
}

export default async function About() {
  const live = await devAboutElement()
  if (live) return live

  const page = loadPageYaml('about.yaml')
  const body = typeof page?.body === 'string' ? page.body : ''
  const avatar =
    typeof page?.avatar === 'string' && page.avatar.trim()
      ? page.avatar
      : '/about-avatar.png'

  return (
    <div className="content-page flex flex-col">
      <div className="content-main flex-grow">
        <div className="content-reading">
          <article className="about-intro">
            <h1 className="sr-only">{typeof page?.title === 'string' ? page.title : 'About'}</h1>

            <div className="about-intro__copy">
              {body ? (
                <MDXRemote source={body} components={{p: AboutParagraph, a: AboutLink}} />
              ) : (
                <AboutCopy linkedInUrl={ABOUT_COPY.linkedInUrl} githubUrl={ABOUT_COPY.githubUrl} />
              )}
            </div>

            <div className="about-intro__media">
              <img
                className="about-intro__avatar"
                src={avatarSrc(avatar)}
                alt=""
                width={280}
                height={280}
              />
            </div>
          </article>
        </div>
      </div>
    </div>
  )
}

function AboutParagraph({children}: {children?: React.ReactNode}) {
  return <p className="about-intro__body">{children}</p>
}
