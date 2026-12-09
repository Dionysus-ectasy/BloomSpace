import LegalPage from "../components/LegalPage.jsx";

// DRAFT wording: the BloomSpace team should review and replace this before launch.
const sections = [
  {
    heading: "1. About BloomSpace",
    body: "BloomSpace (Intern-Net) is an online platform where learners practise internship-style tasks, receive feedback and build a portfolio of their work.",
  },
  {
    heading: "2. Your account",
    body: "You must give accurate details when you sign up and verify your email. Keep your password and sign-in codes private, and tell us if you think someone else has used your account.",
  },
  {
    heading: "3. Your work",
    body: "You own the work you submit. By submitting it, you allow BloomSpace to store it, show it to reviewers and mentors, and display it in your portfolio.",
  },
  {
    heading: "4. Fair use",
    body: "Do not copy other people's work, share answers, misuse the platform or try to interfere with its security. Accounts that break these rules may be suspended.",
  },
  {
    heading: "5. Reviews and certificates",
    body: "Task reviews, pass marks, deadlines and certificate eligibility follow the rules shown on the platform and may be updated as the programme grows.",
  },
  {
    heading: "6. Changes",
    body: "We may update these terms from time to time. Continuing to use BloomSpace after an update means you accept the new terms.",
  },
];

export default function Prosper() {
  return (
    <LegalPage
      title="Terms and Conditions"
      intro="Please read these terms before creating your BloomSpace account."
      sections={sections}
    />
  );
}
