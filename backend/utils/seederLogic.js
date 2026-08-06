const User = require('../models/User');
const Student = require('../models/Student');
const Batch = require('../models/Batch');
const Attendance = require('../models/Attendance');
const Payment = require('../models/Payment');
const Exam = require('../models/Exam');
const Result = require('../models/Result');
const StudyMaterial = require('../models/StudyMaterial');
const Notice = require('../models/Notice');
const { recalculateExamRanks } = require('./leaderboardCalculator');
const path = require('path');
const fs = require('fs');

const runSeedLogic = async () => {
  console.log('Seeding initial EduTrack database records...');

  // Clear existing collections
  await User.deleteMany({});
  await Student.deleteMany({});
  await Batch.deleteMany({});
  await Attendance.deleteMany({});
  await Payment.deleteMany({});
  await Exam.deleteMany({});
  await Result.deleteMany({});
  await StudyMaterial.deleteMany({});
  await Notice.deleteMany({});

  // 1. Create Admin User
  const adminUser = await User.create({
    email: 'admin@edutrack.lk',
    password: 'admin123',
    role: 'admin'
  });
  console.log('✓ Admin User: admin@edutrack.lk / admin123');

  // 2. Create Batches
  const batch9 = await Batch.create({
    name: 'Grade 9 Mathematics & Science',
    grade: 9,
    schedule: 'Every Saturday 8:00 AM - 10:30 AM',
    monthlyFee: 2500,
    maxStudents: 40
  });

  const batch10 = await Batch.create({
    name: 'Grade 10 Theory & Paper Batch',
    grade: 10,
    schedule: 'Every Sunday 8:00 AM - 11:00 AM',
    monthlyFee: 3000,
    maxStudents: 50
  });

  const batch11 = await Batch.create({
    name: 'Grade 11 Master Revision Batch',
    grade: 11,
    schedule: 'Every Saturday 1:00 PM - 4:30 PM',
    monthlyFee: 3500,
    maxStudents: 60
  });

  console.log('✓ Batches for Grade 9, 10, 11');

  // 3. Create Students
  const studentDataList = [
    { id: 'STU9001', name: 'Kasun Kalhara', grade: 9, batch: batch9._id, gender: 'Male', phone: '0771234567', parent: 'Sunil Kalhara', parentPhone: '0719876543' },
    { id: 'STU9002', name: 'Dinithi Wickramasinghe', grade: 9, batch: batch9._id, gender: 'Female', phone: '0772345678', parent: 'Nimali Wickramasinghe', parentPhone: '0718765432' },
    { id: 'STU9003', name: 'Pathum Nissanka', grade: 9, batch: batch9._id, gender: 'Male', phone: '0773456789', parent: 'Gamini Nissanka', parentPhone: '0717654321' },

    { id: 'STU1001', name: 'Nuwan Fernando', grade: 10, batch: batch10._id, gender: 'Male', phone: '0774567890', parent: 'Bandula Fernando', parentPhone: '0716543210' },
    { id: 'STU1002', name: 'Kaveesha Silva', grade: 10, batch: batch10._id, gender: 'Female', phone: '0775678901', parent: 'Rohan Silva', parentPhone: '0715432109' },
    { id: 'STU1003', name: 'Shanaka Perera', grade: 10, batch: batch10._id, gender: 'Male', phone: '0776789012', parent: 'Anura Perera', parentPhone: '0714321098' },
    { id: 'STU1004', name: 'Tharushi Jayawardena', grade: 10, batch: batch10._id, gender: 'Female', phone: '0777890123', parent: 'Malkanthi Jayawardena', parentPhone: '0713210987' },

    { id: 'STU1101', name: 'Charith Asalanka', grade: 11, batch: batch11._id, gender: 'Male', phone: '0778901234', parent: 'Sarath Asalanka', parentPhone: '0712109876' },
    { id: 'STU1102', name: 'Rashmi Gunasekara', grade: 11, batch: batch11._id, gender: 'Female', phone: '0779012345', parent: 'Kamal Gunasekara', parentPhone: '0711098765' },
    { id: 'STU1103', name: 'Dhananjaya de Silva', grade: 11, batch: batch11._id, gender: 'Male', phone: '0770123456', parent: 'Priyantha de Silva', parentPhone: '0710987654' }
  ];

  const createdStudents = [];

  for (const s of studentDataList) {
    const stUser = await User.create({
      email: `${s.id.toLowerCase()}@edutrack.lk`,
      password: 'student123',
      role: 'student'
    });

    const stProfile = await Student.create({
      user: stUser._id,
      studentId: s.id,
      fullName: s.name,
      grade: s.grade,
      batch: s.batch,
      gender: s.gender,
      phone: s.phone,
      address: 'No 45, Temple Road, Colombo',
      parentName: s.parent,
      parentPhone: s.parentPhone,
      status: 'active',
      teacherNotes: 'Demonstrates great enthusiasm in class problems.'
    });

    stUser.studentProfile = stProfile._id;
    await stUser.save();
    createdStudents.push(stProfile);
  }

  console.log(`✓ ${createdStudents.length} Students & Login Accounts`);

  // 4. Create Attendance Records
  const sampleDates = ['2026-08-01', '2026-07-25', '2026-07-18'];
  for (const st of createdStudents) {
    for (let i = 0; i < sampleDates.length; i++) {
      const status = i === 2 && st.grade === 9 ? 'absent' : (i === 1 ? 'late' : 'present');
      await Attendance.create({
        date: sampleDates[i],
        batch: st.batch,
        student: st._id,
        status,
        remarks: status === 'late' ? '10 mins late' : ''
      });
    }
  }

  // 5. Create Payment Records
  let recCount = 1000;
  const currentMonth = new Date().toLocaleString('en-US', { month: 'long' });
  for (const st of createdStudents) {
    const batchObj = await Batch.findById(st.batch);
    recCount++;
    await Payment.create({
      student: st._id,
      batch: st.batch,
      month: currentMonth,
      year: 2026,
      amount: batchObj.monthlyFee,
      status: 'paid',
      paymentDate: new Date(),
      receiptNo: `REC-202608-${recCount}`
    });
  }

  // 6. Create Exams & Results
  const exam9 = await Exam.create({
    title: 'Grade 9 Monthly Evaluation Test 01',
    grade: 9,
    batch: batch9._id,
    examDate: new Date('2026-07-28'),
    totalMarks: 100,
    passMark: 40,
    status: 'published'
  });

  const exam10 = await Exam.create({
    title: 'Grade 10 Mid-Term Term Test',
    grade: 10,
    batch: batch10._id,
    examDate: new Date('2026-07-30'),
    totalMarks: 100,
    passMark: 40,
    status: 'published'
  });

  const exam11 = await Exam.create({
    title: 'Grade 11 O/L Model Paper 01',
    grade: 11,
    batch: batch11._id,
    examDate: new Date('2026-08-02'),
    totalMarks: 100,
    passMark: 40,
    status: 'published'
  });

  const marksDistribution = [
    { studentId: 'STU9001', exam: exam9._id, score: 88 },
    { studentId: 'STU9002', exam: exam9._id, score: 94 },
    { studentId: 'STU9003', exam: exam9._id, score: 62 },

    { studentId: 'STU1001', exam: exam10._id, score: 91 },
    { studentId: 'STU1002', exam: exam10._id, score: 85 },
    { studentId: 'STU1003', exam: exam10._id, score: 78 },
    { studentId: 'STU1004', exam: exam10._id, score: 45 },

    { studentId: 'STU1101', exam: exam11._id, score: 96 },
    { studentId: 'STU1102', exam: exam11._id, score: 89 },
    { studentId: 'STU1103', exam: exam11._id, score: 72 }
  ];

  for (const m of marksDistribution) {
    const st = createdStudents.find(s => s.studentId === m.studentId);
    if (st) {
      await Result.create({
        exam: m.exam,
        student: st._id,
        marksObtained: m.score,
        remarks: m.score >= 75 ? 'Excellent Performance' : 'Good Progress'
      });
    }
  }

  await recalculateExamRanks(exam9._id);
  await recalculateExamRanks(exam10._id);
  await recalculateExamRanks(exam11._id);

  // 7. Study Materials
  const uploadsDir = path.join(__dirname, '../uploads/materials');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  
  const sampleFilePath = path.join(uploadsDir, 'sample_ol_mathematics_note.pdf');
  fs.writeFileSync(sampleFilePath, '%PDF-1.4 EduTrack O/L Mathematics Short Notes Sample Content');

  await StudyMaterial.create({
    title: 'Grade 10 Algebra & Quadratic Equations Notes',
    grade: 10,
    batch: batch10._id,
    category: 'note',
    fileUrl: '/uploads/materials/sample_ol_mathematics_note.pdf',
    fileName: 'Grade_10_Algebra_Notes.pdf',
    fileSize: '1.2 MB',
    uploadedBy: adminUser._id
  });

  await StudyMaterial.create({
    title: 'Grade 11 O/L Model Paper 2026 With Marking Scheme',
    grade: 11,
    batch: batch11._id,
    category: 'model_paper',
    fileUrl: '/uploads/materials/sample_ol_mathematics_note.pdf',
    fileName: 'Grade_11_OL_Model_Paper_1.pdf',
    fileSize: '2.5 MB',
    uploadedBy: adminUser._id
  });

  // 8. Notices
  await Notice.create({
    title: 'Special Extra Class for Grade 11 Students',
    content: 'There will be a special revision session on Friday from 3:30 PM to 5:30 PM covering Geometry & Vectors.',
    targetGrade: 'grade11',
    priority: 'important',
    postedBy: 'Tuition Teacher'
  });

  await Notice.create({
    title: 'Monthly Evaluation Test Schedule Released',
    content: 'All Grade 9, 10, and 11 students are requested to review their upcoming test dates on the exam module dashboard.',
    targetGrade: 'all',
    priority: 'normal',
    postedBy: 'Tuition Teacher'
  });

  console.log('✓ Seeding complete! Database ready.');
};

module.exports = { runSeedLogic };
