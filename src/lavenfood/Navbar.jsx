// Pass your existing sign-in and sign-up handlers as props.
export default function Navbar({ onSignIn, onJoin }) {
  return (
    <header className="navbar">
      <a className="brand" href="/">Laven<span>Food</span></a>
      <nav className="nav-actions">
        <button type="button" className="btn btn-ghost" onClick={onSignIn}>Sign In</button>
        <button type="button" className="btn btn-solid" onClick={onJoin}>Join Now</button>
      </nav>
    </header>
  );
}
