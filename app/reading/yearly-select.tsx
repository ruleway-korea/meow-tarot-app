import { Redirect } from "expo-router";

export default function YearlySelectRedirect() {
  return (
    <Redirect
      href={{
        pathname: "/reading/select",
        params: { spread: "monthly-select", theme: "general", question: "" },
      }}
    />
  );
}
