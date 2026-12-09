import dotenv from "dotenv";

dotenv.config();

export class Helper {
  // Converts a price string such as "$602.00" or "$1,202.00" into a number
  static convertPriceToNumber(price: string): number {
    const cleanedPrice = price.replace(/[^0-9.]/g, "");
    return Number(cleanedPrice);
  }

  // Returns fixed product details used in tests
  static getProductDetails() {
    return {
      productName: "MacBook",
      productQuantity: "1",
      totalPrice: "$602.00",
    };
  }

  // Returns the login details of the dedicated valid-login test account (APP_EMAIL / APP_PASSWORD in .env)
  static getLoginDetails() {
    const email = process.env.APP_EMAIL;
    const password = process.env.APP_PASSWORD;
    if (!email || !password) {
      throw new Error("APP_EMAIL and APP_PASSWORD must be set in .env");
    }
    return { email, password };
  }
}
