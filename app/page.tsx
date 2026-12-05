import Icon from "@/components/Icon";
import ToolLogo from "@/components/ToolLogo";
import { CountUp, ScrollFX, SmoothScroll, TypeWriter, WordReveal } from "@/components/Motion";
import { ChatAssistant } from "@/components/ChatAssistant";
import { Avatar, Beyond, CopyEmail, Experience, Intro, PillNav, Projects, Reveal, WhySlider } from "@/components/Interactive";
import { beyond, categories, education, educationFootnote, jobs, metrics, profile, projects, strengths, toolkit, whatIDo, whatIDoDetail } from "@/lib/data";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

function Bokeh({ variant = "hero" }: { variant?: "hero" | "about" | "contact" }) {
  return (
    <div className={`bokeh bokeh-${variant}`} aria-hidden="true">
      {Array.from({ length: 9 }).map((_, i) => <i key={i} />)}
      <div className="noise" />
    </div>
  );
}

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <ScrollFX />
      <Intro text={profile.intro} />
      <div className="curtain" aria-hidden="true" />
      <Reveal />
      <PillNav />
      <ChatAssistant />

      {/* HERO */}
      <section id="top" className="hero" data-fx="hero" data-stack>
        <Bokeh />
        <header className="topbar wrap">
          <a href="#contact" className="outline-btn sm">CONTACT</a>
          <div className="toplinks">
            <a href={profile.resume} {...ext}>Resume</a>
            <a href={profile.linkedin} {...ext}>LinkedIn</a>
          </div>
        </header>

        <div className="wrap hero-main fx-hero">
          <h1 className="name">
            <span>{profile.first}</span>
            <span className="outline">{profile.last}</span>
          </h1>
          <Avatar mono={profile.avatar} color={profile.avatarColor} alt={profile.fullName} initials="VB" />
        </div>

        <div className="wrap hero-leads fx-hero-sub">
          <p>{profile.leftLead}</p>
          <p className="right">{profile.rightLead}</p>
          <p className="center">{profile.centerLead}</p>
        </div>

        <a href="#about" className="hero-strip mono">
          <span>ABOUT ME</span>
          <span className="marq">{profile.marquee.toUpperCase()}</span>
          <Icon name="down" size={16} />
        </a>
        <i className="shade" aria-hidden="true" />
      </section>

      {/* ABOUT + EDUCATION */}
      <section id="about" className="dark about" data-stack>
        <Bokeh variant="about" />
        <div className="wrap">
          <div className="about-layout">
            <div className="about-left" data-reveal>
              <div className="about-copy">
                <h2 className="about-h">WHAT I DO</h2>
                <TypeWriter lines={[{ text: whatIDo, className: "about-intro" }, { text: whatIDoDetail, className: "about-detail" }]} />
              </div>
              <WhySlider items={strengths} />
            </div>
            <aside className="about-education" data-reveal>
              <div className="education-heading">ARIZONA STATE UNIVERSITY</div>
              <h2 className="about-h">EDUCATION.</h2>
              <div className="education-list">
                {education.map((e) => (
                  <article key={e.school}>
                    <p className="education-period">{e.date.toUpperCase()}</p>
                    <h3>{e.school}</h3>
                    <p className="education-credential">{e.degree}</p>
                    <p className="education-note">{e.place}</p>
                    <p className="education-outcome">{e.note}</p>
                    <p className="education-coursework">Coursework: {e.coursework}</p>
                    <i aria-hidden="true">↗</i>
                  </article>
                ))}
              </div>
              <p className="education-footnote">{educationFootnote}</p>
            </aside>
          </div>
        </div>
        <div className="metrics" aria-label="Highlights">
          {metrics.map((s) => (
            <div key={s.label} data-reveal>
              <b><CountUp value={s.value} /></b>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
        <i className="shade" aria-hidden="true" />
      </section>

      {/* EXPERIENCE */}
      <section id="work" className="dark work" data-stack>
        <div className="wrap">
          <Experience jobs={jobs}>
            <div className="sec-head" data-reveal>
              <div>
                <div className="mono kicker dim">EXPERIENCE</div>
                <h2 className="display">WHERE I’VE BUILT.</h2>
              </div>
              <p className="sec-intro">Agentic AI platforms and backend services, each owned from first design to deployment.</p>
            </div>
          </Experience>
        </div>
        <i className="shade" aria-hidden="true" />
      </section>

      {/* PROJECTS */}
      <section id="projects" className="light" data-stack>
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <div>
              <div className="mono kicker dim">SELECTED WORK</div>
              <h2 className="display">PROJECTS WITH <span className="soft">A</span><br /><span className="soft">POINT OF VIEW.</span></h2>
            </div>
            <WordReveal className="sec-intro" text="Solo and team projects that connect technical depth with a clear human outcome." />
          </div>
          <Projects projects={projects} categories={categories} />
        </div>
        <i className="shade" aria-hidden="true" />
      </section>

      {/* TOOLKIT */}
      <section id="skills" className="light alt" data-stack>
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <h2 className="display">THE TOOLKIT,<br />IN CONTEXT.</h2>
            <WordReveal className="sec-intro" text="A working set of technologies for building dependable backends, applied AI, and product experiences." />
          </div>
          <div className="tool-grid">
            {toolkit.map((t) => (
              <div className={`tool-card ${t.theme}`} key={t.title} data-fx="enter">
                <h3 className="display-sm">{t.title}</h3>
                <p>{t.text}</p>
                <ul className="tools">
                  {t.tools.map((tool) => (
                    <li key={tool.name} tabIndex={0} aria-label={tool.used ? `${tool.name}, used in ${tool.used}` : tool.name}>
                      <ToolLogo name={tool.name} dark={t.theme === "dark"} />
                      <span className="tip">{tool.used ? <><b>{tool.name}</b> · {tool.used}</> : <b>{tool.name}</b>}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <i className="shade" aria-hidden="true" />
      </section>

      {/* BEYOND */}
      <section id="beyond" className="light" data-stack>
        <div className="wrap">
          <div className="mono kicker dim" data-reveal>BEYOND THE SCREEN</div>
          <h2 className="display big fx-slide" data-fx="enter">BUILDER. TEAMMATE. <span className="outline-dark">LEARNER.</span></h2>
          <Beyond groups={beyond} />
        </div>
        <i className="shade" aria-hidden="true" />
      </section>

      {/* CONTACT */}
      <section id="contact" className="dark contact" data-stack>
        <Bokeh variant="contact" />
        <div className="wrap contact-grid">
          <div className="fx-rise" data-fx="enter">
            <div className="mono kicker dim">CONTACT</div>
            <h2 className="display">LET’S MAKE<br /><span className="soft-dark">IT MATTER.</span></h2>
          </div>
          <div className="contact-side" data-reveal>
            <WordReveal text={profile.lookingFor} />
            <p className="mono small dim loc"><Icon name="pin" size={15} /> {profile.location.toUpperCase()}</p>
            <a className="outline-btn" href={`mailto:${profile.email}`}>{profile.email} <Icon name="arrow" size={14} /></a>
            <CopyEmail email={profile.email} />
          </div>
        </div>
        <footer className="wrap foot mono">
          <span>© {new Date().getFullYear()} {profile.fullName.toUpperCase()}</span>
          <span className="foot-links">
            <a href={profile.github} {...ext}><Icon name="github" size={14} /> GITHUB</a>
            <a href={profile.linkedin} {...ext}><Icon name="linkedin" size={14} /> LINKEDIN</a>
            <a href={profile.resume} {...ext}><Icon name="file" size={14} /> RESUME</a>
            <a href="#top"><Icon name="arrowUp" size={14} /> BACK TO TOP</a>
          </span>
        </footer>
      </section>
    </>
  );
}
