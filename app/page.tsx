import Link from "next/link";
import { localeFrom, withLocale } from "@/lib/i18n";

export default async function Home({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const locale = localeFrom((await searchParams).lang);
  const en = locale === "en";
  return (
    <main className="launch-page">
      <div className="launch-orb launch-orb-one" />
      <div className="launch-orb launch-orb-two" />
      <nav className="language-toggle" aria-label="Language">
        <Link className={!en ? "active" : ""} href="/?lang=ko" lang="ko">한국어</Link>
        <Link className={en ? "active" : ""} href="/?lang=en" lang="en">EN</Link>
      </nav>
      <section className="launch-card">
        <div className="brand-mark" aria-hidden="true"><span>✦</span></div>
        <p className="eyebrow">OPEN MAKING CLASSROOM</p>
        <h1>{en ? <>When you get stuck,<br /><em>take the next step—not the answer.</em></> : <>막혔을 때,<br /><em>답 대신 다음 한 걸음.</em></>}</h1>
        <p className="launch-copy">
          {en ? <>Maker TA turns trial and error into learning,<br />and tells teachers where—and how—to step in.</> : <>Maker TA는 아이의 시행착오를 배움으로 바꾸고,<br />선생님에게 지금 개입할 모둠과 방법을 알려줘요.</>}
        </p>
        <div className="launch-actions">
          <Link className="button button-primary button-large" href={withLocale("/teacher", locale)}>
            <span>{en ? "Explore the sample class" : "샘플 수업 둘러보기"}</span><span aria-hidden="true">→</span>
          </Link>
          <Link className="button button-secondary button-large" href={withLocale("/new", locale)}>
            <span>{en ? "Start a new class" : "새 수업 시작하기"}</span><span aria-hidden="true">→</span>
          </Link>
        </div>
        <Link className="sample-student-link" href={withLocale("/student/group-1", locale)}>{en ? "Or open the sample Group 1 tablet" : "또는 샘플 1모둠 태블릿 열기"}</Link>
        <div className="launch-proof">
          <span><b>12</b> {en ? "groups" : "개 모둠"}</span><i />
          <span><b>{en ? "5 sec" : "5초"}</b> {en ? "live refresh" : "마다 갱신"}</span><i />
          <span><b>{en ? "Experiment" : "답보다"}</b> {en ? "before answers" : "실험"}</span>
        </div>
      </section>
    </main>
  );
}
