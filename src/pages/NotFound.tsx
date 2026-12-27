import { Link } from "react-router";
export function NotFound() { return <div className="wrap page"><h1>There's no page here</h1><p className="lede">The link may be old or mistyped.</p><p className="links"><Link to="/projects">See projects</Link><Link to="/">Go home</Link></p></div>; }
