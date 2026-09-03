import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PdfDocument } from '../models/PdfDocument.js';
import { College } from '../models/College.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.resolve(__dirname, '../../uploads');

/**
 * Service to maintain a strict rolling 3-Year data window.
 * Keeps data for: [ActiveBatch - 2, ActiveBatch - 1, ActiveBatch]
 * e.g., for 2027-28 -> Keeps [2025-26, 2026-27, 2027-28] and prunes 2024-25.
 */
export class RetentionService {

  /**
   * Run auto-pruning pipeline when a new year's PDF is uploaded
   * @param {string} currentActiveYear - e.g. "2027-28" or "2026-27"
   */
  static async autoPruneOldYears(currentActiveYear = '2026-27') {
    try {
      if (!currentActiveYear || typeof currentActiveYear !== 'string') return { prunedCount: 0 };

      const currentStart = parseInt(currentActiveYear.split('-')[0], 10);
      if (isNaN(currentStart)) return { prunedCount: 0 };

      // Retain 3 years: [currentStart - 2, currentStart - 1, currentStart]
      const minRetainedStartYear = currentStart - 2; // e.g. 2027 - 2 = 2025 (2025-26 is oldest kept)
      
      console.log(`[*] Running 3-Year Retention Check. Active Year: ${currentActiveYear}. Minimum retained start year: ${minRetainedStartYear}`);

      // 1. Find all distinct academic years currently in MongoDB
      const allStoredYears = await PdfDocument.distinct('academicYear');
      const yearsToPrune = allStoredYears.filter(yearStr => {
        const start = parseInt(String(yearStr).split('-')[0], 10);
        return !isNaN(start) && start < minRetainedStartYear;
      });

      if (yearsToPrune.length === 0) {
        console.log(`[✓] All ${allStoredYears.length} stored years fall within the 3-year active window. No pruning required.`);
        return { prunedCount: 0, retainedYears: allStoredYears };
      }

      console.log(`[!] Found ${yearsToPrune.length} year(s) exceeding 3-year retention window to prune:`, yearsToPrune);

      let filesDeleted = 0;
      let pdfDocsDeleted = 0;

      for (const oldYear of yearsToPrune) {
        // Find all documents for this old year
        const oldPdfs = await PdfDocument.find({ academicYear: oldYear });

        for (const pdf of oldPdfs) {
          // Delete physical file from uploads folder
          const filename = pdf.filename || (pdf.filePath ? path.basename(pdf.filePath) : null);
          if (filename) {
            const possiblePaths = [
              path.resolve(uploadDir, filename),
              path.resolve(uploadDir, pdf.originalName || ''),
              pdf.filePath ? path.resolve(pdf.filePath) : null
            ].filter(Boolean);

            for (const p of possiblePaths) {
              if (fs.existsSync(p) && fs.statSync(p).isFile()) {
                try {
                  fs.unlinkSync(p);
                  filesDeleted++;
                  console.log(`    [x] Deleted physical PDF file: ${path.basename(p)}`);
                } catch (unlinkErr) {
                  console.warn(`    [!] Could not delete file ${p}:`, unlinkErr.message);
                }
              }
            }
          }
        }

        // Delete entire year subfolder if exists e.g. server/uploads/2023-24/
        const yearSubDir = path.resolve(uploadDir, oldYear);
        if (fs.existsSync(yearSubDir)) {
          try {
            fs.rmSync(yearSubDir, { recursive: true, force: true });
            console.log(`    [x] Removed entire year directory: ${yearSubDir}`);
          } catch (rmErr) {
            console.warn(`    [!] Could not remove year directory ${yearSubDir}:`, rmErr.message);
          }
        }

        // Delete from MongoDB PdfDocument registry
        const delRes = await PdfDocument.deleteMany({ academicYear: oldYear });
        pdfDocsDeleted += delRes.deletedCount || 0;

        // Prune old year cutoffs from all colleges in MongoDB
        try {
          // Removes cutoffs object for oldYear from all branch objects
          const cleanYearKey = oldYear.replace(/[^a-zA-Z0-9_-]/g, '_');
          await College.updateMany(
            {},
            {
              $unset: {
                [`branches.$[].cutoffs.${oldYear}`]: "",
                [`branches.$[].cutoffs.${cleanYearKey}`]: ""
              }
            }
          );
          console.log(`    [✓] Pruned historical cutoffs for ${oldYear} from College database.`);
        } catch (dbErr) {
          console.warn(`    [!] College cutoffs unset notice for ${oldYear}:`, dbErr.message);
        }
      }

      console.log(`[✓] 3-Year Retention Cleanup complete. Pruned ${yearsToPrune.length} years, ${filesDeleted} disk files, and ${pdfDocsDeleted} registry records.`);
      return {
        prunedYears: yearsToPrune,
        filesDeleted,
        pdfDocsDeleted
      };
    } catch (err) {
      console.error('[!] Error in RetentionService.autoPruneOldYears:', err);
      return { error: err.message };
    }
  }
}
