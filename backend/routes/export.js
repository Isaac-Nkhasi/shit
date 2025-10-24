// backend/routes/export.js
const express = require('express');
const ExcelJS = require('exceljs');
const pool = require('../config/database');
const router = express.Router();

// Export reports to Excel
router.get('/reports', async (req, res) => {
  try {
    const { role, userId, faculty, startDate, endDate } = req.query;
    
    let query = `
      SELECT 
        r.id,
        r.week_of_reporting,
        r.date_of_lecture,
        c.course_code,
        c.course_name,
        u.name as lecturer_name,
        cl.class_name,
        cl.faculty,
        r.actual_students_present,
        r.topic_taught,
        r.learning_outcomes,
        r.recommendations,
        r.venue,
        r.scheduled_lecture_time,
        r.feedback as principal_feedback,
        r.created_at,
        (SELECT AVG(rating) FROM ratings WHERE report_id = r.id) as average_rating,
        (SELECT COUNT(*) FROM ratings WHERE report_id = r.id) as rating_count
      FROM reports r
      LEFT JOIN courses c ON r.course_id = c.id
      LEFT JOIN classes cl ON r.class_id = cl.id
      LEFT JOIN users u ON r.lecturer_id = u.id
      WHERE 1=1
    `;
    
    const params = [];
    let paramCount = 0;

    // Role-based filtering
    if (role === 'lecturer') {
      paramCount++;
      query += ` AND r.lecturer_id = $${paramCount}`;
      params.push(userId);
    } else if (role === 'student') {
      paramCount++;
      query += ` AND cl.faculty = $${paramCount}`;
      params.push(faculty);
    } else if (role === 'principal_lecturer') {
      paramCount++;
      query += ` AND (cl.faculty = $${paramCount} OR c.stream = $${paramCount})`;
      params.push(faculty);
    }

    // Date filtering
    if (startDate) {
      paramCount++;
      query += ` AND r.date_of_lecture >= $${paramCount}`;
      params.push(startDate);
    }
    if (endDate) {
      paramCount++;
      query += ` AND r.date_of_lecture <= $${paramCount}`;
      params.push(endDate);
    }

    query += ` ORDER BY r.date_of_lecture DESC`;

    const result = await pool.query(query, params);
    const reports = result.rows;

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Teaching Reports');

    // Add title and metadata
    worksheet.mergeCells('A1:J1');
    worksheet.getCell('A1').value = 'LUCT - Teaching Reports Export';
    worksheet.getCell('A1').font = { size: 16, bold: true };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:J2');
    worksheet.getCell('A2').value = `Generated on: ${new Date().toLocaleDateString()}`;
    worksheet.getCell('A2').font = { italic: true };
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    // Define columns
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 8 },
      { header: 'Week', key: 'week_of_reporting', width: 12 },
      { header: 'Date', key: 'date_of_lecture', width: 12 },
      { header: 'Course Code', key: 'course_code', width: 15 },
      { header: 'Course Name', key: 'course_name', width: 25 },
      { header: 'Lecturer', key: 'lecturer_name', width: 20 },
      { header: 'Class', key: 'class_name', width: 12 },
      { header: 'Faculty', key: 'faculty', width: 12 },
      { header: 'Students Present', key: 'actual_students_present', width: 15 },
      { header: 'Topic', key: 'topic_taught', width: 30 },
      { header: 'Learning Outcomes', key: 'learning_outcomes', width: 40 },
      { header: 'Recommendations', key: 'recommendations', width: 30 },
      { header: 'Venue', key: 'venue', width: 15 },
      { header: 'Scheduled Time', key: 'scheduled_lecture_time', width: 15 },
      { header: 'PRL Feedback', key: 'principal_feedback', width: 30 },
      { header: 'Avg Rating', key: 'average_rating', width: 12 },
      { header: 'Rating Count', key: 'rating_count', width: 12 },
      { header: 'Created Date', key: 'created_at', width: 15 }
    ];

    // Add header row with styling
    const headerRow = worksheet.getRow(4);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '4472C4' }
    };
    headerRow.alignment = { horizontal: 'center' };

    // Add data rows
    reports.forEach((report, index) => {
      const row = worksheet.addRow({
        id: report.id,
        week_of_reporting: report.week_of_reporting,
        date_of_lecture: new Date(report.date_of_lecture).toLocaleDateString(),
        course_code: report.course_code,
        course_name: report.course_name,
        lecturer_name: report.lecturer_name,
        class_name: report.class_name,
        faculty: report.faculty,
        actual_students_present: report.actual_students_present,
        topic_taught: report.topic_taught,
        learning_outcomes: report.learning_outcomes,
        recommendations: report.recommendations,
        venue: report.venue,
        scheduled_lecture_time: report.scheduled_lecture_time,
        principal_feedback: report.principal_feedback,
        average_rating: report.average_rating ? parseFloat(report.average_rating).toFixed(2) : 'N/A',
        rating_count: report.rating_count || 0,
        created_at: new Date(report.created_at).toLocaleDateString()
      });

      // Alternate row colors for readability
      if (index % 2 === 0) {
        row.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'F2F2F2' }
        };
      }
    });

    // Add summary row
    const summaryRow = worksheet.addRow({});
    worksheet.addRow({
      course_code: 'SUMMARY',
      actual_students_present: `Total Reports: ${reports.length}`,
      average_rating: `Avg Rating: ${reports.filter(r => r.average_rating).length > 0 ? 
        (reports.reduce((sum, r) => sum + (parseFloat(r.average_rating) || 0), 0) / 
        reports.filter(r => r.average_rating).length).toFixed(2) : 'N/A'}`
    });

    // Style summary row
    const lastRow = worksheet.lastRow;
    lastRow.font = { bold: true };
    lastRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE699' }
    };

    // Set response headers for file download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="luct-reports-${new Date().toISOString().split('T')[0]}.xlsx"`);

    // Write workbook to response
    await workbook.xlsx.write(res);
    res.end();

  } catch (error) {
    console.error('Error exporting reports to Excel:', error);
    res.status(500).json({ error: 'Failed to export reports to Excel' });
  }
});

