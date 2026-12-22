import Image from "next/image";
import Hero from "../components/Hero";
import Lifts from "../components/Lifts";
import ThemeToggle from "../components/ThemeToggle";
import Work from "../components/Work";
import { links, projects, skills } from "../lib/content";

const external = { target: "_blank", rel: "noopener noreferrer" };

export default function HomePage() {
  return (
    <>
      <a className="skip" href="#work">
        Skip to experience
      </a>
      <header className="nav">
        <a href="#top">Kevin Atapattu</a>
        <nav aria-label="Main">
          <a href="#work">Experience</a>
          <a href="#projects">Projects</a>
          <a href="#lifting">Lifting</a>
          <a href="#contact">Contact</a>
          <ThemeToggle />
        </nav>
      </header>

      <main>
        <Hero />
        <Work />

        <section className="projects" id="projects" aria-labelledby="projects-title">
          <h2 id="projects-title">Projects</h2>
          {projects.map((project) => (
            <article key={project.name}>
              <div>
                <h3>{project.name}</h3>
                <p>{project.summary}</p>
                <p className="projects__stack">{project.stack}</p>
                <a href={project.href} {...external}>
                  {project.name} on GitHub
                </a>
              </div>
              <div>
                <dl>
                  {project.facts.map((fact) => (
                    <div key={fact.figure}>
                      <dt>{fact.figure}</dt>
                      <dd>{fact.detail}</dd>
                    </div>
                  ))}
                </dl>
                {project.shot && (
                  <Image {...project.shot} alt={project.shot.alt} sizes="(max-width: 60rem) 92vw, 60vw" />
                )}
              </div>
            </article>
          ))}
        </section>

        <Lifts />

        <section className="background" id="background" aria-labelledby="background-title">
          <div>
            <h2 id="background-title">Background</h2>
            <h3>Carleton University</h3>
            <p>Bachelor of Science in Computer Science (Co-op), 2022 to 2027, Ottawa</p>
            <p>
              Coursework: data structures and algorithms, operating systems, software engineering, artificial
              intelligence, machine learning, linear algebra and calculus.
            </p>
          </div>
          <dl>
            {skills.map((skill) => (
              <div key={skill.group}>
                <dt>{skill.group}</dt>
                <dd>{skill.items}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className="contact" id="contact">
        <h2>Hiring new grads for 2027?</h2>
        <p>Send me an email. I&apos;m a Canadian citizen based in Toronto and Ottawa.</p>
        <a className="contact__email" href={`mailto:${links.email}`}>
          {links.email}
        </a>
        <ul>
          <li>
            <a href={links.linkedin} {...external}>
              LinkedIn
            </a>
          </li>
          <li>
            <a href={links.github} {...external}>
              GitHub
            </a>
          </li>
          <li>
            <a href={links.resume} {...external}>
              Resume (PDF)
            </a>
          </li>
        </ul>
      </footer>
    </>
  );
}
