declare module "./fonts-data.json" {
  export interface FontData {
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
        extension: string;
        weight: string;
        style: string;
      }>;
      fontCount: number;
    }>;
    totalFonts: number;
    generatedAt: string;
  }
  
  const data: FontData;
  export default data;
}
