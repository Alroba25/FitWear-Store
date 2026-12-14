require('dotenv').config();

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { z } = require('zod');
const connectDB = require('../src/config/database');
const User = require('../src/modules/users/user.model');

const SALT_ROUNDS = 12;

const adminEnvSchema = z.object({
  ADMIN_NAME: z
    .string({ error: 'ADMIN_NAME is required' })
    .trim()
    .min(2, 'ADMIN_NAME must be at least 2 characters long')
    .max(100, 'ADMIN_NAME must not exceed 100 characters'),
  ADMIN_EMAIL: z
    .string({ error: 'ADMIN_EMAIL is required' })
    .trim()
    .toLowerCase()
    .email('ADMIN_EMAIL must be a valid email address'),
  ADMIN_PASSWORD: z
    .string({ error: 'ADMIN_PASSWORD is required' })
    .min(8, 'ADMIN_PASSWORD must be at least 8 characters long')
    .max(128, 'ADMIN_PASSWORD must not exceed 128 characters'),
  ADMIN_PHONE: z
    .string({ error: 'ADMIN_PHONE is required' })
    .trim()
    .min(7, 'ADMIN_PHONE must be at least 7 characters long')
    .max(20, 'ADMIN_PHONE must not exceed 20 characters'),
});

const validateAdminEnv = () => {
  const requiredKeys = [
    'ADMIN_NAME',
    'ADMIN_EMAIL',
    'ADMIN_PASSWORD',
    'ADMIN_PHONE',
  ];

  const missingKeys = requiredKeys.filter(
    (key) => !process.env[key] || process.env[key].trim().length === 0
  );

  if (missingKeys.length > 0) {
    console.error(
      `Missing required environment variable(s): ${missingKeys.join(', ')}`
    );
    return null;
  }

  const parsed = adminEnvSchema.safeParse({
    ADMIN_NAME: process.env.ADMIN_NAME,
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    ADMIN_PHONE: process.env.ADMIN_PHONE,
  });

  if (!parsed.success) {
    console.error('Invalid admin bootstrap environment configuration:');
    for (const issue of parsed.error.issues) {
      const field = issue.path.join('.') || 'config';
      console.error(`- ${field}: ${issue.message}`);
    }
    return null;
  }

  return parsed.data;
};

const createAdmin = async () => {
  const validated = validateAdminEnv();
  if (!validated) {
    process.exit(1);
  }

  let exitCode = 0;

  try {
    await connectDB();

    const existingUser = await User.findOne({ email: validated.ADMIN_EMAIL })
      .select('_id email role')
      .lean();

    if (existingUser) {
      if (existingUser.role === 'admin') {
        console.log(
          `Admin account already exists for ${existingUser.email}. Exiting safely without modifications.`
        );
        return;
      }

      console.error(
        `A non-admin account already exists for ${existingUser.email}. Refusing to promote an existing customer account automatically.`
      );
      exitCode = 1;
      return;
    }

    const hashedPassword = await bcrypt.hash(
      validated.ADMIN_PASSWORD,
      SALT_ROUNDS
    );

    const admin = await User.create({
      name: validated.ADMIN_NAME,
      email: validated.ADMIN_EMAIL,
      password: hashedPassword,
      phone: validated.ADMIN_PHONE,
      role: 'admin',
      isActive: true,
    });

    console.log('Admin account created successfully:');
    console.log(`- ID: ${admin._id}`);
    console.log(`- Name: ${admin.name}`);
    console.log(`- Email: ${admin.email}`);
    console.log(`- Role: ${admin.role}`);
    console.log(`- Active: ${admin.isActive}`);
  } catch (error) {
    console.error(`Failed to create admin account: ${error.message}`);
    exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log('MongoDB connection closed.');
    }
    process.exit(exitCode);
  }
};

createAdmin();
