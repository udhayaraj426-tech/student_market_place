const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seeding...');

  // Clear existing records
  await prisma.report.deleteMany({});
  await prisma.exchange.deleteMany({});
  await prisma.borrowRequest.deleteMany({});
  await prisma.rating.deleteMany({});
  await prisma.message.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.resource.deleteMany({});
  await prisma.user.deleteMany({});

  // Hash standard password for mock users
  const salt = await bcrypt.genSalt(10);
  const userPassword = await bcrypt.hash('student12345', salt);
  const adminPassword = await bcrypt.hash('admin12345', salt);

  // 1. Create Users
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@collegeshare.edu',
      password: adminPassword,
      name: 'Admin Moderator',
      department: 'Computer Science',
      academicYear: 'Staff',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=admin',
      isVerified: true,
      trustScore: 5.0,
      badges: '🏆 Campus Hero'
    }
  });

  const student1 = await prisma.user.create({
    data: {
      email: 'john.doe@collegeshare.edu',
      password: userPassword,
      name: 'John Doe',
      department: 'Electronics',
      academicYear: '4th Year',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=john',
      isVerified: true,
      trustScore: 4.9,
      badges: '🏆 Campus Hero,🥇 Community Contributor'
    }
  });

  const student2 = await prisma.user.create({
    data: {
      email: 'jane.smith@collegeshare.edu',
      password: userPassword,
      name: 'Jane Smith',
      department: 'Mechanical Engineering',
      academicYear: '3rd Year',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=jane',
      isVerified: true,
      trustScore: 4.6,
      badges: '🥈 Trusted Sharer,🥉 Helpful Student'
    }
  });

  const student3 = await prisma.user.create({
    data: {
      email: 'bob.johnson@collegeshare.edu',
      password: userPassword,
      name: 'Bob Johnson',
      department: 'Computer Engineering',
      academicYear: '2nd Year',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=bob',
      isVerified: false,
      trustScore: 5.0,
      badges: '🥉 Helpful Student'
    }
  });

  console.log('Users created successfully.');

  // 2. Create Resources
  // Academic
  const res1 = await prisma.resource.create({
    data: {
      title: 'Python Crash Course, 3rd Edition',
      description: 'Excellent textbook for beginners. Contains exercises and solutions. Barely used.',
      category: 'ACADEMIC',
      condition: 'LIKE_NEW',
      status: 'AVAILABLE',
      image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=500',
      availabilityPeriod: '1 Semester',
      ownerId: student1.id
    }
  });

  const res2 = await prisma.resource.create({
    data: {
      title: 'Scientific Calculator fx-991EX',
      description: 'Advanced calculator required for engineering mathematics. Works perfectly.',
      category: 'ACADEMIC',
      condition: 'GOOD',
      status: 'AVAILABLE',
      image: 'https://images.unsplash.com/photo-1574607383476-f517f260d30b?w=500',
      availabilityPeriod: '2 Weeks',
      ownerId: student2.id
    }
  });

  // Electronics
  const res3 = await prisma.resource.create({
    data: {
      title: 'Bluetooth Wireless Headphones',
      description: 'Noise cancelling headphones, ideal for studying in the library. USB-C charging.',
      category: 'ELECTRONICS',
      condition: 'GOOD',
      status: 'AVAILABLE',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
      availabilityPeriod: '3 Days',
      ownerId: student2.id
    }
  });

  // Project Components
  const res4 = await prisma.resource.create({
    data: {
      title: 'Arduino Uno Starter Kit',
      description: 'Includes breadboard, jumper wires, LEDs, resistors, and basic sensors.',
      category: 'PROJECT_COMPONENTS',
      condition: 'NEW',
      status: 'AVAILABLE',
      image: 'https://images.unsplash.com/photo-1608564697071-ddf911d83788?w=500',
      availabilityPeriod: '1 Month',
      ownerId: student1.id
    }
  });

  // Hostel Essentials
  const res5 = await prisma.resource.create({
    data: {
      title: 'Compact Desk Lamp (LED)',
      description: 'Adjustable study lamp with multiple brightness settings. Plugs into USB.',
      category: 'HOSTEL_ESSENTIALS',
      condition: 'LIKE_NEW',
      status: 'AVAILABLE',
      image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500',
      availabilityPeriod: '1 Semester',
      ownerId: student3.id
    }
  });

  // Sports
  const res6 = await prisma.resource.create({
    data: {
      title: 'Badminton Racket Set',
      description: 'Two Yonex rackets and a pack of three shuttlecocks. Ready to play.',
      category: 'SPORTS',
      condition: 'FAIR',
      status: 'AVAILABLE',
      image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=500',
      availabilityPeriod: '1 Week',
      ownerId: student1.id
    }
  });

  // Donations Corner
  const res7 = await prisma.resource.create({
    data: {
      title: 'Engineering Mechanics Lecture Notes',
      description: 'Complete set of notes, solved assignments, and previous year papers. Handwritten and clear.',
      category: 'ACADEMIC',
      condition: 'GOOD',
      status: 'AVAILABLE',
      image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500',
      availabilityPeriod: 'Permanent',
      isDonation: true,
      ownerId: student1.id
    }
  });

  // Semester Pass-Down
  const res8 = await prisma.resource.create({
    data: {
      title: 'Digital Electronics Lab File + Reports',
      description: 'Passed down lab record with checked outputs, diagrams, and simulation codes for juniors.',
      category: 'ACADEMIC',
      condition: 'GOOD',
      status: 'AVAILABLE',
      image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=500',
      availabilityPeriod: 'Permanent',
      isPassDown: true,
      ownerId: student1.id
    }
  });

  console.log('Resources seeded successfully.');

  // 3. Create Borrow Request
  const request = await prisma.borrowRequest.create({
    data: {
      purpose: 'Need to review Chapter 3 for upcoming midterm exam on Python.',
      duration: '5 Days',
      message: 'I promise to handle it carefully and return it on time!',
      status: 'APPROVED',
      borrowerId: student2.id,
      resourceId: res1.id
    }
  });

  // Update resource status as reserved due to approval
  await prisma.resource.update({
    where: { id: res1.id },
    data: { status: 'RESERVED' }
  });

  // 4. Create Swap Proposal
  await prisma.exchange.create({
    data: {
      offeredResourceId: res6.id,
      targetResourceId: res3.id,
      status: 'PENDING'
    }
  });

  // 5. Create Rating
  await prisma.rating.create({
    data: {
      quality: 5,
      cooperation: 5,
      responsibility: 5,
      comment: 'Very helpful textbook! Jane was extremely friendly during hand-off.',
      reviewerId: student2.id,
      revieweeId: student1.id,
      resourceId: res1.id
    }
  });

  // 6. Create Message
  await prisma.message.create({
    data: {
      senderId: student2.id,
      receiverId: student1.id,
      message: 'Hi John, I submitted a request for your Python book. When can we meet at the library to exchange?'
    }
  });

  await prisma.message.create({
    data: {
      senderId: student1.id,
      receiverId: student2.id,
      message: 'Hey Jane! Sure, I can meet you tomorrow around 2 PM near the library cafe. Does that work?'
    }
  });

  // 7. Create Notifications
  await prisma.notification.create({
    data: {
      userId: student1.id,
      type: 'REQUEST',
      title: 'New Request Submitted',
      message: 'Jane Smith has requested to borrow your "Python Crash Course" textbook.'
    }
  });

  console.log('Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('Seeding process failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
