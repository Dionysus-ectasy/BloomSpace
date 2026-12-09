import LegalPage from "../components/LegalPage.jsx";

// DRAFT wording: the BloomSpace team should review and replace this before launch.
const sections = [
  {
    heading: "1. What we collect",
    body: "Your name, email address, chosen career track, workspace details, the tasks you submit, and basic activity such as sign-in times and task progress. If you use Google sign-in, we receive your name and email from Google. We never see your Google password.",
  },
  {
    heading: "2. Why we collect it",
    body: "To create and secure your account, send your verification codes, run your tasks and reviews, build your portfolio and certificate, and improve the platform.",
  },
  {
    heading: "3. Who can see it",
    body: "Your reviewers, mentors and the BloomSpace team can see your submissions. Your portfolio is only shared outside the platform if you choose to share it.",
  },
  {
    heading: "4. Your choices",
    body: "You can ask to see, correct or delete your personal data by contacting the BloomSpace team.",
  },
  {
    heading: "5. Security",
    body: "We use industry-standard protections, but no online service is completely risk-free. Keep your password and email access secure.",
  },
];

export default function PrivacyPolicy() {
  return (
    <LegalPage
      title="Data Privacy Policy"
      intro="This explains what BloomSpace collects and how it is used."
      sections={sections}
    />
  );
}
