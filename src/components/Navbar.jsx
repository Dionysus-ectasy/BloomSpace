import "./Navbar.css";

export default function Navbar({ trackName }) {
  return (
    <div className="top">
      <i></i>
      <a href="#">{trackName || "Intern-Net"}</a>
    </div>
  );
}