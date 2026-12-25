import { ApplyForm } from "@/components/ApplyForm";
import { MobileApplyBar } from "@/components/MobileApplyBar";

export default function HomePage() {
  return (
    <div className="site">
      <a className="skip" href="#apply">
        Skip to application
      </a>
      <div className="atmosphere" aria-hidden="true">
        <svg className="waves" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <path d="M-40 620c180-80 280-40 430-90s250-150 430-120 250 140 430 90 220-150 270-170" />
          <path d="M-20 700c200-70 300-20 460-80s240-140 420-110 260 150 450 100 230-140 280-160" />
          <path d="M-30 780c190-60 310-10 470-70s230-130 410-100 270 140 460 90 220-130 270-150" />
        </svg>
      </div>

      <header className="topbar">
        <div className="wrap topbar-inner">
          <a className="brand" href="#top">
            <img
              className="brand-logo"
              src="/images/blackshore-logo-framed-crop.png"
              alt="Blackshore Financial"
            />
          </a>
          <a className="top-cta" href="#apply">
            Apply
          </a>
        </div>
      </header>

      <main id="top">
        <section className="hero wrap">
          <div className="hero-copy">
            <img
              className="hero-logo"
              src="/images/blackshore-logo-framed-crop.png"
              alt="Blackshore Financial"
            />
            <p className="pill">
              <span className="live-dot" />
              BLACKSHORE FINANCIAL · NOW RECRUITING
            </p>
            <h1>
              Built for
              <br />
              competitors.
              <br />
              <span className="grad">100% uncapped.</span>
            </h1>
            <p className="lede">
              Remote life insurance sales for athletes and coachable 18–30s.
              <br />
              Get licensed, get trained, and earn commission on what you close.
            </p>
            <div className="hero-actions" id="hero-actions">
              <a className="btn btn-primary" href="#apply">
                Apply in 60 Seconds →
              </a>
              <a className="btn btn-ghost" href="#advantage">
                See the advantage
              </a>
            </div>
            <ul className="hero-badges">
              <li>100% Commission</li>
              <li>Full Training &amp; Licensing</li>
              <li>Led by @nickcherryofficial</li>
            </ul>
          </div>

          <aside className="showcase">
            <div className="showcase-top">
              <p className="pill pill-live">
                <span className="live-dot" />
                ACCEPTING APPLICATIONS
              </p>
              <p className="showcase-kicker">Blackshore Fast-Track</p>
            </div>
            <ol className="track">
              <li>
                <span>01</span>
                <div>
                  <strong>Apply (60s)</strong>
                  <p>Name, phone, email. That&apos;s the form.</p>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <strong>Intro Call</strong>
                  <p>A short conversation with agency leadership.</p>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <strong>License &amp; Training</strong>
                  <p>Get licensed if you need to, then train the craft.</p>
                </div>
              </li>
              <li>
                <span>04</span>
                <div>
                  <strong>Dial &amp; Earn Uncapped</strong>
                  <p>Work the phones. Commission follows production.</p>
                </div>
              </li>
            </ol>
            <ul className="showcase-facts">
              <li>No Base · Uncapped</li>
              <li>Ages 18–30 &amp; Competitors</li>
              <li>Leads &amp; tools included</li>
            </ul>
          </aside>
        </section>

        <section className="section wrap" id="advantage">
          <div className="section-head">
            <p className="eyebrow">The Blackshore Advantage</p>
            <h2>Train hard. Sell sharp.</h2>
          </div>
          <div className="bento">
            <article>
              <span className="icon" aria-hidden="true">
                01
              </span>
              <h3>Mentorship From $20K–$100K/Mo Producers</h3>
              <p>
                Train side-by-side with active leaders writing $20K–$100K/month in the field—learn
                the exact scripts, daily cadence, and closing habits built to reach that level.
              </p>
            </article>
            <article>
              <span className="icon" aria-hidden="true">
                02
              </span>
              <h3>Lead Resources &amp; Tools</h3>
              <p>
                Lead resources and the business tools to run a real sales day, so the work stays on
                the conversations.
              </p>
            </article>
            <article>
              <span className="icon" aria-hidden="true">
                03
              </span>
              <h3>Uncapped Commission &amp; Growth</h3>
              <p>
                100% commission. No base salary. No guaranteed income. Individual results depend on
                production and effort. The upside is uncapped because the pay follows what you write.
              </p>
            </article>
          </div>
        </section>

        <section className="section wrap" id="who">
          <div className="split">
            <article className="split-card">
              <p className="eyebrow">Who we&apos;re looking for</p>
              <h2>Athletes, closers, coachable 18–30s.</h2>
              <ul>
                <li>Former and current competitors who already know how to work</li>
                <li>People already in sales, or ready to break in</li>
                <li>Coachable newcomers willing to get licensed and put in the reps</li>
              </ul>
              <p className="note">No prior insurance license required to apply.</p>
            </article>
            <article className="split-card split-card-accent">
              <p className="eyebrow">The deal, plainly</p>
              <h2>100% commission. No hourly base.</h2>
              <p>
                There is no salary and no guaranteed income. You earn commission on the life
                insurance business you write. Individual results depend on production and effort.
                Some people will earn a lot. Some will not. The number follows the work.
              </p>
            </article>
          </div>
        </section>

        <section className="section wrap apply-section" id="apply">
          <div className="section-head">
            <p className="eyebrow">Application</p>
            <h2>Apply in 60 seconds.</h2>
            <p className="section-copy">
              Blackshore Financial reviews every submission. If it looks like a fit, someone from
              the team reaches out.
            </p>
          </div>
          <ApplyForm />
        </section>
      </main>

      <footer className="footer wrap">
        <img
          className="footer-logo"
          src="/images/blackshore-logo-framed-crop.png"
          alt="Blackshore Financial"
        />
        <p>
          Blackshore Financial L.L.C. · Led by Nick Cherry · <span>@nickcherryofficial</span>
        </p>
        <p>Applications are stored so the recruiting team can follow up. We don&apos;t sell your information.</p>
      </footer>

      <MobileApplyBar />
    </div>
  );
}
