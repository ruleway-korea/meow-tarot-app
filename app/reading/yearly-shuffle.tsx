import { Redirect } from "expo-router";

export default function YearlyShuffleRedirect() {
  return (
    <Redirect
      href={{
        pathname: "/reading/select",
        params: { spread: "yearly", theme: "general", question: "" },
      }}
    />
  );
}
