import { ScrollView, Text, View } from "react-native";

type RoutePlaceholderProps = {
  title: string;
  description?: string;
  detail?: string;
};

export function RoutePlaceholder({
  title,
  description,
  detail,
}: RoutePlaceholderProps) {
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic">
      <View style={{ gap: 12, padding: 24 }}>
        <Text style={{ fontSize: 28, fontWeight: "700" }}>{title}</Text>
        {description ? <Text>{description}</Text> : null}
        {detail ? <Text selectable>{detail}</Text> : null}
      </View>
    </ScrollView>
  );
}
