import type { SupportedLocale } from "../../lib/i18n";

type LoginCopy = {
  subtitle: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  submitLabel: string;
  submittingLabel: string;
  siblingPrompt: string;
  siblingCta: string;
  errorLabel: string;
  helperText: string;
};

const loginCopy: Record<SupportedLocale, LoginCopy> = {
  en: {
    subtitle: "Sign in with your email and password",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    submitLabel: "Sign In",
    submittingLabel: "Signing In...",
    siblingPrompt: "New traveler?",
    siblingCta: "Create Account",
    errorLabel: "Failed to sign in.",
    helperText: "Use the password tied to your account.",
  },
  ko: {
    subtitle: "이메일과 비밀번호로 로그인하세요",
    passwordLabel: "비밀번호",
    passwordPlaceholder: "비밀번호를 입력하세요",
    submitLabel: "로그인",
    submittingLabel: "로그인 중...",
    siblingPrompt: "처음 오셨나요?",
    siblingCta: "회원가입",
    errorLabel: "로그인에 실패했습니다.",
    helperText: "계정에 연결된 비밀번호를 사용하세요.",
  },
  vi: {
    subtitle: "Đăng nhập bằng email và mật khẩu của bạn",
    passwordLabel: "Mật khẩu",
    passwordPlaceholder: "Nhập mật khẩu của bạn",
    submitLabel: "Đăng nhập",
    submittingLabel: "Đang đăng nhập...",
    siblingPrompt: "Người mới đến?",
    siblingCta: "Tạo tài khoản",
    errorLabel: "Không thể đăng nhập.",
    helperText: "Hãy dùng mật khẩu gắn với tài khoản của bạn.",
  },
};

export function getLoginCopy(locale: SupportedLocale): LoginCopy {
  return loginCopy[locale] ?? loginCopy.en;
}
