const PDFDocument = require('pdfkit');

/**
 * Generate Fee Receipt PDF stream
 */
const generateFeeReceiptPDF = (payment, res) => {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=Receipt_${payment.receiptNo}.pdf`);

  doc.pipe(res);

  // Header Banner
  doc.rect(40, 40, 515, 60).fill('#0358a1');
  doc.fillColor('#FFFFFF').fontSize(22).font('Helvetica-Bold').text('EduTrack - Fee Receipt', 55, 55);
  doc.fontSize(10).font('Helvetica').text('Sri Lankan Ordinary Level (O/L) Tuition System', 55, 80);

  doc.fillColor('#333333').fontSize(10);
  
  // Metadata Box
  doc.rect(40, 115, 515, 40).stroke('#E2E8F0');
  doc.text(`Receipt No: ${payment.receiptNo}`, 50, 125, { bold: true });
  doc.text(`Date: ${new Date(payment.paymentDate).toLocaleDateString('en-GB')}`, 350, 125);
  doc.text(`Status: PAID`, 50, 140);
  doc.text(`Issued By: Tuition Management Admin`, 350, 140);

  // Student Details
  doc.moveDown(3);
  doc.fontSize(14).fillColor('#0358a1').text('Student Information', 40, 175);
  doc.strokeColor('#0358a1').lineWidth(1).moveTo(40, 192).lineTo(555, 192).stroke();

  const studentName = payment.student ? payment.student.fullName : 'N/A';
  const studentId = payment.student ? payment.student.studentId : 'N/A';
  const grade = payment.student ? `Grade ${payment.student.grade}` : 'N/A';
  const batchName = payment.batch ? payment.batch.name : 'N/A';

  doc.fillColor('#1E293B').fontSize(11).font('Helvetica');
  doc.text(`Student ID: ${studentId}`, 50, 205);
  doc.text(`Student Name: ${studentName}`, 50, 222);
  doc.text(`Grade Level: ${grade}`, 350, 205);
  doc.text(`Batch: ${batchName}`, 350, 222);

  // Payment Breakdown Table
  doc.moveDown(3);
  doc.fontSize(14).fillColor('#0358a1').text('Payment Breakdown', 40, 260);
  
  // Table Header
  doc.rect(40, 280, 515, 25).fill('#F1F5F9');
  doc.fillColor('#0F172A').fontSize(10).font('Helvetica-Bold');
  doc.text('Description', 50, 288);
  doc.text('Month / Year', 250, 288);
  doc.text('Amount (LKR)', 450, 288);

  // Table Body
  doc.fillColor('#334155').font('Helvetica');
  doc.text(`Monthly Tuition Fee - ${batchName}`, 50, 315);
  doc.text(`${payment.month} ${payment.year}`, 250, 315);
  doc.text(`Rs. ${payment.amount.toLocaleString()}.00`, 450, 315);

  doc.strokeColor('#E2E8F0').lineWidth(1).moveTo(40, 340).lineTo(555, 340).stroke();

  // Total
  doc.fontSize(12).font('Helvetica-Bold').fillColor('#0358a1');
  doc.text('Total Paid:', 350, 355);
  doc.text(`Rs. ${payment.amount.toLocaleString()}.00`, 450, 355);

  // Footer Note
  doc.fontSize(9).font('Helvetica-Oblique').fillColor('#64748B');
  doc.text('Thank you for your prompt payment. This is a computer-generated receipt.', 40, 420, { align: 'center' });

  doc.end();
};

/**
 * Generate Complete Student Performance PDF Report
 */
const generateStudentReportPDF = (data, res) => {
  const { student, attendanceSummary, feeStatus, payments, results } = data;
  const doc = new PDFDocument({ margin: 40, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=Student_Report_${student.studentId}.pdf`);

  doc.pipe(res);

  // Header Banner
  doc.rect(40, 40, 515, 55).fill('#026fc7');
  doc.fillColor('#FFFFFF').fontSize(20).font('Helvetica-Bold').text('EduTrack - Academic Progress Report', 55, 52);
  doc.fontSize(9).font('Helvetica').text(`Generated Date: ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}`, 55, 76);

  // 1. Student Information Card
  doc.fillColor('#0F172A').fontSize(12).font('Helvetica-Bold').text('1. Student Information', 40, 110);
  doc.rect(40, 125, 515, 75).stroke('#CBD5E1');

  doc.fontSize(10).font('Helvetica').fillColor('#334155');
  doc.text(`Student ID: ${student.studentId}`, 50, 135);
  doc.text(`Full Name: ${student.fullName}`, 50, 150);
  doc.text(`Grade Level: Grade ${student.grade}`, 50, 165);
  doc.text(`Batch: ${student.batch ? student.batch.name : 'Unassigned'}`, 50, 180);

  doc.text(`Phone: ${student.phone}`, 310, 135);
  doc.text(`Parent/Guardian: ${student.parentName}`, 310, 150);
  doc.text(`Parent Phone: ${student.parentPhone}`, 310, 165);
  doc.text(`Monthly Fee Status: ${feeStatus || 'PENDING'}`, 310, 180, { bold: true });

  // 2. Attendance Summary
  doc.fontSize(12).font('Helvetica-Bold').fillColor('#026fc7').text('2. Attendance Summary', 40, 215);
  doc.rect(40, 230, 515, 45).fill('#F8FAFC');

  const attRate = attendanceSummary ? attendanceSummary.percentage : 100;
  const present = attendanceSummary ? (attendanceSummary.present || 0) : 0;
  const absent = attendanceSummary ? (attendanceSummary.absent || 0) : 0;

  doc.fillColor('#0F172A').fontSize(10).font('Helvetica-Bold');
  doc.text(`Attendance Rate: ${attRate}%`, 55, 245);
  doc.text(`Total Sessions: ${attendanceSummary ? attendanceSummary.total : 0}`, 200, 245);
  doc.text(`Present: ${present}`, 330, 245);
  doc.text(`Absent: ${absent}`, 440, 245);

  // 3. Exam Results & Score Progress Table
  doc.fontSize(12).font('Helvetica-Bold').fillColor('#026fc7').text('3. Exam Results & Score Progress', 40, 290);

  doc.rect(40, 305, 515, 20).fill('#E2E8F0');
  doc.fillColor('#0F172A').fontSize(9).font('Helvetica-Bold');
  doc.text('Exam Paper Title', 50, 310);
  doc.text('Date', 230, 310);
  doc.text('Marks', 320, 310);
  doc.text('Grade', 410, 310);
  doc.text('Class Rank', 470, 310);

  let y = 330;
  if (results && results.length > 0) {
    results.forEach((r) => {
      if (y > 660) { doc.addPage(); y = 50; }
      doc.fillColor('#334155').fontSize(9).font('Helvetica');
      doc.text(r.exam ? r.exam.title : 'N/A', 50, y);
      doc.text(r.exam ? new Date(r.exam.examDate).toLocaleDateString('en-GB') : 'N/A', 230, y);
      doc.text(`${r.marksObtained} / ${r.exam ? r.exam.totalMarks : 100}`, 320, y);
      doc.text(r.gradeLetter || '-', 410, y);
      doc.text(r.rank ? `#${r.rank}` : '-', 470, y);
      y += 18;
    });
  } else {
    doc.fillColor('#64748B').fontSize(9).font('Helvetica-Oblique').text('No exam scores recorded yet.', 50, y);
    y += 20;
  }

  // 4. Teacher\'s Feedback & Remarks
  y += 15;
  if (y > 660) { doc.addPage(); y = 50; }
  doc.fontSize(12).font('Helvetica-Bold').fillColor('#026fc7').text("4. Teacher's Feedback & Remarks", 40, y);
  y += 18;
  doc.rect(40, y, 515, 50).fill('#F1F5F9');
  doc.fillColor('#1E293B').fontSize(9.5).font('Helvetica-Oblique');
  doc.text(
    student.teacherNotes || 'Student shows consistent effort in class sessions. Continued practice on model papers is recommended.',
    50,
    y + 12,
    { width: 495 }
  );

  // Footer
  doc.fontSize(8).font('Helvetica').fillColor('#94A3B8');
  doc.text('EduTrack Sri Lankan O/L Tuition Management System - Confidential Academic Progress Document', 40, 790, { align: 'center' });

  doc.end();
};

