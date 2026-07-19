// #!/usr/bin/env node
// // -Path: "Nest TypeScript/scripts/format.ts"
// import fs from 'fs';
// import path from 'path';
// import { glob } from 'glob';

// // กำหนด paths ที่จะทำการ organize imports
// const includePatterns = [
//     'src/**/*.ts',
//     'src/**/*.tsx',
//     '!src/**/*.d.ts',
//     '!**/dist/**',
//     '!**/node_modules/**',
// ];

// // Regex สำหรับจับ import statements
// const IMPORT_REGEX =
//     /^import\s+(?:(?:type\s+)?(?:\{[^}]*\}|\*\s+as\s+\w+|\w+)\s+from\s+)?['"]([^'"]+)['"]\s*;?\s*$/gm;
// const COMMENT_REGEX = /^\/\/\s+-Path:\s*".*"\s*$/;

// function getRelativePathFromRoot(filePath: string): string {
//     const projectRoot = process.cwd();
//     const projectName = path.basename(projectRoot); // ได้ชื่อ "Nest TypeScript"
//     const relativePath = path.relative(projectRoot, filePath);
//     const normalizedPath = relativePath.replace(/\\/g, '/');

//     // ถ้าต้องการ format แบบ "Nest TypeScript/src/secure/secure.module.ts"
//     return `${projectName}/${normalizedPath}`;
// }

// function sortImportsByLength(imports: string[]) {
//     // เรียงตามความยาวของ import string (สั้นไปยาว)
//     return imports.sort((a, b) => {
//         // แยก import statement ออกจาก path
//         const pathA = extractPathFromImport(a);
//         const pathB = extractPathFromImport(b);

//         // เรียงตามความยาวของ path
//         if (pathA.length !== pathB.length) return pathA.length - pathB.length;

//         // ถ้ายาวเท่ากัน ให้เรียงตามตัวอักษร
//         return pathA.localeCompare(pathB);
//     });
// }

// function extractPathFromImport(importStatement: string): string {
//     const match = importStatement.match(/from\s+['"]([^'"]+)['"]/);
//     if (match) return match[1];

//     // กรณี import แบบไม่มี from (import './file')
//     const match2 = importStatement.match(/import\s+['"]([^'"]+)['"]/);
//     if (match2) return match2[1];

//     return '';
// }

// function hasPathComment(firstLine: string) {
//     return COMMENT_REGEX.test(firstLine);
// }

// function getPathComment(filePath: string) {
//     const relativePath = getRelativePathFromRoot(filePath);
//     return `// -Path: "${relativePath}"`;
// }

// function organizeFileImports(filePath: string) {
//     console.log(`📝 Processing: ${filePath}`);

//     let content = fs.readFileSync(filePath, 'utf8');
//     const lines = content.split('\n');

//     // ตรวจสอบว่ามี path comment อยู่แล้วหรือไม่
//     let pathComment: null | string = null;
//     let startIndex = 0;

//     if (lines.length > 0 && hasPathComment(lines[0])) {
//         pathComment = lines[0];
//         startIndex = 1;
//     } else {
//         pathComment = getPathComment(filePath);
//     }

//     // แยก import statements ออกจาก code อื่นๆ
//     let i = startIndex;
//     let foundNonImport = false;
//     const imports: string[] = [];
//     const otherLines: string[] = [];

//     while (i < lines.length) {
//         const line = lines[i];
//         const trimmedLine = line.trim();

//         // ถ้ายังไม่เจอบรรทัดที่ไม่ใช่ import
//         if (!foundNonImport) {
//             // เป็น import statement หรือบรรทัดว่าง
//             if (
//                 trimmedLine === '' ||
//                 (trimmedLine.startsWith('import ') && IMPORT_REGEX.test(line))
//             ) {
//                 if (trimmedLine !== '') {
//                     // ไม่ใช่บรรทัดว่าง
//                     imports.push(line);
//                 }
//                 i++;
//                 continue;
//             } else {
//                 foundNonImport = true;
//             }
//         }
//         // เก็บบรรทัดอื่นๆ
//         otherLines.push(line);
//         i++;
//     }

//     // ถ้าไม่มี imports ให้ใส่เฉพาะ path comment
//     if (imports.length === 0) {
//         const newContent = `${pathComment}\n\n${otherLines.join('\n')}`;
//         if (newContent !== content) {
//             fs.writeFileSync(filePath, newContent, 'utf8');
//             console.log(`  ✅ Added path comment (no imports)`);
//         }
//         return;
//     }

//     // เรียง imports ตามความยาว
//     const sortedImports = sortImportsByLength(imports);

//     // สร้าง content ใหม่ (เอา imports มาติดกัน ไม่มีบรรทัดว่างระหว่างกัน)
//     const newContent = [pathComment, '', ...sortedImports, '', ...otherLines].join('\n');

//     // บันทึกถ้ามีการเปลี่ยนแปลง
//     if (newContent !== content) {
//         fs.writeFileSync(filePath, newContent, 'utf8');
//         console.log(`  ✅ Organized ${imports.length} imports (sorted by length)`);
//     } else console.log(`  ⏭️  No changes needed`);
// }

// async function main() {
//     console.log('🚀 Starting import organization...\n');

//     // หาไฟล์ทั้งหมดที่ตรงกับ pattern
//     const files = await glob(includePatterns, {
//         cwd: process.cwd(),
//         absolute: true,
//         ignore: ['**/node_modules/**', '**/dist/**'],
//     });

//     console.log(`📁 Found ${files.length} files to process\n`);

//     let processedCount = 0;
//     for (const file of files) {
//         try {
//             organizeFileImports(file);
//             processedCount++;
//         } catch (error) {
//             console.error(`❌ Error processing ${file}:`, error.message);
//         }
//     }

//     console.log(`\n✨ Done! Processed ${processedCount} files`);
// }

// // รัน script
// main().catch(console.error);
