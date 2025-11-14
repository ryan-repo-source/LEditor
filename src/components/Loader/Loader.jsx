import React from 'react';
import './Loader.css';

const Loader = () => {
  return (
    <div className="fullscreen-loader">
      <div className="loader-content">
        <div className="logo-container">
          <img src="/images/logo.png" alt="Logo" className="loader-logo" />
          <div className="logo-glow"></div>
        </div>
        <div className="loader-spinner">
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
        </div>
        <p className="loader-text">Loading your workspace...</p>
      </div>
    </div>
  );
};

export default Loader;
