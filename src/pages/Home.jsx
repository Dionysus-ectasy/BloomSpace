import Navbar from "../components/Navbar.jsx";
import NetworkDiagram from "../components/NetworkDiagram.jsx";
import "./Home.css";

export default function Home() {
  return (
    <div className="wrap">
      <Navbar />

      <main className="home">
        <section className="hero">
          <h1>Practise the job before you get the job.</h1>

          <p>
            Intern-Net gives students real internship-style tasks every week,
            honest review, and a portfolio that proves the work. Built by
            BloomSpace.
          </p>

          <div className="btns">
            <a className="btn primary" href="#waitlist">
              Join the waitlist
            </a>

            <a className="btn" href="#signup">
              Get started
            </a>
          </div>
        </section>

        <NetworkDiagram />
      </main>
    </div>
  );
}
