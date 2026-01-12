export function validateFile(file) {
  const allowed = ["image/", "video/", "application/pdf"];
  return allowed.some(type => file.type.startsWith(type));
}
