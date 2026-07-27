/**
 * Recursively find all files in a directory, optionally filtering by extension.
 * @param {string} dir - Directory to search
 * @param {string} ext - File extension including dot (e.g. '.xmir'), or empty string for all files
 * @return {Array.<string>} List of absolute file paths
 */
function findFiles(dir, ext = '') {
  if (!fs.existsSync(dir)) {return [];}
  const result = [];
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      result.push(...findFiles(full, ext));
    } else if (!ext || entry.name.endsWith(ext)) {
      result.push(full);
    }
  }
  return result;
}

/**
 * Recursively copy files with given extension from src to dst directory.
 * @param {string} src - Source directory
 * @param {string} dest - Destination directory
 * @param {string} ext - File extension filter (e.g. '.eo'), or empty for all files
 * @param {string} exclude - Directory to exclude from copying
 */
function copyDir(src, dest, ext, exclude) {
  const srcPath = path.resolve(src);
  const destPath = path.resolve(dest);
  const excludePath = exclude ? path.resolve(exclude) : null;
  const allFiles = findFiles(srcPath, '');
  for (const file of allFiles) {
    const relativePath = path.relative(srcPath, file);
    const fullDestPath = path.join(destPath, relativePath);
    if (excludePath && file.startsWith(excludePath + path.sep)) {
      console.debug(`Skipping ${relativePath} (inside target directory)`);
      continue;
    }
    if (ext && path.extname(file) !== ext) {
      continue;
    }
    fs.mkdirSync(path.dirname(fullDestPath), {recursive: true});
    fs.copyFileSync(file, fullDestPath);
  }
}
module.exports = {findFiles, saveFile, copyDir};
