import dotenv from 'dotenv';
dotenv.config();
import { generateOtp, secondsRemaining } from '../utils/totp';

// Run: npm run otp  -> compare with Microsoft Authenticator
console.log(`Current OTP: ${generateOtp()}  (expires in ${secondsRemaining()}s)`);
