import RecoveryForm from "./RecoveryForm";

export const dynamic = "force-dynamic";

export default function ForgotPasswordPage() {
  const configured = !!(process.env.RESEND_API_KEY && process.env.RESET_EMAIL_FROM && process.env.NEXTAUTH_URL);
  return <RecoveryForm configured={configured} />;
}