/**
 * Generic PDF List Exporter
 */
const generateGenericReportPDF = (title, columns, rows, res) => {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=${title.replace(/\s+/g, '_')}.pdf`);

  doc.pipe(res);

  // Header
  doc.rect(40, 40, 515, 50).fill('#0358a1');
  doc.fillColor('#FFFFFF').fontSize(18).font('Helvetica-Bold').text(`EduTrack - ${title}`, 55, 52);
  doc.fontSize(9).font('Helvetica').text(`Report Generated: ${new Date().toLocaleString()}`, 55, 74);

  let y = 110;
  // Table Header
  doc.rect(40, y, 515, 22).fill('#334155');
  doc.fillColor('#FFFFFF').fontSize(9).font('Helvetica-Bold');
  
  const colWidth = 515 / columns.length;
  columns.forEach((col, i) => {
    doc.text(col, 45 + (i * colWidth), y + 6, { width: colWidth - 10, truncate: true });
  });

  y += 28;
  doc.fillColor('#1E293B').font('Helvetica');

  rows.forEach((row, rowIndex) => {
    if (y > 760) {
      doc.addPage();
      y = 40;
    }
    if (rowIndex % 2 === 1) {
      doc.rect(40, y - 4, 515, 20).fill('#F8FAFC');
      doc.fillColor('#1E293B');
    }
    row.forEach((cell, i) => {
      doc.text(String(cell || '-'), 45 + (i * colWidth), y, { width: colWidth - 10, truncate: true });
    });
    y += 20;
  });

  doc.fontSize(8).fillColor('#94A3B8').text('EduTrack Tuition Management System', 40, 790, { align: 'center' });
  doc.end();
};

module.exports = {
  generateFeeReceiptPDF,
  generateStudentReportPDF,
  generateGenericReportPDF
};
