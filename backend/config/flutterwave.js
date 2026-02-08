/**
 * Configuration Flutterwave
 * Provider de paiement pour le Bénin (MTN, Moov, Wave, Orange Money, Visa, Mastercard)
 */

const getFlutterwaveConfig = () => {
  return {
    publicKey: process.env.FLUTTERWAVE_PUBLIC_KEY || "",
    secretKey: process.env.FLUTTERWAVE_SECRET_KEY || "",
    encryptionKey: process.env.FLUTTERWAVE_ENCRYPTION_KEY || "",
    environment: process.env.FLUTTERWAVE_ENVIRONMENT || "test",
    baseUrl:
      process.env.FLUTTERWAVE_ENVIRONMENT === "live"
        ? "https://api.flutterwave.com/v3"
        : "https://api.flutterwave.com/v3",
  };
};

const MOBILE_MONEY_PROVIDERS = {
  MTN: "mtn",
  MOOV: "moov",
  WAVE: "wave",
  ORANGE: "orange",
};

const CARD_PROVIDERS = {
  VISA: "visa",
  MASTERCARD: "mastercard",
};

module.exports = {
  getFlutterwaveConfig,
  MOBILE_MONEY_PROVIDERS,
  CARD_PROVIDERS,
};
