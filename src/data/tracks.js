import cyberImage from "../images/cyber.jpg";
import dataImage from "../images/data.jpg";
import designImage from "../images/design.jpg";
import backendImage from "../images/backend.jpg";
import frontendImage from "../images/frontend.jpg";
import BloomspaceImage from "../images/Bloomspace.jpg";

// Team photos: square, face-centred, about 30 KB each, in src/images/people/
import divinePhoto from "../images/people/divine.jpg";
import favourPhoto from "../images/people/favour.jpg";
import edithPhoto from "../images/people/edith.jpg";
import gloriaPhoto from "../images/people/gloria.jpg";
import penielPhoto from "../images/people/peniel.jpg";
import soprinyePhoto from "../images/people/soprinye.jpg";
import rhemaPhoto from "../images/people/rhema.jpg";
import miraclePhoto from "../images/people/miracle.jpg";
import prosperPhoto from "../images/people/prosper.jpg";
import josephPhoto from "../images/people/joseph.jpg";



// ---------------------------------------------------------------
// People. A person can have: name, role, bio, link (LinkedIn), photo.
// Everything except name is optional: with no photo a coloured
// initials circle is shown, with no bio or link those are left out.
// To add someone: copy one block below and fill it in.
// ---------------------------------------------------------------
const divine = {
  name: "Divine Okezie",
  role: "Founder & Co-Lead",
  bio: "Founder of BloomSpace and co-lead of the Cybersecurity track. A data analyst with an Electrical and Electronics Engineering background (Power BI, Excel), bringing the same care for clean, trustworthy data to keeping Intern-Net safe.",
  link: "https://www.linkedin.com/in/divinenwaoha",
  photo: divinePhoto,
};

const favour = {
  name: "Favour Chukwukelu",
  role: "Track Lead & Co-Founder",
  bio: "Cybersecurity analyst who led everything security on Intern-Net and wrote the Terms and Conditions for the site. Co-founder of BloomSpace and lead of the Cybersecurity track.",
  link: "https://www.linkedin.com/in/favour-chukwukelu-7b682720a",
  photo: favourPhoto,
};

