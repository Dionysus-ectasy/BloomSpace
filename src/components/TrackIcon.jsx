export default function TrackIcon({ type }) {
  if (type === "shield")
    return <path d="M0-14L12-9V0C12 8 6 13 0 15C-6 13-12 8-12 0V-9Z" />;

  if (type === "chart")
    return <path d="M-10 10V0M-3 10V-8M4 10V-3M11 10V-12" />;

  if (type === "diamond")
    return (
      <>
        <path d="M0-14L10 0L0 14L-10 0Z" />
        <circle r="3" />
      </>
    );

  if (type === "database")
    return (
      <>
        <ellipse cy="-9" rx="11" ry="4" />
        <path d="M-11-9V9C-11 13 11 13 11 9V-9M-11 0C-11 4 11 4 11 0" />
      </>
    );

  if (type === "code")
    return <path d="M-6-9L-14 0L-6 9M6-9L14 0L6 9M3-12L-3 12" />;

  return (
    <>
      <circle cy="-7" r="6" />
      <circle cy="7" r="6" />
      <circle cx="-7" r="6" />
      <circle cx="7" r="6" />
    </>
  );
}
