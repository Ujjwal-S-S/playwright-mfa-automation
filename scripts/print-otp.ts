import dotenv from 'dotenv';
import { generateOtp, secondsRemaining } from '../utils/totp';

dotenv.config();

// Local debugging only: compare this code with your authenticator app.
if (process.env.CI) {
  throw new Error('OTP debug utility is for local debugging only.');
}

console.log(`Current OTP: ${generateOtp()} (expires in ${secondsRemaining()}s)`);