// Export courses to Excel
router.get('/courses', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        c.*,
        u.name as lecturer_name,
        COUNT(r.id) as report_count,
        AVG(rat.rating) as average_rating
      FROM courses c
      LEFT JOIN users u ON c.lecturer_id = u.id
      LEFT JOIN reports r ON c.id = r.course_id
      LEFT JOIN ratings rat ON r.id = rat.report_id
      GROUP BY c.id, u.name
      ORDER BY c.course_code
    `);

    const courses = result.rows;

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Courses');

    // Title
    worksheet.mergeCells('A1:E1');
    worksheet.getCell('A1').value = 'LUCT - Courses Export';
    worksheet.getCell('A1').font = { size: 16, bold: true };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    // Columns
    worksheet.columns = [
      { header: 'Course Code', key: 'course_code', width: 15 },
      { header: 'Course Name', key: 'course_name', width: 30 },
      { header: 'Stream', key: 'stream', width: 15 },
      { header: 'Lecturer', key: 'lecturer_name', width: 20 },
      { header: 'Report Count', key: 'report_count', width: 15 },
      { header: 'Average Rating', key: 'average_rating', width: 15 }
    ];

    // Header row
    const headerRow = worksheet.getRow(3);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '70AD47' }
    };

    // Data rows
    courses.forEach((course, index) => {
      const row = worksheet.addRow({
        course_code: course.course_code,
        course_name: course.course_name,
        stream: course.stream,
        lecturer_name: course.lecturer_name || 'Not Assigned',
        report_count: course.report_count,
        average_rating: course.average_rating ? parseFloat(course.average_rating).toFixed(2) : 'N/A'
      });

      if (index % 2 === 0) {
        row.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'F2F2F2' }
        };
      }
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="luct-courses-${new Date().toISOString().split('T')[0]}.xlsx"`);

    await workbook.xlsx.write(res);
    res.end();

  } catch (error) {
    console.error('Error exporting courses to Excel:', error);
    res.status(500).json({ error: 'Failed to export courses to Excel' });
  }
});

// Export ratings to Excel
router.get('/ratings', async (req, res) => {
  try {
    const { faculty } = req.query;
    
    let query = `
      SELECT 
        rat.rating,
        rat.comment,
        rat.created_at,
        u.name as student_name,
        r.topic_taught,
        c.course_code,
        c.course_name,
        lect.name as lecturer_name,
        cl.class_name
      FROM ratings rat
      JOIN reports r ON rat.report_id = r.id
      JOIN courses c ON r.course_id = c.id
      JOIN users u ON rat.student_id = u.id
      JOIN users lect ON r.lecturer_id = lect.id
      JOIN classes cl ON r.class_id = cl.id
    `;

    const params = [];
    if (faculty) {
      query += ` WHERE cl.faculty = $1`;
      params.push(faculty);
    }

    query += ` ORDER BY rat.created_at DESC`;

    const result = await pool.query(query, params);
    const ratings = result.rows;

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Student Ratings');

    worksheet.mergeCells('A1:G1');
    worksheet.getCell('A1').value = 'LUCT - Student Ratings Export';
    worksheet.getCell('A1').font = { size: 16, bold: true };

    worksheet.columns = [
      { header: 'Rating', key: 'rating', width: 10 },
      { header: 'Comment', key: 'comment', width: 40 },
      { header: 'Student', key: 'student_name', width: 20 },
      { header: 'Course', key: 'course_code', width: 15 },
      { header: 'Course Name', key: 'course_name', width: 25 },
      { header: 'Lecturer', key: 'lecturer_name', width: 20 },
      { header: 'Topic', key: 'topic_taught', width: 30 },
      { header: 'Class', key: 'class_name', width: 12 },
      { header: 'Date', key: 'created_at', width: 15 }
    ];

    const headerRow = worksheet.getRow(3);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFC000' }
    };

    ratings.forEach((rating, index) => {
      const row = worksheet.addRow({
        rating: '★'.repeat(rating.rating) + '☆'.repeat(5 - rating.rating) + ` (${rating.rating}/5)`,
        comment: rating.comment,
        student_name: rating.student_name,
        course_code: rating.course_code,
        course_name: rating.course_name,
        lecturer_name: rating.lecturer_name,
        topic_taught: rating.topic_taught,
        class_name: rating.class_name,
        created_at: new Date(rating.created_at).toLocaleDateString()
      });

      if (index % 2 === 0) {
        row.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'F2F2F2' }
        };
      }
    });

    // Add rating statistics
    const totalRatings = ratings.length;
    const avgRating = totalRatings > 0 ? 
      (ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings).toFixed(2) : 0;

    worksheet.addRow({});
    worksheet.addRow({
      rating: 'STATISTICS',
      comment: `Total Ratings: ${totalRatings}`,
      student_name: `Average Rating: ${avgRating}`
    });

    const statsRow = worksheet.lastRow;
    statsRow.font = { bold: true };
    statsRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'E2EFDA' }
    };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="luct-ratings-${new Date().toISOString().split('T')[0]}.xlsx"`);

    await workbook.xlsx.write(res);
    res.end();

  } catch (error) {
    console.error('Error exporting ratings to Excel:', error);
    res.status(500).json({ error: 'Failed to export ratings to Excel' });
  }
});

module.exports = router;