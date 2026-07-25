import { StyleSheet, View } from "react-native";

import { Card } from "../../components/primitives/card";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { getCurrentLocale } from "../../lib/i18n/runtime";
import { spacing } from "../../theme";

type LegalKind = "terms" | "privacy";

const legalCopy = {
  terms: {
    en: {
      title: "Terms of Service",
      sections: [
        ["Service Use", "Meow Tarot provides tarot readings, chat guidance, saved history, credits, and talisman features for entertainment and reflective guidance."],
        ["Credits and Payments", "Paid credits are used only inside the service. Refunds follow the policy of the app market or payment provider used for purchase."],
        ["Disclaimer", "Tarot readings are not professional legal, medical, financial, or psychological advice. Important decisions remain your responsibility."],
        ["Contact", "For questions about these terms, contact itrounder.korea@gmail.com."],
      ],
    },
    ko: {
      title: "서비스 이용약관",
      sections: [
        ["서비스 이용", "Meow Tarot는 타로 리딩, 상담형 채팅, 기록 저장, 크레딧, 부적 기능을 오락과 자기 성찰을 위한 안내 목적으로 제공합니다."],
        ["크레딧과 결제", "유료 크레딧은 서비스 안에서만 사용할 수 있습니다. 환불은 구매에 사용한 앱 마켓 또는 결제 제공자의 정책을 따릅니다."],
        ["면책", "타로 결과는 법률, 의료, 금융, 심리 상담 등 전문 조언이 아닙니다. 중요한 결정의 책임은 사용자에게 있습니다."],
        ["문의", "약관 관련 문의는 itrounder.korea@gmail.com 으로 연락해주세요."],
      ],
    },
    vi: {
      title: "Dieu khoan dich vu",
      sections: [
        ["Su dung dich vu", "Meow Tarot cung cap trai bai tarot, tro chuyen tu van, lich su da luu, credit va bua ho menh cho muc dich giai tri va tu suy ngam."],
        ["Credit va thanh toan", "Credit tra phi chi duoc su dung trong dich vu. Hoan tien tuan theo chinh sach cua cua hang ung dung hoac nha cung cap thanh toan."],
        ["Mien tru", "Ket qua tarot khong phai loi khuyen phap ly, y te, tai chinh hoac tam ly chuyen nghiep. Ban chiu trach nhiem voi cac quyet dinh quan trong."],
        ["Lien he", "Neu co cau hoi ve dieu khoan, vui long lien he itrounder.korea@gmail.com."],
      ],
    },
  },
  privacy: {
    en: {
      title: "Privacy Policy",
      sections: [
        ["Information We Collect", "We collect the minimum information needed to provide accounts, readings, credits, purchases, saved history, and support."],
        ["How We Use Information", "Information is used to authenticate users, save tarot results, manage credits, improve reliability, and protect the service."],
        ["Data Sharing", "We do not sell personal information. Limited providers may process data for hosting, authentication, database, email, payment, or legal compliance."],
        ["Contact", "For privacy questions, contact itrounder.korea@gmail.com."],
      ],
    },
    ko: {
      title: "개인정보 처리방침",
      sections: [
        ["수집하는 정보", "계정, 리딩, 크레딧, 결제, 저장 기록, 고객 지원을 제공하는 데 필요한 최소한의 정보를 수집합니다."],
        ["정보 이용 목적", "정보는 사용자 인증, 타로 결과 저장, 크레딧 관리, 안정성 개선, 서비스 보호를 위해 사용됩니다."],
        ["정보 공유", "개인정보를 판매하지 않습니다. 호스팅, 인증, 데이터베이스, 이메일, 결제, 법적 의무 이행을 위해 제한된 제공자가 정보를 처리할 수 있습니다."],
        ["문의", "개인정보 관련 문의는 itrounder.korea@gmail.com 으로 연락해주세요."],
      ],
    },
    vi: {
      title: "Chinh sach rieng tu",
      sections: [
        ["Thong tin thu thap", "Chung toi thu thap thong tin toi thieu can thiet de cung cap tai khoan, trai bai, credit, thanh toan, lich su va ho tro."],
        ["Cach su dung thong tin", "Thong tin duoc dung de xac thuc nguoi dung, luu ket qua tarot, quan ly credit, cai thien do on dinh va bao ve dich vu."],
        ["Chia se du lieu", "Chung toi khong ban thong tin ca nhan. Mot so nha cung cap co the xu ly du lieu cho hosting, xac thuc, co so du lieu, email, thanh toan hoac tuan thu phap ly."],
        ["Lien he", "Neu co cau hoi ve quyen rieng tu, vui long lien he itrounder.korea@gmail.com."],
      ],
    },
  },
} as const;

export function LegalScreen({ kind }: { kind: LegalKind }) {
  const locale = getCurrentLocale();
  const copy = legalCopy[kind][locale] ?? legalCopy[kind].en;

  return (
    <Screen contentStyle={styles.screen}>
      <Heading level={1}>{copy.title}</Heading>
      <View style={styles.sections}>
        {copy.sections.map(([title, body]) => (
          <Card key={title} contentStyle={styles.cardContent}>
            <Heading level={3}>{title}</Heading>
            <LocalizedText muted>{body}</LocalizedText>
          </Card>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingTop: spacing["2xl"],
  },
  sections: {
    gap: spacing.md,
  },
  cardContent: {
    gap: spacing.sm,
  },
});
