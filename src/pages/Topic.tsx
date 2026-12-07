import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Page } from '@/components/shell/AppShell'
import { Blocks } from '@/components/academic/Blocks'
import { RichText } from '@/components/academic/RichText'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Badge, Code, EmptyState, Figure, MasteryStrip, PageHeader, SectionTitle, StatusBadge } from '@/components/ui/display'
import { SAMPLE_PAPERS, paperRef, seriesLabel } from '@/data/papers'
import { QUESTIONS } from '@/data/questions'
import { KIND_LABEL, RESOURCES } from '@/data/resources'
import { subjectById } from '@/data/subjects'
import { SYLLABUS, topicById } from '@/data/syllabus'
import { relativeDay } from '@/lib/date'
import { pct, plural } from '@/lib/utils'
import { mastery, statusOf } from '@/services/insights'
import { startPractice } from '@/store/actions'
import { useApp } from '@/store/store'

export default function TopicPage() {
  const { subjectId = '', topicId = '' } = useParams()
  const state = useApp()
  const navigate = useNavigate()
  const subject = subjectById(subjectId)
  const topic = topicById(topicId)

  if (!subject || !topic || topic.content !== subject.content) {
    return (
      <Page>
        <EmptyState title="Topic not found" action={<ButtonLink to="/subjects">My subjects</ButtonLink>} />
      </Page>
    )
  }

  const stat = state.topicStats[topic.id]
  const value = mastery(stat)
  const status = statusOf(value)
  const unit = SYLLABUS[topic.content].find((u) => u.topics.some((t) => t.id === topic.id))!
  const resources = RESOURCES.filter((r) => r.topicId === topic.id)
  const [lead, ...rest] = resources
  const questions = QUESTIONS.filter((q) => q.topicId === topic.id)
  const paperQuestions = SAMPLE_PAPERS.filter((p) => p.subjectId === subject.id).flatMap((p) =>
    p.questions!.filter((q) => q.topicId === topic.id).map((q) => ({ p, q })),
  )

  const attempt = (ids: string[]) => {
    startPractice(subject.id, ids)
    navigate('/practice/session')
  }

  return (
    <Page>
      <PageHeader
        eyebrow={
          <>
            <Link to={`/subjects/${subject.id}`} className="hover:text-ink hover:underline">
              {subject.name} <Code>{subject.code}</Code>
            </Link>{' '}
            / <Link to={`/subjects/${subject.id}?tab=syllabus`} className="hover:text-ink hover:underline">{unit.title}</Link>
          </>
        }
        title={topic.title}
        description={topic.summary}
        actions={
          <>
            <ButtonLink to={`/tutor?subject=${subject.id}&topic=${topic.id}`}>Ask the tutor</ButtonLink>
            {questions.length > 0 && (
              <Button variant="primary" onClick={() => attempt(questions.map((q) => q.id))}>
                Practise {plural(questions.length, 'question')}
              </Button>
            )}
          </>
        }
      />

      <div className="mb-8 flex flex-wrap items-center gap-x-10 gap-y-4 border-y border-line py-4">
        <div>
          <div className="mb-1.5 text-muted t-caption">Marks you usually secure</div>
          <div className="flex items-center gap-3">
            <MasteryStrip value={value} status={status} />
            <span className="font-semibold num">{value === null ? '—' : pct(value)}</span>
            <StatusBadge status={status} />
          </div>
        </div>
        <Figure label="Covered" value={pct(stat?.coverage ?? 0)} />
        <Figure label="Marks attempted" value={stat?.available ?? 0} />
        <Figure label="Last studied" value={stat?.lastStudied ? relativeDay(stat.lastStudied) : 'Not yet'} />
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0 space-y-10">
          <section>
            <SectionTitle aside={lead && <Link to={`/resources/${lead.id}`} className="text-accent hover:underline">Open in reader</Link>}>
              Learn
            </SectionTitle>
            {lead ? (
              <article className="panel p-5 sm:p-7">
                <div className="mb-5">
                  <Badge>{KIND_LABEL[lead.kind]}</Badge>
                  <h3 className="mt-2 t-title">{lead.title}</h3>
                </div>
                <Blocks blocks={lead.blocks} />
              </article>
            ) : (
              <div className="panel">
                <EmptyState
                  title="No notes for this topic yet"
                  description="The prototype includes notes for selected topics. The tutor and exam questions still work."
                  action={<ButtonLink to={`/resources?subject=${topic.content}`}>Browse {subject.name} resources</ButtonLink>}
                />
              </div>
            )}
          </section>

          <section>
            <SectionTitle aside="Written by Parhai">Examination-style questions</SectionTitle>
            {questions.length ? (
              <ol className="panel divide-y divide-line">
                {questions.map((q, i) => (
                  <li key={q.id} className="flex items-start gap-4 px-4 py-3.5">
                    <span className="w-4 shrink-0 pt-0.5 font-mono text-muted t-small">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="reading !text-[0.98rem] !leading-relaxed">
                        <RichText>{q.stem}</RichText>
                      </div>
                      <div className="mt-1 flex flex-wrap gap-x-3 text-muted t-caption">
                        <span className="font-mono">[{q.points.length}]</span>
                        <span className="capitalize">{q.difficulty}</span>
                        <span className="capitalize">{q.skill}</span>
                      </div>
                    </div>
                    <Button size="sm" onClick={() => attempt([q.id])} aria-label={`Attempt question ${i + 1}`}>
                      Attempt
                    </Button>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-muted">No bank questions for this topic in the prototype.</p>
            )}
          </section>
        </div>

        <aside className="space-y-8">
          {rest.length > 0 && (
            <section>
              <SectionTitle>More on this topic</SectionTitle>
              <ul className="divide-y divide-line border-y border-line">
                {rest.map((r) => (
                  <li key={r.id}>
                    <Link to={`/resources/${r.id}`} className="block py-2.5 hover:underline">
                      <div className="font-medium t-small">{r.title}</div>
                      <div className="text-muted t-caption">{KIND_LABEL[r.kind]}</div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {paperQuestions.length > 0 && (
            <section>
              <SectionTitle>In sample papers</SectionTitle>
              <ul className="divide-y divide-line border-y border-line">
                {paperQuestions.map(({ p, q }) => (
                  <li key={`${p.id}-${q.number}`}>
                    <Link to={`/past-papers/${p.id}`} className="flex items-center justify-between gap-3 py-2.5 t-small hover:underline">
                      <span>
                        <Code>{paperRef(p)}</Code> question {q.number}
                      </span>
                      <span className="text-muted t-caption">{seriesLabel(p)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section>
            <SectionTitle>{unit.title}</SectionTitle>
            <ul className="border-y border-line py-1">
              {unit.topics.map((t) => (
                <li key={t.id}>
                  <Link
                    to={`/subjects/${subject.id}/topics/${t.id}`}
                    aria-current={t.id === topic.id ? 'page' : undefined}
                    className="flex items-center justify-between gap-2 py-1.5 text-muted t-small hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink"
                  >
                    {t.title}
                    <ChevronRight className="size-3.5 shrink-0" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </Page>
  )
}
