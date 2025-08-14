declare module "pdfmake/build/pdfmake" {
  interface PdfMake {
    createPdf(documentDefinition: any): {
      download: (filename?: string) => void;
    };
    addVirtualFileSystem: (fonts: { vfs: any }) => void;
  }

  const pdfMake: PdfMake;
  export default pdfMake;
}

declare module "pdfmake/build/vfs_fonts" {
  const vfsFonts: { vfs: any };
  export default vfsFonts;
}