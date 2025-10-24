import React, { useState, useEffect } from 'react';
import { principalAPI } from '../../services/api';
import ExportButton from '../common/ExportButton';
import { exportAPI } from '../../services/api';
import { getExportParams } from '../../utils/exportUtils';

const PrincipalDashboard = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [activeTab, setActiveTab] = useState('overview');
  const [statistics, setStatistics] = useState(null);
  const [courses, setCourses] = useState([]);
  const [reports, setReports] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Mock data for testing
      setTimeout(() => {
        setStatistics({
          courses: { total_courses: 8, total_lecturers: 5, total_classes: 12 },
          reports: { total_reports: 45, avg_attendance: 38.5, reporting_lecturers: 5 },
          ratings: { avg_rating: 4.3, total_ratings: 120 }
        });
        
        setCourses([
          { id: 1, course_code: 'DIWA2110', course_name: 'Web Application Development', lecturer_name: 'Dr. John Smith', report_count: 12, average_rating: 4.5 },
          { id: 2, course_code: 'DINM2110', course_name: 'Network Management', lecturer_name: 'Prof. Sarah Johnson', report_count: 10, average_rating: 4.2 },
          { id: 3, course_code: 'DIDS2110', course_name: 'Database Systems', lecturer_name: 'Dr. Mike Wilson', report_count: 8, average_rating: 4.1 },
          { id: 4, course_code: 'DIPR2110', course_name: 'Programming Fundamentals', lecturer_name: 'Prof. Emily Brown', report_count: 15, average_rating: 4.4 }
        ]);
        
        setReports([
          { 
            id: 1, 
            course_code: 'DIWA2110', 
            course_name: 'Web Application Development', 
            lecturer_name: 'Dr. John Smith',
            class_name: 'BIT-1A',
            date_of_lecture: '2024-10-01',
            week_of_reporting: 'Week 6',
            actual_students_present: 38,
            topic_taught: 'Introduction to React and Component Architecture',
            average_rating: 4.2,
            rating_count: 15,
            principal_feedback: 'Good coverage of React fundamentals. Consider adding more practical examples.'
          },
          { 
            id: 2, 
            course_code: 'DINM2110', 
            course_name: 'Network Management', 
            lecturer_name: 'Prof. Sarah Johnson',
            class_name: 'BIT-1B',
            date_of_lecture: '2024-09-28',
            week_of_reporting: 'Week 5',
            actual_students_present: 42,
            topic_taught: 'Network Protocols and TCP/IP Model',
            average_rating: 4.5,
            rating_count: 12,
            principal_feedback: null
          }
        ]);
        
        setLecturers([
          { id: 1, name: 'Dr. John Smith', email: 'john.smith@luct.ac.ls', course_count: 2, report_count: 12, avg_rating: 4.5 },
          { id: 2, name: 'Prof. Sarah Johnson', email: 'sarah.johnson@luct.ac.ls', course_count: 1, report_count: 10, avg_rating: 4.2 },
          { id: 3, name: 'Dr. Mike Wilson', email: 'mike.wilson@luct.ac.ls', course_count: 2, report_count: 8, avg_rating: 4.1 },
          { id: 4, name: 'Prof. Emily Brown', email: 'emily.brown@luct.ac.ls', course_count: 1, report_count: 15, avg_rating: 4.4 }
        ]);
        
        setLoading(false);
      }, 1000);
      
    } catch (error) {
      console.error('Error loading PRL dashboard:', error);
      setLoading(false);
    }
  };

  const renderStars = (rating) => {
    return (
      <div className="star-rating">
        {[1, 2, 3, 4, 5].map(star => (
          <span 
            key={star} 
            className={star <= rating ? 'text-warning' : 'text-muted'}
          >
            ★
          </span>
        ))}
        <small className="text-muted ms-1">({rating?.toFixed(1) || 'N/A'})</small>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p>Loading Principal Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3>Principal Lecturer Dashboard</h3>
          <p className="text-muted mb-0">Stream: {user.faculty}</p>
        </div>
        <span className="badge bg-primary fs-6">PRL</span>
      </div>

      {/* Navigation Tabs */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            📊 Overview
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'courses' ? 'active' : ''}`}
            onClick={() => setActiveTab('courses')}
          >
            📚 Courses
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => setActiveTab('reports')}
          >
            📝 Reports
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'lecturers' ? 'active' : ''}`}
            onClick={() => setActiveTab('lecturers')}
          >
            👨‍🏫 Lecturers
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'monitoring' ? 'active' : ''}`}
            onClick={() => setActiveTab('monitoring')}
          >
            👁️ Monitoring
          </button>
        </li>
      </ul>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div>
          {/* Statistics Cards */}
          <div className="row mb-4">
            <div className="col-md-3">
              <div className="card text-white bg-primary">
                <div className="card-body">
                  <h5 className="card-title">{statistics?.courses?.total_courses || 0}</h5>
                  <p className="card-text">Total Courses</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card text-white bg-success">
                <div className="card-body">
                  <h5 className="card-title">{statistics?.reports?.total_reports || 0}</h5>
                  <p className="card-text">Teaching Reports</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card text-white bg-info">
                <div className="card-body">
                  <h5 className="card-title">{statistics?.courses?.total_lecturers || 0}</h5>
                  <p className="card-text">Lecturers</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card text-white bg-warning">
                <div className="card-body">
                  <h5 className="card-title">{statistics?.ratings?.avg_rating?.toFixed(1) || 'N/A'}</h5>
                  <p className="card-text">Avg Rating</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="row">
            <div className="col-md-6">
              <div className="card">
                <div className="card-header">
                  <h6 className="card-title mb-0">Attendance Overview</h6>
                </div>
                <div className="card-body">
                  <p><strong>Average Attendance:</strong> {statistics?.reports?.avg_attendance?.toFixed(1) || 0} students</p>
                  <p><strong>Reporting Lecturers:</strong> {statistics?.reports?.reporting_lecturers || 0} / {statistics?.courses?.total_lecturers || 0}</p>
                  <p><strong>Total Classes:</strong> {statistics?.courses?.total_classes || 0}</p>
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card">
                <div className="card-header">
                  <h6 className="card-title mb-0">Rating Overview</h6>
                </div>
                <div className="card-body">
                  <p><strong>Average Rating:</strong> {statistics?.ratings?.avg_rating?.toFixed(1) || 'N/A'} / 5.0</p>
                  <p><strong>Total Ratings:</strong> {statistics?.ratings?.total_ratings || 0}</p>
                  <p><strong>Student Engagement:</strong> High</p>
                </div>
              </div>
            </div>
          </div>

          {/* Data Export Section */}
          <div className="card mt-4">
            <div className="card-header">
              <h6 className="card-title mb-0">Data Export</h6>
            </div>
            <div className="card-body">
              <div className="d-flex gap-2 flex-wrap">
                <ExportButton
                  exportFunction={() => exportAPI.reports(getExportParams(user))}
                  filename="faculty-reports"
                  buttonText="Export Reports"
                  variant="outline-success"
                />
                <ExportButton
                  exportFunction={exportAPI.courses}
                  filename="faculty-courses"
                  buttonText="Export Courses"
                  variant="outline-primary"
                />
                <ExportButton
                  exportFunction={() => exportAPI.ratings(user.faculty)}
                  filename="faculty-ratings"
                  buttonText="Export Ratings"
                  variant="outline-info"
                />
              </div>
              <small className="text-muted mt-2 d-block">
                Export data for analysis in Excel. Files include formatted tables and summaries.
              </small>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="card mt-4">
            <div className="card-header">
              <h6 className="card-title mb-0">Recent Reports</h6>
            </div>
            <div className="card-body">
              {reports.slice(0, 3).map(report => (
                <div key={report.id} className="border-bottom pb-2 mb-2">
                  <div className="d-flex justify-content-between">
                    <strong>{report.course_code} - {report.lecturer_name}</strong>
                    <span className="text-muted">{new Date(report.date_of_lecture).toLocaleDateString()}</span>
                  </div>
                  <p className="mb-1 small">{report.topic_taught.substring(0, 60)}...</p>
                  <div className="d-flex justify-content-between">
                    <span className="badge bg-secondary">{report.actual_students_present} students</span>
                    {renderStars(report.average_rating)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Courses Tab */}
      {activeTab === 'courses' && (
        <div className="card">
          <div className="card-header d-flex justify-content-between align-items-center">
            <h5 className="card-title mb-0">Courses in {user.faculty} Stream</h5>
            <ExportButton
              exportFunction={exportAPI.courses}
              filename="faculty-courses"
              buttonText="Export Courses"
              variant="success"
              size="sm"
            />
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Course Code</th>
                    <th>Course Name</th>
                    <th>Lecturer</th>
                    <th>Reports</th>
                    <th>Avg Rating</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map(course => (
                    <tr key={course.id}>
                      <td><strong>{course.course_code}</strong></td>
                      <td>{course.course_name}</td>
                      <td>{course.lecturer_name}</td>
                      <td>
                        <span className="badge bg-primary">{course.report_count}</span>
                      </td>
                      <td>{renderStars(course.average_rating)}</td>
                      <td>
                        <button className="btn btn-sm btn-outline-primary">
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Reports Tab */}
      {activeTab === 'reports' && (
        <div>
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <div>
                <h5 className="card-title mb-0">Teaching Reports</h5>
                <small className="text-muted">View reports and provide feedback</small>
              </div>
              <ExportButton
                exportFunction={() => exportAPI.reports(getExportParams(user))}
                filename="faculty-reports"
                buttonText="Export Reports"
                variant="success"
                size="sm"
              />
            </div>
            <div className="card-body">
              {reports.length === 0 ? (
                <div className="text-center py-4">
                  <h5>No Reports Available</h5>
                  <p>There are no teaching reports in your stream yet.</p>
                </div>
              ) : (
                <div>
                  {reports.map(report => (
                    <div key={report.id} className="card mb-3">
                      <div className="card-body">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div>
                            <h6 className="card-title">{report.course_code} - {report.course_name}</h6>
                            <p className="card-text mb-1">
                              <strong>Lecturer:</strong> {report.lecturer_name} | 
                              <strong> Class:</strong> {report.class_name} | 
                              <strong> Date:</strong> {new Date(report.date_of_lecture).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-end">
                            <span className="badge bg-success me-2">{report.actual_students_present} students</span>
                            {renderStars(report.average_rating)}
                          </div>
                        </div>
                        
                        <p><strong>Topic:</strong> {report.topic_taught}</p>
                        
                        <div className="mb-3">
                          <label htmlFor={`feedback-${report.id}`} className="form-label">
                            <strong>Your Feedback:</strong>
                          </label>
                          <textarea
                            id={`feedback-${report.id}`}
                            className="form-control"
                            rows="3"
                            placeholder="Provide constructive feedback for the lecturer..."
                            defaultValue={report.principal_feedback || ''}
                          ></textarea>
                        </div>
                        
                        <button 
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            const feedback = document.getElementById(`feedback-${report.id}`).value;
                            alert(`Feedback submitted for report ${report.id}: ${feedback}`);
                          }}
                        >
                          {report.principal_feedback ? 'Update Feedback' : 'Submit Feedback'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Lecturers Tab */}
      {activeTab === 'lecturers' && (
        <div className="card">
          <div className="card-header">
            <h5 className="card-title mb-0">Lecturers in {user.faculty} Stream</h5>
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Courses</th>
                    <th>Reports</th>
                    <th>Avg Rating</th>
                    <th>Performance</th>
                  </tr>
                </thead>
                <tbody>
                  {lecturers.map(lecturer => (
                    <tr key={lecturer.id}>
                      <td><strong>{lecturer.name}</strong></td>
                      <td>{lecturer.email}</td>
                      <td>
                        <span className="badge bg-info">{lecturer.course_count}</span>
                      </td>
                      <td>
                        <span className="badge bg-primary">{lecturer.report_count}</span>
                      </td>
                      <td>{renderStars(lecturer.avg_rating)}</td>
                      <td>
                        {lecturer.avg_rating >= 4.0 ? (
                          <span className="badge bg-success">Excellent</span>
                        ) : lecturer.avg_rating >= 3.0 ? (
                          <span className="badge bg-warning">Good</span>
                        ) : (
                          <span className="badge bg-danger">Needs Improvement</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Monitoring Tab */}
      {activeTab === 'monitoring' && (
        <div>
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Academic Monitoring</h5>
              <small className="text-muted">Overview of teaching activities and performance</small>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-6">
                  <h6>Attendance Monitoring</h6>
                  <div className="progress mb-3">
                    <div 
                      className="progress-bar bg-success" 
                      style={{ width: '85%' }}
                    >
                      85% Average Attendance
                    </div>
                  </div>
                  
                  <h6>Report Submission Rate</h6>
                  <div className="progress mb-3">
                    <div 
                      className="progress-bar bg-info" 
                      style={{ width: '78%' }}
                    >
                      78% Reports Submitted
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6">
                  <h6>Student Satisfaction</h6>
                  <div className="progress mb-3">
                    <div 
                      className="progress-bar bg-warning" 
                      style={{ width: '86%' }}
                    >
                      4.3/5.0 Rating
                    </div>
                  </div>
                  
                  <h6>Feedback Completion</h6>
                  <div className="progress mb-3">
                    <div 
                      className="progress-bar bg-primary" 
                      style={{ width: '65%' }}
                    >
                      65% Feedback Provided
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-4">
                <h6>Recent Monitoring Notes</h6>
                <ul className="list-group">
                  <li className="list-group-item">
                    <strong>Oct 2:</strong> High attendance in Web Development classes
                  </li>
                  <li className="list-group-item">
                    <strong>Oct 1:</strong> Network Management ratings improved
                  </li>
                  <li className="list-group-item">
                    <strong>Sep 30:</strong> Reminder sent for pending reports
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrincipalDashboard;