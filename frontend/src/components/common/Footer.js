import React from 'react';

const Footer = () => {
  const year = new Date().getFullYear();
  return (
    <footer className="app-footer bg-light border-top mt-4">
      <div className="container py-3 d-flex flex-column flex-md-row align-items-center justify-content-between">
        <div className="footer-left text-muted">© {year} LUCT Reporting</div>
        <div className="footer-right">
          <a href="/" className="me-3 text-decoration-none">Home</a>
          <a href="/login" className="me-3 text-decoration-none">Login</a>
          <a href="/register" className="text-decoration-none">Register</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
