import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Pressable } from "react-native";
import { describe, expect, it, vi } from "vitest";

const runtimeState = vi.hoisted(() => ({
  push: vi.fn(),
  pressableProps: [] as Array<Record<string, unknown>>,
}));

vi.stubGlobal("__DEV__", false);

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");

  return {
    ...actual,
    createElement: (...args: Parameters<typeof actual.createElement>) => {
      if (args[0] === undefined) {
        // eslint-disable-next-line no-console
        console.log("UNDEFINED ELEMENT", args[1]);
      }

      return actual.createElement(...args);
    },
  };
});

function host(tag: string, role?: string) {
  return function Host({ children, ...props }: any) {
    return React.createElement(tag, { ...props, ...(role ? { role } : {}) }, children);
  };
}

vi.mock("react-native", () => ({
  View: host("div"),
  ScrollView: function ScrollView({ children, ...props }: any) {
    return React.createElement("section", { ...props, "data-scroll-container": "true" }, children);
  },
  Text: host("span"),
  TextInput: host("input"),
  Pressable: function Pressable(props: any) {
    runtimeState.pressableProps.push(props);
    return React.createElement("button", { ...props, role: "button" }, props.children);
  },
  StyleSheet: {
    flatten: (style: unknown) => style,
    create: <T extends Record<string, unknown>>(value: T) => value,
    absoluteFillObject: {
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    },
  },
  Platform: { OS: "web" },
}));

vi.mock("react-native-safe-area-context", () => ({
  SafeAreaView: host("div"),
}));

vi.mock("expo-linear-gradient", () => ({
  LinearGradient: host("div"),
}));

vi.mock("expo-localization", () => ({
  getLocales: () => [{ languageTag: "en-US" }],
}));

vi.mock("expo-router", () => ({
  useRouter: () => ({
    push: runtimeState.push,
    replace: vi.fn(),
  }),
  useLocalSearchParams: () => ({ returnUrl: "/reading/chat" }),
}));

vi.mock("../../src/lib/i18n", () => ({
  useI18n: () => ({
    locale: "en",
    t: (key: string) => {
      const messages: Record<string, string> = {
        "Login.title": "Welcome Back",
        "Login.subtitle": "Sign in easily with a Magic Link",
        "Login.email_label": "Email Address",
        "Login.email_placeholder": "your@soul.com",
        "Login.password_label": "Secret Key (Password)",
        "Login.login_button": "Send Magic Link",
        "Login.consulting_fate": "Sending Link...",
        "Login.new_traveler": "New traveler?",
        "Login.create_account": "Create Magic Account",
        "Login.error_fail": "Failed to send the Magic Link.",
        "Login.check_spam": "If you don't receive the email, please check your spam folder! 🐾",
        "Signup.title": "Welcome to the Journey",
        "Signup.subtitle": "Begin your journey into the mystical arts",
        "Signup.email_label": "Email Address",
        "Signup.password_label": "Secret Key (Password)",
        "Signup.confirm_password_label": "Confirm Secret Key",
        "Signup.signup_button": "Join Now",
        "Signup.weaving_fate": "Weaving Fate...",
        "Signup.already_account": "Already part of the coven?",
        "Signup.login_here": "Login Here",
        "Signup.error_fail": "Account creation failed.",
        "Signup.error_mismatch": "Passwords do not match! 🐾",
        "Signup.check_spam": "If you don't receive the email, please check your spam folder! 🐾",
      };

      return messages[key] ?? key;
    },
  }),
}));

vi.mock("../../src/services", () => ({
  authService: {
    getGuestId: vi.fn(),
    signInWithOtp: vi.fn(),
    signInWithOAuth: vi.fn(),
  },
}));

import LoginScreen from "../../src/features/auth/login-screen";
import SignupScreen from "../../src/features/auth/signup-screen";

describe("auth screens", () => {
  it("renders the login shell controls and sibling auth link", () => {
    runtimeState.pressableProps.length = 0;

    const markup = renderToStaticMarkup(React.createElement(LoginScreen));

    expect(markup).toContain("Welcome Back");
    expect(markup).toContain("Sign in easily with a Magic Link");
    expect(markup).toContain("Email Address");
    expect(markup).toContain("Send Magic Link");
    expect(markup).toContain("Google");
    expect(markup).toContain("Facebook");
    expect(markup).toContain("Create Magic Account");

    const pressables = runtimeState.pressableProps.filter(Boolean);
    expect(pressables).toHaveLength(4);
    (pressables[3].onPress as () => void)();
    expect(runtimeState.push).toHaveBeenCalledWith({
      pathname: "/auth/signup",
      params: { returnUrl: "/reading/chat" },
    });
    runtimeState.push.mockReset();
  });

  it("renders the signup shell controls and sibling auth link", () => {
    runtimeState.pressableProps.length = 0;

    const markup = renderToStaticMarkup(React.createElement(SignupScreen));

    expect(markup).toContain("Welcome to the Journey");
    expect(markup).toContain("Begin your journey into the mystical arts");
    expect(markup).toContain("Email Address");
    expect(markup).toContain("Join Now");
    expect(markup).toContain("Login Here");

    const pressables = runtimeState.pressableProps.filter(Boolean);
    expect(pressables).toHaveLength(2);
    (pressables[1].onPress as () => void)();
    expect(runtimeState.push).toHaveBeenCalledWith({
      pathname: "/auth/login",
      params: { returnUrl: "/reading/chat" },
    });
    runtimeState.push.mockReset();
  });
});
