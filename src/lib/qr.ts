import QRCode from "qrcode";

export async function generateQrDataUrl(target: string): Promise<string> {
  try {
    return await QRCode.toDataURL(target, {
      width: 140,
      margin: 1,
      color: {
        dark: "#1C1B18",
        light: "#FBF4E7",
      },
      errorCorrectionLevel: "M",
    });
  } catch {
    return "";
  }
}
