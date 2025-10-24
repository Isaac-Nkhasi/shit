import React from 'react';
import GlobalSearch from '../components/common/GlobalSearch';
import ExportButton from '../components/common/ExportButton';
import { exportAPI } from '../services/api';
import { getExportParams } from '../utils/exportUtils';

const Dashboard = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    window.location.href = '/login';
  };

  const getDashboardContent = () => {
    switch (user.role) {
      case 'student':
        return (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3>Student Dashboard</h3>
              <div>
                <button 
                  className="btn btn-primary me-2"
                  onClick={() => window.location.href = '/student/dashboard'}
                >
                  View Monitoring
                </button>
                <button 
                  className="btn btn-success"
                  onClick={() => window.location.href = '/student/dashboard?tab=my-ratings'}
                >
                  My Ratings
                </button>
              </div>
            </div>
            
            <p>Welcome, {user.name}! You can monitor classes and rate lectures here.</p>
            
            <div className="row">
              <div className="col-md-6">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Monitoring</h5>
                    <p className="card-text">View class reports and attendance records</p>
                    <button 
                      className="btn btn-outline-primary"
                      onClick={() => window.location.href = '/student/dashboard'}
                    >
                      View Class Reports
                    </button>
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Rating</h5>
                    <p className="card-text">Rate lectures and provide feedback to lecturers</p>
                    <button 
                      className="btn btn-outline-success"
                      onClick={() => window.location.href = '/student/dashboard'}
                    >
                      Rate Lectures
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="row mt-4">
              <div className="col-md-12">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Quick Access</h5>
                    <button 
                      className="btn btn-info me-2"
                      onClick={() => window.location.href = '/student/dashboard'}
                    >
                      📊 View All Reports
                    </button>
                    <button className="btn btn-warning me-2">
                      👁️ Monitor Attendance
                    </button>
                    <button className="btn btn-success">
                      ⭐ Submit Ratings
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Export Section */}
            <div className="row mt-4">
              <div className="col-md-12">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Data Export</h5>
                    <p className="card-text">Download your data for offline analysis</p>
                    <ExportButton
                      exportFunction={() => exportAPI.reports(getExportParams(user))}
                      filename="my-class-reports"
                      buttonText="Export Class Reports"
                      variant="success"
                    />
                    <ExportButton
                      exportFunction={() => exportAPI.ratings(user.faculty)}
                      filename="lecture-ratings"
                      buttonText="Export Ratings"
                      variant="info"
                      className="ms-2"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'lecturer':
        return (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3>Lecturer Dashboard</h3>
              <div>
                <button 
                  className="btn btn-primary me-2"
                  onClick={() => window.location.href = '/lecturer/reports'}
                >
                  View My Reports
                </button>
                <button 
                  className="btn btn-success"
                  onClick={() => window.location.href = '/lecturer/report-form'}
                >
                  + New Report
                </button>
              </div>
            </div>
            
            <p>Welcome, {user.name}! Manage your classes and reports.</p>
            
            <div className="row">
              <div className="col-md-3">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Classes</h5>
                    <p className="card-text">Manage your classes</p>
                    <button className="btn btn-outline-primary btn-sm">View Classes</button>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Reports</h5>
                    <p className="card-text">Submit teaching reports</p>
                    <button 
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => window.location.href = '/lecturer/report-form'}
                    >
                      Create Report
                    </button>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Monitoring</h5>
                    <p className="card-text">Monitor student attendance</p>
                    <button className="btn btn-outline-primary btn-sm">View Monitoring</button>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Rating</h5>
                    <p className="card-text">View your ratings</p>
                    <button className="btn btn-outline-primary btn-sm">View Ratings</button>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="row mt-4">
              <div className="col-md-12">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Quick Actions</h5>
                    <button 
                      className="btn btn-success me-2"
                      onClick={() => window.location.href = '/lecturer/report-form'}
                    >
                      📝 Submit Weekly Report
                    </button>
                    <button className="btn btn-info me-2">
                      👥 View Attendance
                    </button>
                    <button className="btn btn-warning">
                      ⭐ Check Ratings
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Export Section */}
            <div className="row mt-4">
              <div className="col-md-12">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Data Export</h5>
                    <p className="card-text">Export your teaching data for reporting</p>
                    <ExportButton
                      exportFunction={() => exportAPI.reports(getExportParams(user))}
                      filename="my-teaching-reports"
                      buttonText="Export My Reports"
                      variant="success"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'principal_lecturer':
        return (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3>Principal Lecturer Dashboard</h3>
              <div>
                <button 
                  className="btn btn-primary me-2"
                  onClick={() => window.location.href = '/principal/dashboard'}
                >
                  Go to PRL Dashboard
                </button>
              </div>
            </div>
            
            <p>Welcome, {user.name}! Oversee courses and provide feedback in the {user.faculty} stream.</p>
            
            <div className="row">
              <div className="col-md-3">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Courses</h5>
                    <p className="card-text">View all courses & lectures under your stream</p>
                    <button 
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => window.location.href = '/principal/dashboard?tab=courses'}
                    >
                      Manage Courses
                    </button>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Reports</h5>
                    <p className="card-text">View lecture reports & add feedback</p>
                    <button 
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => window.location.href = '/principal/dashboard?tab=reports'}
                    >
                      Review Reports
                    </button>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Monitoring</h5>
                    <p className="card-text">Monitor academic performance</p>
                    <button 
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => window.location.href = '/principal/dashboard?tab=monitoring'}
                    >
                      View Monitoring
                    </button>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Rating</h5>
                    <p className="card-text">View ratings and feedback</p>
                    <button 
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => window.location.href = '/principal/dashboard'}
                    >
                      View Ratings
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="row mt-4">
              <div className="col-md-12">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Quick Actions</h5>
                    <button 
                      className="btn btn-success me-2"
                      onClick={() => window.location.href = '/principal/dashboard?tab=reports'}
                    >
                      📝 Review Pending Reports
                    </button>
                    <button className="btn btn-info me-2">
                      📊 View Statistics
                    </button>
                    <button className="btn btn-warning">
                      👨‍🏫 Lecturer Performance
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Export Section */}
            <div className="row mt-4">
              <div className="col-md-12">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Data Export</h5>
                    <p className="card-text">Export faculty data for analysis</p>
                    <ExportButton
                      exportFunction={() => exportAPI.reports(getExportParams(user))}
                      filename="faculty-reports"
                      buttonText="Export Reports"
                      variant="success"
                    />
                    <ExportButton
                      exportFunction={exportAPI.courses}
                      filename="faculty-courses"
                      buttonText="Export Courses"
                      variant="primary"
                      className="ms-2"
                    />
                    <ExportButton
                      exportFunction={() => exportAPI.ratings(user.faculty)}
                      filename="faculty-ratings"
                      buttonText="Export Ratings"
                      variant="info"
                      className="ms-2"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'program_leader':
        return (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3>Program Leader Dashboard</h3>
              <div>
                <button 
                  className="btn btn-primary me-2"
                  onClick={() => window.location.href = '/program-leader/dashboard'}
                >
                  Go to PL Dashboard
                </button>
              </div>
            </div>
            
            <p>Welcome, {user.name}! Manage programs, courses, and lecturer assignments.</p>
            
            <div className="row">
              <div className="col-md-3">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Courses</h5>
                    <p className="card-text">Add courses & assign lecture modules</p>
                    <button 
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => window.location.href = '/program-leader/dashboard?tab=courses'}
                    >
                      Manage Courses
                    </button>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Reports</h5>
                    <p className="card-text">View reports from PRL</p>
                    <button 
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => window.location.href = '/program-leader/dashboard?tab=reports'}
                    >
                      View Reports
                    </button>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Lecturers</h5>
                    <p className="card-text">Manage lecturer assignments</p>
                    <button 
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => window.location.href = '/program-leader/dashboard?tab=lecturers'}
                    >
                      Manage Lecturers
                    </button>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Classes</h5>
                    <p className="card-text">Manage class structures</p>
                    <button 
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => window.location.href = '/program-leader/dashboard?tab=classes'}
                    >
                      Manage Classes
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="row mt-4">
              <div className="col-md-12">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Quick Actions</h5>
                    <button 
                      className="btn btn-success me-2"
                      onClick={() => window.location.href = '/program-leader/dashboard?tab=courses'}
                    >
                      📚 Add New Course
                    </button>
                    <button className="btn btn-info me-2">
                      👨‍🏫 Assign Lecturers
                    </button>
                    <button className="btn btn-warning">
                      📊 Program Analytics
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Export Section */}
            <div className="row mt-4">
              <div className="col-md-12">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Data Export</h5>
                    <p className="card-text">Export comprehensive program data</p>
                    <ExportButton
                      exportFunction={exportAPI.reports}
                      filename="program-reports"
                      buttonText="Export All Reports"
                      variant="success"
                    />
                    <ExportButton
                      exportFunction={exportAPI.courses}
                      filename="program-courses"
                      buttonText="Export Courses"
                      variant="primary"
                      className="ms-2"
                    />
                    <ExportButton
                      exportFunction={exportAPI.ratings}
                      filename="program-ratings"
                      buttonText="Export Ratings"
                      variant="info"
                      className="ms-2"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p>Loading your dashboard...</p>
          </div>
        );
    }
  };

  return (
    <div className="container mt-4">
      {/* Header with Search */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
        <div className="d-flex align-items-center">
          <h2 className="mb-0 me-3">LUCT Reporting System</h2>
          <span className="badge bg-secondary">{user.role?.replace('_', ' ')}</span>
        </div>
        
        <div className="d-flex align-items-center gap-3 mt-2 mt-md-0">
          {/* Global Search */}
          <div className="navbar-search" style={{ minWidth: '300px' }}>
            <GlobalSearch />
          </div>
          
          <div className="d-flex align-items-center">
            <span className="me-3">
              Welcome, <strong>{user.name}</strong>
            </span>
            <button 
              className="btn btn-outline-danger" 
              onClick={handleLogout}
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </div>
      
      {getDashboardContent()}
    </div>
  );
};

export default Dashboard;