import dotenv from "dotenv";
import { generateOtp, secondsRemaining } from "../utils/totp";

dotenv.config();

if (process.env.CI) {
  throw new Error("OTP debug utility must not be executed in CI");
}

console.log(
  `Current OTP: ${generateOtp()} (expires in ${secondsRemaining()}s)`,
);
