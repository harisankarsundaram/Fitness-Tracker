import { Navbar, Nav as RBNav, Container, Modal, Button, Toast } from "react-bootstrap";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function Nav() {
  const { user, logout } = useContext(AuthContext);
  const [showLogout, setShowLogout] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <>
      {/* Inline Styles */}
      <style>{`
        .animated-navbar {
          animation: fadeSlideDown 0.5s ease-out;
        }

        @keyframes fadeSlideDown {
          from { opacity: 0; transform: translateY(-12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .brand-animated {
          font-weight: 700;
          color: #0d6efd !important;
          transition: 0.3s ease;
        }
        .brand-animated:hover {
          transform: scale(1.06);
          color: #0a58ca !important;
        }

        .nav-links-animated .nav-link {
          position: relative;
          padding: 8px 16px;
          transition: 0.25s ease;
          font-weight: 500;
        }

        .nav-links-animated .nav-link::after {
          content: "";
          position: absolute;
          left: 10px;
          bottom: 4px;
          width: 0;
          height: 2px;
          background-color: #0d6efd;
          transition: width 0.3s ease;
        }

        .nav-links-animated .nav-link:hover::after {
          width: 70%;
        }

        .active-nav {
          color: #0d6efd !important;
          font-weight: 600;
        }
        .active-nav::after {
          width: 70% !important;
        }

        .logout-hover {
          color: #dc3545 !important;
          transition: 0.25s ease;
        }
        .logout-hover:hover {
          transform: scale(1.08);
          color: #b52a33 !important;
        }
      `}</style>

      {/* Navbar */}
      <Navbar 
        bg="light" 
        expand="md" 
        className="shadow-sm animated-navbar"
        style={{ marginBottom: 24 }}
      >
        <Container>
          <Navbar.Brand 
            as={Link} 
            to="/" 
            className="brand-animated"
          >
            Fitness Trainer
          </Navbar.Brand>

          <Navbar.Toggle aria-controls="main-navbar" />

          <Navbar.Collapse id="main-navbar">
            <RBNav className="ms-auto nav-links-animated">

              {user ? (
                <>
                  <RBNav.Link as={Link} to="/home" className={location.pathname === "/home" ? "active-nav" : ""}>Home</RBNav.Link>
                  <RBNav.Link as={Link} to="/exercises" className={location.pathname === "/exercises" ? "active-nav" : ""}>Exercises</RBNav.Link>
                  <RBNav.Link as={Link} to="/workout-checker" className={location.pathname === "/workout-checker" ? "active-nav" : ""}>AI Workout Checker</RBNav.Link>
                  <RBNav.Link as={Link} to="/nutrition" className={location.pathname === "/nutrition" ? "active-nav" : ""}>Nutrition</RBNav.Link>
                  <RBNav.Link as={Link} to="/progress" className={location.pathname === "/progress" ? "active-nav" : ""}>Progress</RBNav.Link>
                  <RBNav.Link as={Link} to="/my-sessions" className={location.pathname === "/my-sessions" ? "active-nav" : ""}>Saved Sessions</RBNav.Link>
                  <RBNav.Link as={Link} to="/profile" className={location.pathname === "/profile" ? "active-nav" : ""}>Profile</RBNav.Link>

                  {/* Logout */}
                  <RBNav.Link onClick={() => setShowLogout(true)} className="logout-hover">Logout</RBNav.Link>
                </>
              ) : (
                <>
                  <RBNav.Link as={Link} to="/" className={location.pathname === "/" ? "active-nav" : ""}>Home</RBNav.Link>
                  <RBNav.Link as={Link} to="/login" className={location.pathname === "/login" ? "active-nav" : ""}>Login</RBNav.Link>
                  <RBNav.Link as={Link} to="/signup" className={location.pathname === "/signup" ? "active-nav" : ""}>Sign Up</RBNav.Link>
                </>
              )}

            </RBNav>
          </Navbar.Collapse>
        </Container>

        {/* Logout Modal */}
        <Modal show={showLogout} onHide={() => setShowLogout(false)} centered>
          <Modal.Header closeButton>
            <Modal.Title>Confirm Logout</Modal.Title>
          </Modal.Header>
          <Modal.Body>Are you sure you want to logout?</Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowLogout(false)}>No</Button>
            <Button 
              variant="danger"
              onClick={() => {
                setShowLogout(false);
                logout();
                setShowToast(true);
                navigate('/');
                setTimeout(() => setShowToast(false), 2500);
              }}
            >
              Yes
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Toast */}
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 3000 }}>
          <Toast 
            onClose={() => setShowToast(false)} 
            show={showToast}
            bg="success" 
            delay={2000} 
            autohide
          >
            <Toast.Body style={{ color: '#fff' }}>Logged out Successfully</Toast.Body>
          </Toast>
        </div>

      </Navbar>
    </>
  );
}
