import Link from "next/link";

export default function Home() {
  return (
    <main className="launch-page">
      <div className="launch-orb launch-orb-one" />
      <div className="launch-orb launch-orb-two" />
      <section className="launch-card">
        <div className="brand-mark" aria-hidden="true"><span>✦</span></div>
        <p className="eyebrow">OPEN MAKING CLASSROOM</p>
        <h1>막혔을 때,<br /><em>답 대신 다음 한 걸음.</em></h1>
        <p className="launch-copy">
          Maker TA는 아이의 시행착오를 배움으로 바꾸고,<br />
          선생님에게 지금 개입할 모둠과 방법을 알려줘요.
        </p>
        <div className="launch-actions">
          <Link className="button button-primary button-large" href="/teacher">
            <span>선생님 대시보드</span><span aria-hidden="true">→</span>
          </Link>
          <Link className="button button-secondary button-large" href="/student/group-1">
            <span>1모둠 태블릿</span><span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="launch-proof">
          <span><b>12</b>개 모둠</span><i />
          <span><b>5초</b>마다 갱신</span><i />
          <span><b>답보다</b> 실험</span>
        </div>
      </section>
    </main>
  );
}
