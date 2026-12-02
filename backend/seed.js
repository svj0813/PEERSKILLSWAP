require('dotenv').config();
const mongoose = require('mongoose');
let bcrypt;
try { bcrypt = require('bcryptjs'); } catch (e) { bcrypt = require('bcrypt'); }
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/peerskillswap';

const TEAM_MENTORS = [
  {
    _id: new mongoose.Types.ObjectId('675000000000000000000001'),
    name: 'Devansh Arora',
    email: 'devansh@reva.edu.in',
    department: 'B.Tech - Computer Science',
    credits: 10,
    reputation: 4.9,
    skillsToTeach: [
      { skill: 'C++', level: 'Expert' },
      { skill: 'Data Structures & Algorithms', level: 'Advanced' }
    ]
  },
  {
    _id: new mongoose.Types.ObjectId('675000000000000000000002'),
    name: 'Jagannati Shauryavardhan',
    email: 'shaurya@reva.edu.in',
    department: 'B.Tech - Computer Science',
    credits: 10,
    reputation: 5.0,
    skillsToTeach: [
      { skill: 'Linux & Docker', level: 'Expert' },
      { skill: 'C / C++ Systems', level: 'Advanced' }
    ]
  },
  {
    _id: new mongoose.Types.ObjectId('675000000000000000000003'),
    name: 'Abhishek Donkennavavar',
    email: 'abhishek@reva.edu.in',
    department: 'BCA - Computer Applications',
    credits: 10,
    reputation: 4.8,
    skillsToTeach: [
      { skill: 'Full-Stack Web Dev', level: 'Advanced' },
      { skill: 'Product Research & UI/UX', level: 'Expert' }
    ]
  },
  {
    _id: new mongoose.Types.ObjectId('675000000000000000000004'),
    name: 'Atul Kumar Mishra',
    email: 'atul@reva.edu.in',
    department: 'B.Com / BBA',
    credits: 10,
    reputation: 4.9,
    skillsToTeach: [
      { skill: 'Pitch Deck & Business Strategy', level: 'Expert' },
      { skill: 'Financial Modeling', level: 'Advanced' }
    ]
  }
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  const hashedPassword = await bcrypt.hash('password123', 10);

  for (const mentor of TEAM_MENTORS) {
    await User.findOneAndUpdate(
      { email: mentor.email },
      { $set: { ...mentor, password: hashedPassword } },
      { upsert: true, new: true }
    );
  }

  console.log('Seeded Devansh, Shaurya, Abhishek, and Atul as mentors!');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
