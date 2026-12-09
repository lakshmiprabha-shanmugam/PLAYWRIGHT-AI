import fs from "fs";
import { parse } from "csv-parse/sync";
import * as XLSX from "xlsx";

export class DataProvider {
  // Reads a JSON file and returns the parsed data
  static readJson(filePath: string) {
    const data = fs.readFileSync(filePath, "utf8");
    return JSON.parse(data);
  }

  // Reads a CSV file and returns each row as an object
  static readCsv(filePath: string) {
    const data = fs.readFileSync(filePath);
    return parse(data, {
      columns: true,
      skip_empty_lines: true,
    });
  }

  // Reads the first sheet of an Excel file and returns each row as an array
  static readExcel(filePath: string) {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    return XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  }
}
