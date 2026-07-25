import type { SupportedLocale } from "../../lib/i18n";

type LoginCopy = {
  subtitle: string;
  submitLabel: string;
  submittingLabel: string;
  siblingPrompt: string;
  siblingCta: string;
  errorLabel: string;
  helperText: string;
  emailSentLabel: string;
  dividerLabel: string;
  googleLabel: string;
  facebookLabel: string;
  comingSoonLabel: string;
};

const loginCopy: Record<SupportedLocale, LoginCopy> = {
  en: {
    subtitle: "Sign in easily with a Magic Link",
    submitLabel: "Send Magic Link",
    submittingLabel: "Sending Link...",
    siblingPrompt: "New traveler?",
    siblingCta: "Create Magic Account",
    errorLabel: "Failed to send the Magic Link.",
    helperText: "Enter your email and open the link we send you.",
    emailSentLabel: "If you don't receive the email, please check your spam folder.",
    dividerLabel: "or oracle via",
    googleLabel: "Google",
    facebookLabel: "Facebook",
    comingSoonLabel: "Coming Soon",
  },
  ko: {
    subtitle: "매직 링크로 간편하게 로그인하세요",
    submitLabel: "매직 링크 보내기",
    submittingLabel: "링크를 보내는 중...",
    siblingPrompt: "처음 오셨나요?",
    siblingCta: "매직 계정 만들기",
    errorLabel: "매직 링크를 보내지 못했어요.",
    helperText: "이메일을 입력하고 받은 링크를 열어주세요.",
    emailSentLabel: "이메일이 보이지 않으면 스팸함을 확인해주세요.",
    dividerLabel: "또는 다음으로 계속",
    googleLabel: "Google",
    facebookLabel: "Facebook",
    comingSoonLabel: "준비 중",
  },
  vi: {
    subtitle: "Đăng nhập dễ dàng bằng Magic Link",
    submitLabel: "Gửi Magic Link",
    submittingLabel: "Đang gửi liên kết...",
    siblingPrompt: "Bạn mới đến?",
    siblingCta: "Tạo tài khoản",
    errorLabel: "Không thể gửi Magic Link.",
    helperText: "Nhập email rồi mở liên kết được gửi đến bạn.",
    emailSentLabel: "Nếu chưa thấy email, hãy kiểm tra thư mục spam.",
    dividerLabel: "hoặc tiếp tục với",
    googleLabel: "Google",
    facebookLabel: "Facebook",
    comingSoonLabel: "Sắp ra mắt",
  },
};

export function getLoginCopy(locale: SupportedLocale): LoginCopy {
  return loginCopy[locale] ?? loginCopy.en;
}
