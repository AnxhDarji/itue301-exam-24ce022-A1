import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/auth";

function NavBar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="site-header">
      <div className="navbar-content">
        <Link className="brand" to="/book" aria-label="MediSlot home">
          <span className="brand-mark" aria-hidden="true">
            +
          </span>
          <span>
            MediSlot
            <small>CLINIC CARE</small>
          </span>
        </Link>

        <nav className="main-nav" aria-label="Main navigation">
          <NavLink
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
            to="/book"
          >
            Doctors / Booking
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
            to="/appointments"
          >
            My Appointments
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
            to="/doctor-panel"
          >
            Doctor Panel
          </NavLink>
        </nav>

        <div className="nav-account">
          {isAuthenticated ? (
            <>
              <span className="welcome-user">
                Hi, {user?.name?.split(" ")[0] || "there"}
              </span>
              <button
                className="button button-outline button-small"
                onClick={handleLogout}
                type="button"
              >
                Log out
              </button>
            </>
          ) : (
            <Link className="button button-primary button-small" to="/login">
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default NavBar;
