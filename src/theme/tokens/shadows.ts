export const shadows = {
  card: {
    shadowColor: "rgba(212, 166, 74, 0.24)",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 18,
    elevation: 6,
    boxShadow:
      "0px 8px 18px rgba(5, 4, 10, 0.36), 0px 0px 28px rgba(212, 166, 74, 0.14)",
  },
  overlay: {
    shadowColor: "#05040a",
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.42,
    shadowRadius: 34,
    elevation: 10,
    boxShadow:
      "0px 18px 34px rgba(5, 4, 10, 0.42), 0px 0px 40px rgba(154, 123, 216, 0.12)",
  },
} as const;
