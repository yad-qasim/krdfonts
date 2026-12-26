declare module "./fonts-data.json" {
  export interface FontData {
    schemaVersion: 2;
    categories: Array<{
      slug: string;
      name: string;
      dirName: string;
      languages: string[];
      fonts: Array<{
        slug: string;
        name: string;
        filename: string;
        format: "truetype" | "opentype" | "woff2";
        extension: ".ttf" | ".otf" | ".woff2";
        weight: string;
        style: "normal" | "italic" | "oblique";
        size: number;
        sha256: string;
      }>;
      fontCount: number;
    }>;
    totalFonts: number;
  }

  const data: FontData;
  export default data;
}
