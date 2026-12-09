import { motion, useReducedMotion } from "framer-motion";
import Navbar from "../components/Navbar.jsx";
import NetworkDiagram from "../components/NetworkDiagram.jsx";
import "./Home.css";

const HEADLINE = "Practise the job before you get the job.".split(" ");

const POINTS = [
  ["Real tasks every week", "Internship-style work, not exercises."],
  ["Honest review", "Feedback you can act on."],
  ["A portfolio that proves it", "Your work, ready to show."],
];

export default function Home() {
  const calm = useReducedMotion();
  const rise = (delay) =>
    calm
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <div className="wrap">
      <Navbar />

      <main className="home">
        <section className="hero">
          <h1 aria-label="Practise the job before you get the job.">
            {HEADLINE.map((word, i) => (
              <span className="word-mask" key={i} aria-hidden="true">
                <motion.span
                  className="word"
                  initial={calm ? false : { y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, delay: 0.08 * i, ease: [0.22, 1, 0.36, 1] }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p className="hero-copy" {...rise(0.7)}>
            Intern-Net gives students real internship-style tasks every week,
            honest review, and a portfolio that proves the work. Built by
            BloomSpace.
          </motion.p>

          <motion.div className="btns" {...rise(0.85)}>
            <a className="btn primary" href="#waitlist">
              Join the waitlist
            </a>
            <a className="btn" href="#signup">
              Get started
            </a>
          </motion.div>

          <motion.ul className="hero-points" {...rise(1)}>
            {POINTS.map(([title, text]) => (
              <li key={title}>
                <b>{title}</b>
                <span>{text}</span>
              </li>
            ))}
          </motion.ul>
        </section>

        <NetworkDiagram />
      </main>
    </div>
  );
}