export const tracks = {
  cyber: {
    name: "Cybersecurity",
    image: cyberImage,
    color: "#ef4444",
    angle: -90,
    short: "Finds what could go wrong before real student data goes live.",
    icon: "shield",
    intro:
      "The cybersecurity track finds what could go wrong before a real student’s data is on the platform, then gives the developers a checklist they can follow.",
    does: [
      "A one-page threat model covering passwords, sessions, invite codes, uploads and keys",
      "A security checklist the developers tick off item by item",
      "A short student-data privacy note",
    ],
    people: [
      favour,
      divine,
    ],
    sections: [
      [
        "Why this track exists",
        "Intern-Net will hold student's names, emails and work. The cybersecurity track makes sure that data is protected before the first student signs up, and tells the developers exactly what to do about it.",
      ],
      [
        "What the team builds",
        [
          "A one-page threat model: what we protect, what could go wrong and what we do about it",
          "A security checklist covering passwords, login sessions, invite codes, emailed codes, file uploads, API keys and backups",
          "A short privacy note: collect only what is needed, say what is stored and why, and check what the Nigeria Data Protection Act requires before launch",
        ],
      ],
      [
        "Tools and methods",
        [
          "Threat modelling",
          "Security checklists",
          "Access control review",
          "Incident response",
        ],
        "chips",
      ],
      [
        "Sample intern tasks",
        [
          [
            "Map what you must protect",
            1,
            "List the assets and the biggest risks.",
          ],
          ["Fix the access problem", 3, "Find who can do too much."],
          ["Run the incident", 5, "Lead the response to a simulated breach."],
        ],
        "tasks",
      ],
      [
        "How it fits with the rest",
        "Developers work from your checklist, and the backend team owns most of the controls, such as hashed passwords, secure cookies and rules enforced on the server.",
      ],
    ],
  },
  data: {
    name: "Data Analysis",
    image: dataImage,
    color: "#22c55e",
    angle: -30,
    short: "Turns surveys and task results into numbers people can act on.",
    icon: "chart",
    intro:
      "The data analysis track turns the student survey into insight and defines the numbers Intern-Net will report on.",
    does: [
      "A survey dashboard a non-technical person can read in one minute",
      "KPI definitions: completion rate, pass rate, on-time submissions and more",
      "Messy practice datasets, with answer keys, for intern tasks",
    ],
    people: [
      {
        name: "Edith Jumbo",
        role: "Track Lead",
        bio: "Data analyst on Intern-Net. Collected, cleaned and transformed the survey data, then built the one-page Power BI dashboard that communicates the insights, connected in real time.",
        photo: edithPhoto,
      },
      {
        name: "Madu Glory Nkeiruka",
        role: "Co-Lead",
        bio: "Helped build the employer survey dashboard.",
        photo: gloriaPhoto,
      },
      { name: "Kelvin", role: "Contributor" },
    ],
    sections: [
      [
        "Why this track exists",
        "Intern-Net needs numbers it can trust. The data analysis track turns the student survey into insight, defines what the platform will measure, and builds the messy practice data that interns learn on.",
      ],
      [
        "What the team builds",
        [
          "A survey dashboard that answers who responded, how interested they are, what stops them getting experience, and whether they would use Intern-Net",
          "One-page KPI definitions: completion rate, deliverable-verification rate, average review score, reliability over time and drop-off by stage",
          "A messy practice dataset with planted mistakes (duplicates, mixed date formats, misspelt categories, blanks) and an answer key",
        ],
      ],
      [
        "Tools and methods",
        ["Power BI", "Excel", "Looker Studio", "Data cleaning", "ETL"],
        "chips",
      ],
      [
        "Sample intern tasks",
        [
          [
            "Clean the messy export",
            1,
            "Fix the errors in the raw file and log every fix.",
          ],
          [
            "Find the story in the numbers",
            3,
            "Build a small dashboard and write the KPI one-pager.",
          ],
          [
            "Present the recommendation",
            5,
            "Brief a stakeholder with a one-page readout.",
          ],
        ],
        "tasks",
      ],
      [
        "How it fits with the rest",
        "Your KPI sheet tells the backend what to record, and your practice dataset becomes a real task for interns.",
      ],
    ],
  },
  design: {
    name: "Product Design",
    image: designImage,
    color: "#a855f7",
    angle: 30,
    short: "Shapes how Intern-Net looks, flows and feels on a phone.",
    icon: "diamond",
    intro:
      "The product design track decides how a student moves through Intern-Net, from sign-up to portfolio, designed phone-first.",
    does: [
      "User flows, a tokens sheet and a component kit in Figma",
      "Wireframes, hi-fi screens and a clickable prototype",
      "Locked, empty and waiting states that tell students what to do next",
    ],
    people: [
      {
        name: "Tamunomiepiri-ibi Peniel",
        role: "Product Lead",
        bio: "Built most of the designs and the prototype.",
        photo: penielPhoto,
      },
      {
        name: "Soprinye Jamaica",
        role: "Co-Lead",
        bio: "Helped with the low-fidelity wireframes.",
        photo: soprinyePhoto,
      },
    ],
    sections: [
      [
        "Why this track exists",
        "Most students will use Intern-Net on a phone with limited data. The product design track decides how it looks and flows, so a student always knows what to do next.",
      ],
      [
        "What the team builds",
        [
          "A user flow from sign-up to portfolio",
          "A tokens sheet: colours, type, spacing and corner radius",
          "A component kit in Figma: Button, Card, Badge, ProgressBar, StarRating, Modal, Input and Tabs, with hover, disabled and error states",
          "Wireframes, hi-fi screens with locked, empty, loading and error states, and a clickable prototype",
        ],
      ],
      [
        "Tools and methods",
        ["Figma", "Design tokens", "Wireframing", "Usability testing"],
        "chips",
      ],
      [
        "Sample intern tasks",
        [
          [
            "Map the user’s journey",
            1,
            "Draw the flow and list where a student could get stuck.",
          ],
          [
            "Wireframe the key screens",
            3,
            "Low-fidelity wireframes, designed phone first.",
          ],
          [
            "Hi-fi prototype and test",
            5,
            "A clickable prototype tested with three people.",
          ],
        ],
        "tasks",
      ],
      [
        "How it fits with the rest",
        "Frontend builds from your tokens and component names, so your work is the visual source of truth for the whole product.",
      ],
    ],
  },
  back: {
    name: "Backend",
    image: backendImage,
    color: "#3b82f6",
    angle: 90,
    short: "The server that enforces every rule and keeps data safe.",
    icon: "database",
    intro:
      "The backend track builds the server with Python, FastAPI and Postgres. Deadlines, scores and locks live here, so no one can cheat from the browser.",
    does: [
      "Sign-up with invite codes and emailed verification",
      "Weekly tasks, submissions, review scores and reliability",
      "An API contract the frontend can build against",
    ],
    people: [
      {
        name: "Joseph Hart",
        role: "Backend Lead",
        bio: "The driving force behind our backend architecture. Known for relentless work ethic and turning complex requirements into a rock-solid system from the ground up.",
        photo: josephPhoto,
        // photo: add one later (import it above, then write photo: josephPhoto)
      },
      {
        name: "Rhema Pollyn",
        role: "Backend Developer",
        bio: "Responsible for developing and managing the server-side architecture, APIs, database integration, and core functionalities that power the platform.",
        link: "https://www.linkedin.com/in/rhema-pollyn-345b623b5",
        photo: rhemaPhoto,
      },
    ],
    sections: [
      [
        "Why this track exists",
        "Every rule that makes Intern-Net fair lives on the server, so no student can cheat by editing the page. The backend track builds that server.",
      ],
      [
        "What the team builds",
        [
          "Sign-up with invite codes, hashed passwords and secure login cookies",
          "Tasks with deadlines, locks and difficulty stars, all decided on the server",
          "A reliability rating stored as events and replayed in order",
          "An API contract at /docs for the frontend to build against, plus automated tests",
        ],
      ],
      [
        "Tools and methods",
        ["Python 3.12", "FastAPI", "Pydantic", "Postgres", "pytest"],
        "chips",
      ],
      [
        "Sample intern tasks",
        [
          [
            "Hello endpoint",
            1,
            "Build a health endpoint and show its docs page.",
          ],
          ["Create and read data", 3, "CRUD endpoints for one resource."],
          ["Secure it", 5, "Add authentication and permission checks."],
        ],
        "tasks",
      ],
      [
        "How it fits with the rest",
        "Frontend reads your /docs page and builds on mock data until the real API is ready.",
      ],
    ],
  },
  front: {
    name: "Frontend",
    image: frontendImage,
    color: "#f97316",
    angle: 150,
    short: "The screens students actually see and tap.",
    icon: "code",
    intro:
      "The frontend track builds the screens in React, using the designers’ tokens and components so everything looks like one product.",
    does: [
      "Sign-up, dashboard and the weekly task board",
      "Reusable components such as buttons, cards, progress bars and star ratings",
      "Mock data first, so work never waits on the backend",
    ],
    people: [
      { name: "Prosper Momoh", role: "Track Lead", photo: prosperPhoto },
      { name: "Miracle Omole", role: "Frontend Developer", photo: miraclePhoto },
    ],
    sections: [
      [
        "Why this track exists",
        "The frontend track builds everything a student sees and taps, in React, JavaScript and CSS, working from the designers’ tokens.",
      ],
      [
        "What the team builds",
        [
          "Login and sign-up screens with a step progress bar",
          "A dashboard with the reliability rating and weekly task cards, including locked states",
          "A task board showing stars, deadlines and deliverables",
          "Reusable components shared with the design kit",
        ],
      ],
      [
        "Tools and methods",
        ["React", "JavaScript", "Vite", "react-router-dom", "HTML and CSS"],
        "chips",
      ],
      [
        "Sample intern tasks",
        [
          [
            "Build a static page from a design",
            1,
            "Turn a design into a deployed page.",
          ],
          ["Make it interactive", 3, "A React component with form validation."],
          [
            "Connect it to an API",
            5,
            "A live app with loading and error states.",
          ],
        ],
        "tasks",
      ],
      [
        "How it fits with the rest",
        "You start on mock data copied from the backend’s /docs page, so switching to the real API is one setting, not a rewrite.",
      ],
    ],
  },
  bloom: {
    name: "BloomSpace",
    image: BloomspaceImage,
    color: "#5b5ef0",
    angle: 210,
    short: "The startup behind Intern-Net, bigger than any one group.",
    icon: "bloom",
    intro:
      "BloomSpace began as an innovation challenge and became a startup built to last beyond the presentation. Five tracks work together to build Intern-Net.",
    does: [
      "Five tracks: data analysis, cybersecurity, product design, backend and frontend",
      "One product, built in parallel against shared agreements",
      "A mission: let students practise real work before their first job",
    ],
    people: [
      { ...divine, role: "Founder" },
      { ...favour, role: "Co-Founder" },
    ],
    sections: [
      [
        "Our story",
        "BloomSpace began as an innovation challenge. The group chose to keep going, and it became a startup built to last well beyond a presentation, and bigger than any one group.",
      ],
      [
        "What we are building",
        "Intern-Net lets a student practise a real job before getting one: sign up, learn how the skill is used in real workplaces, then complete internship-style tasks and hand in real work.",
      ],
      [
        "What we believe",
        [
          "Students learn a job by doing it, not only by reading about it",
          "Progress should come from real work handed in, never from clicking a download link",
          "Reliability is a skill, and it should be visible and rewarded",
        ],
      ],
      [
        "How we work",
        [
          "Everyone who builds something can explain it",
          "Small commits, and teammates review each other’s work",
          "Decisions are written down with the reason",
        ],
      ],
    ],
  },
};
